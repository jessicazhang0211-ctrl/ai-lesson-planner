"""Offline checks for classroom identities and teacher-initiated password resets."""

import sys
import unittest
from pathlib import Path
from unittest.mock import patch

from flask import Flask

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))

from app.api.class_.routes import bp
from app.config import Config
from app.extensions import db
from app.models import Classroom, Student, StudentProfile, User
from app.utils.auth import generate_token, validate_password_strength


class ClassIdentityTests(unittest.TestCase):
    def setUp(self):
        config = patch.multiple(
            Config, GEMINI_API_KEY="", JWT_SECRET="offline-test-class-identity-key-32-characters"
        )
        config.start()
        self.addCleanup(config.stop)
        app = Flask(__name__)
        app.config.update(TESTING=True, SQLALCHEMY_DATABASE_URI="sqlite:///:memory:")
        db.init_app(app)
        app.register_blueprint(bp)
        context = app.app_context()
        context.push()
        self.addCleanup(context.pop)
        db.create_all()
        self.addCleanup(db.engine.dispose)
        self.addCleanup(db.session.remove)
        self.client = app.test_client()
        self.teacher = {"Authorization": "Bearer " + generate_token(1)}
        self.other = {"Authorization": "Bearer " + generate_token(2)}
        db.session.add_all([
            User(id=uid, name="Teacher", email=f"teacher{uid}@example.test", password_hash="unused")
            for uid in (1, 2)
        ])
        db.session.add(Classroom(id=10, name="Math", code="ABCDEF", created_by=1))
        db.session.commit()

    def import_student(self):
        result = self.client.post(
            "/api/class/10/import", headers=self.teacher, json={"students": [{"name": "Ada"}]}
        )
        self.assertEqual(result.json["data"]["account_created"], 1)
        profile = StudentProfile.query.one()
        self.reset_path = f"/api/class/10/students/{profile.student_id}/reset-password"
        return db.session.get(User, profile.user_id)

    def test_only_public_and_join_are_open(self):
        for rule in self.client.application.url_map.iter_rules():
            if not rule.endpoint.startswith("class.") or rule.rule in ("/api/class/public", "/api/class/join"):
                continue
            path = rule.rule.replace("<int:cid>", "10").replace("<int:sid>", "1")
            for method in rule.methods - {"HEAD", "OPTIONS"}:
                with self.subTest(method=method, path=path):
                    result = self.client.open(path, method=method, headers={"X-User-Id": "1"})
                    self.assertEqual(result.status_code, 401)
        self.assertEqual(self.client.get("/api/class/public").status_code, 200)
        joined = self.client.post("/api/class/join", json={"code": "ABCDEF", "name": "Example"})
        self.assertEqual(joined.status_code, 200)

    def test_identity_comes_from_authenticated_teacher(self):
        headers = {**self.other, "X-User-Id": "1"}
        self.assertEqual(self.client.get("/api/class/10", headers=headers).status_code, 404)
        self.assertEqual(self.client.get("/api/class/10/export", headers=self.teacher).status_code, 200)
        student = self.import_student()
        headers = {"Authorization": "Bearer " + generate_token(student.id)}
        self.assertEqual(self.client.get("/api/class/", headers=headers).status_code, 403)

    def test_only_confirmed_reset_by_the_owning_teacher_updates_account(self):
        user = self.import_student()
        before = user.password_hash
        data = {"confirm_reset": True}
        self.assertEqual(self.client.post(self.reset_path, headers=self.other, json=data).status_code, 404)
        self.assertEqual(self.client.post(self.reset_path, headers=self.teacher, json={}).status_code, 400)
        db.session.refresh(user)
        self.assertEqual(user.password_hash, before)
        result = self.client.post(self.reset_path, headers=self.teacher, json=data)
        self.assertEqual(result.status_code, 200)
        self.assertEqual(result.headers["Cache-Control"], "no-store")
        password = result.json["data"]["new_password"]
        db.session.refresh(user)
        self.assertTrue(validate_password_strength(password)[0])
        self.assertTrue(user.check_password(password))
        self.assertFalse(user.check_password("123456"))
        self.assertNotEqual(user.password_hash, password)
        headers = {"Authorization": "Bearer " + generate_token(user.id)}
        self.assertEqual(self.client.get("/api/class/", headers=headers).status_code, 403)

    def test_roster_only_student_has_no_password_to_reset(self):
        db.session.add(Student(id=20, name="Roster only", class_id=10))
        db.session.commit()
        result = self.client.post(
            "/api/class/10/students/20/reset-password", headers=self.teacher, json={"confirm_reset": True}
        )
        self.assertEqual(result.status_code, 409)
        self.assertNotIn("new_password", result.json["data"])
        self.assertEqual(User.query.count(), 2)


if __name__ == "__main__":
    unittest.main()
