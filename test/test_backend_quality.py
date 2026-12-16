"""Offline publication, submission and grading regressions (in-memory SQLite)."""

import json
from pathlib import Path
import sys
import unittest
from unittest.mock import patch

from flask import Flask
from sqlalchemy import event

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))

from app.api.resource.routes import bp as resource_bp
from app.api.student.routes import bp as student_bp
from app.config import Config
from app.extensions import db
from app.models import (
    Classroom, Exercise, ExerciseSubmission, Lesson, ResourceAssignment,
    ResourcePublish, Student, StudentProfile, User,
)
from app.utils.auth import generate_token


class AssignmentFlowTests(unittest.TestCase):
    def setUp(self):
        config = patch.multiple(
            Config, GEMINI_API_KEY="", JWT_SECRET="offline-test-key-at-least-32-characters"
        )
        config.start()
        self.addCleanup(config.stop)
        app = Flask(__name__)
        app.config.update(TESTING=True, SQLALCHEMY_DATABASE_URI="sqlite:///:memory:")
        db.init_app(app)
        app.register_blueprint(resource_bp)
        app.register_blueprint(student_bp)
        context = app.app_context()
        context.push()
        self.addCleanup(context.pop)
        db.create_all()
        self.addCleanup(db.engine.dispose)
        self.addCleanup(db.session.remove)
        self.client = app.test_client()
        self.teacher = {"Authorization": "Bearer " + generate_token(1)}
        self.student = {"Authorization": "Bearer " + generate_token(2)}
        self.questions = [
            {"id": "a", "type": "fill", "stem": "2+3", "answer": "5", "analysis": "Total 5", "score": 4},
            {"id": "b", "type": "short", "stem": "Explain.", "answer": "Count.", "score": 6},
        ]
        db.session.add_all([
            User(id=uid, name=name, email=f"{uid}@example.test", password_hash="unused")
            for uid, name in [(1, "Teacher"), (2, "Student"), (3, "Other teacher")]
        ])
        db.session.add_all([
            Classroom(id=10, name="Class A", created_by=1),
            Classroom(id=11, name="Class B", created_by=3),
            Student(id=20, name="Ada", class_id=10),
            Student(id=21, name="Ben", class_id=10),
            Student(id=22, name="Cam", class_id=11),
            StudentProfile(user_id=2, class_id=10, student_id=20),
            Exercise(id=30, title="Sums", created_by=1, content_json=json.dumps({"questions": self.questions})),
            Lesson(id=40, title="Addition", created_by=1, description='__META__{"need_review":true}__\nDraft'),
        ])
        db.session.commit()
        self.payload = {"resource_type": "exercise", "resource_id": 30, "class_id": 10, "student_ids": [20]}

    def publish(self, **changes):
        return self.client.post("/api/resource/publish", headers=self.teacher, json={**self.payload, **changes})

    def publish_task(self):
        result = self.publish()
        self.assertEqual(result.status_code, 200)
        self.publish_id = result.json["data"]["id"]
        self.task = f"/api/student/exercises/{self.publish_id}"

    def submit(self, action="submit", **answers):
        return self.client.post(f"{self.task}/{action}", headers=self.student, json={"answers": answers})

    def read(self, path):
        response = self.client.get(path, headers=self.student)
        self.assertEqual(response.status_code, 200)
        return response.json["data"]

    def test_publish_normalizes_and_deduplicates_recipients(self):
        result = self.publish(class_id="10", resource_id="30", student_ids=[21, "20", "21"])
        self.assertEqual(result.json["data"]["student_ids"], [21, 20])
        self.assertCountEqual([a.student_id for a in ResourceAssignment.query.all()], [20, 21])

    def test_invalid_request_or_stale_roster_cannot_partially_publish(self):
        for bad in (True, -2, 1.5, [], None, "bad-id", 22, 999):
            with self.subTest(bad=bad):
                self.assertEqual(self.publish(student_ids=[20, bad]).status_code, 400)
        self.assertEqual(self.publish(class_id=11, student_ids=[22]).status_code, 404)
        self.assertEqual(self.publish(resource_id=[]).status_code, 400)
        self.assertEqual(self.publish(resource_type="lesson", resource_id=40).status_code, 409)
        self.assertEqual(ResourcePublish.query.count(), 0)
        self.assertEqual(ResourceAssignment.query.count(), 0)

    def test_failed_assignment_insert_rolls_back_publication(self):
        def fail(*args):
            raise RuntimeError("assignment insert failed")

        event.listen(ResourceAssignment, "before_insert", fail)
        self.addCleanup(event.remove, ResourceAssignment, "before_insert", fail)
        with self.assertRaisesRegex(RuntimeError, "assignment insert failed"):
            self.publish()
        db.session.rollback()
        self.assertEqual(ResourcePublish.query.count(), 0)

    def test_failed_assignment_update_preserves_saved_draft(self):
        self.publish_task()
        self.submit("save", a="4")

        def fail(*args):
            raise RuntimeError("status update failed")

        event.listen(ResourceAssignment, "before_update", fail)
        self.addCleanup(event.remove, ResourceAssignment, "before_update", fail)
        with self.assertRaisesRegex(RuntimeError, "status update failed"):
            self.submit(a="5")
        db.session.rollback()
        data = self.read(self.task)
        self.assertEqual(data["assignment_status"], "saved")
        self.assertEqual(data["submission_status"], "saved")
        self.assertEqual(data["draft_answers"], {"a": "4"})

    def test_draft_is_preserved_on_invalid_json_and_hides_solutions(self):
        self.publish_task()
        self.assertEqual(self.submit("save", a="4").status_code, 200)
        for action in ("save", "submit"):
            for bad in (["invalid"], {}, {"answers": []}, {"answers": None}):
                result = self.client.post(f"{self.task}/{action}", headers=self.student, json=bad)
                self.assertEqual(result.status_code, 400)
        data = self.read(self.task)
        self.assertEqual(data["assignment_status"], "saved")
        self.assertEqual(data["draft_answers"], {"a": "4"})
        self.assertNotIn("answer", data["questions"][0])
        self.assertNotIn("analysis", data["questions"][0])

    def test_mixed_work_counts_as_submitted_but_not_graded_until_review(self):
        self.publish_task()
        self.submit("save", a="4")
        result = self.submit(a="5", b="Count.").json["data"]
        self.assertEqual(result["auto_score"], 4)
        self.assertIsNone(result["total_score"])
        self.assertEqual(result["status"], "pending_review")
        self.assertEqual(self.read(self.task)["submission_status"], "pending_review")
        self.assertEqual(self.read("/api/student/scores")[0]["status"], "completed")
        self.assertIsNone(self.read("/api/student/scores")[0]["score"])
        overview = self.read("/api/student/overview")
        self.assertEqual(overview["completed"], 1)
        self.assertIsNone(overview["avg_score"])
        self.assertNotIn("short", overview["student_profile"]["knowledge_stats"])
        submission = ExerciseSubmission.query.one()
        grade = self.client.post(
            f"/api/resource/review/{submission.id}/score", headers=self.teacher, json={"scores": {"b": 6}}
        )
        self.assertEqual(grade.json["data"]["total_score"], 10)
        self.assertEqual(self.read("/api/student/overview")["latest_score"], 10)
        self.assertEqual(self.read("/api/student/scores")[0]["score"], 10)
        for action in ("save", "submit"):
            self.assertEqual(self.submit(action, a="6").status_code, 400)
        review = self.read(f"/api/student/review/{self.publish_id}")
        self.assertEqual(review["questions"][0]["student_answer"], "5")
        self.assertEqual(review["questions"][0]["analysis"], "Total 5")
        self.assertEqual(review["total_score"], 10)
        self.assertEqual(review["status"], "graded")

    def test_objective_only_zero_is_a_final_grade(self):
        exercise = db.session.get(Exercise, 30)
        exercise.content_json = json.dumps({"questions": self.questions[:1]})
        db.session.commit()
        self.publish_task()
        result = self.submit(a="6").json["data"]
        self.assertEqual(result["status"], "graded")
        self.assertEqual(result["total_score"], 0)
        self.assertEqual(self.read("/api/student/scores")[0]["score"], 0)
        self.assertEqual(self.read("/api/student/overview")["avg_score"], 0)

    def test_reject_draft_and_incomplete_or_fractional_grades(self):
        self.publish_task()
        self.submit("save", a="5")
        review_url = f"/api/resource/review/{ExerciseSubmission.query.one().id}/score"

        def grade(scores):
            return self.client.post(review_url, headers=self.teacher, json={"scores": scores})

        self.assertEqual(grade({"b": 4}).status_code, 409)
        self.submit(a="5", b="Count.")
        for scores in ([], {}, {"b": True}, {"b": 3.5}, {"b": 7}, {"b": -1}):
            self.assertEqual(grade(scores).status_code, 400)
            self.assertEqual(ExerciseSubmission.query.one().status, "pending_review")
            self.assertIsNone(ResourceAssignment.query.one().score)
        self.assertEqual(grade({"b": 0}).json["data"]["total_score"], 4)

    def test_historical_subtotals_are_not_final_grades(self):
        self.publish_task()
        self.submit(a="5")
        submission = ExerciseSubmission.query.one()
        submission.teacher_score = 0
        submission.total_score = ResourceAssignment.query.one().score = 4
        db.session.commit()
        self.assertIsNone(self.read(self.task)["teacher_score"])
        self.assertEqual(self.read(f"/api/student/review/{self.publish_id}")["status"], "pending_review")
        self.assertIsNone(self.read("/api/student/scores")[0]["score"])
        self.assertEqual(self.read("/api/student/overview")["trend"], [])


if __name__ == "__main__":
    unittest.main()
