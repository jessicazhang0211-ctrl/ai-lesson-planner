"""Check the full lesson route and persistence without contacting a provider."""
import io
import json
from pathlib import Path
import sys
import unittest
from unittest.mock import patch
from urllib.error import HTTPError

from flask import Flask

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))
from app.api.lesson.routes import bp, GenerationLog, Lesson, LessonWorkflow
from app.api.user.routes import bp as user_bp
from app.config import Config
from app.extensions import db
from app.models import User, ValidationLog
from app.utils.auth import generate_token


class LessonGenerationTests(unittest.TestCase):
    def setUp(self):
        cfg = patch.multiple(
            Config, LESSON_GENERATION_MODEL="gpt-6-sol", EXERCISE_GENERATION_MODEL="gpt-5-mini",
            OPENAI_BASE_URL="https://openai.example.test/v1", OPENAI_API_KEY="fixture-only",
            JWT_SECRET="offline-lesson-test-secret-at-least-32-characters", OPENAI_RETRY_COUNT=0,
        )
        cfg.start()
        self.addCleanup(cfg.stop)
        network = patch("urllib.request.urlopen")
        self.send = network.start()
        self.addCleanup(network.stop)
        app = Flask(__name__)
        app.config.update(TESTING=True, SQLALCHEMY_DATABASE_URI="sqlite:///:memory:")
        db.init_app(app)
        app.register_blueprint(bp)
        app.register_blueprint(user_bp)
        ctx = app.app_context()
        ctx.push()
        self.addCleanup(ctx.pop)
        db.create_all()
        self.addCleanup(db.engine.dispose)
        self.addCleanup(db.session.remove)
        db.session.add_all([
            User(id=1, name="Teacher", email="teacher@example.test", password_hash="unused"),
            User(id=2, name="Other", email="other@example.test", password_hash="unused"),
            User(id=3, name="Detached", email="student-1-demo@auto.local", password_hash="unused"),
        ])
        db.session.commit()
        self.client = app.test_client()
        self.headers = {"Authorization": "Bearer " + generate_token(1)}

    def generate(self, **changes):
        data = dict(topic="认识四分之一", grade="三年级", subject="数学", duration=40,
                    use_custom_knowledge_base=False, use_knowledge_retrieval=False)
        return self.client.post("/api/lesson/generate", headers=self.headers, json={**data, **changes})

    def response(self, text, finish="stop"):
        self.send.return_value = io.BytesIO(json.dumps({
            "model": "gpt-6-sol",
            "choices": [{"message": {"content": text}, "finish_reason": finish}],
        }).encode())

    def test_model_matches_request_history_and_generation_log(self):
        model = self.client.get("/api/lesson/model", headers=self.headers).json["data"]["model"]
        self.assertEqual(model, "gpt-6-sol")
        plan = {
            "title": "认识四分之一", "objectives": ["折纸", "辨认", "解释"],
            "steps": [{"title": str(i), "content": "折纸"} for i in range(5)],
            "exercises": [{"question": "1/4 + 1/4", "answer": "1/2"} for _ in range(6)],
            "anticipated_misconceptions": [{"issue": "不等分", "response": "对齐折痕"}],
            "assessment_for_learning": {"observation": "对折两次"},
            "resources_summary": ["方形纸"], "external_resources": [{"title": "练习册"}]
        }
        self.response(json.dumps(plan))
        result = self.generate()
        self.assertEqual(result.status_code, 200, result.json)
        data = result.json["data"]
        self.send.assert_called_once()
        req = self.send.call_args.args[0]
        self.assertEqual(req.full_url, "https://openai.example.test/v1/chat/completions")
        body = json.loads(req.data)
        self.assertEqual(body["model"], model)
        self.assertEqual(body["messages"][0]["role"], "developer")
        self.assertEqual(body["response_format"], {"type": "json_object"})
        self.assertEqual(data["generation_model"], model)
        self.assertEqual(data["lesson_plan_json"]["duration_minutes"], 40)
        self.assertEqual(data["lesson_plan_json"]["year_group"], "三年级")
        self.assertEqual(GenerationLog.query.one().lesson_id, data["lesson_id"])
        self.assertEqual(ValidationLog.query.one().entity_id, data["lesson_id"])
        history = self.client.get("/api/lesson/history", headers=self.headers).json["data"]
        self.assertEqual(history[0]["generation_model"], model)

    def test_text_lesson_has_no_json_constraint(self):
        self.response("第一步：观察水蒸气。")
        result = self.generate(output_format="text", subject="科学", topic="水循环")
        self.assertEqual(result.status_code, 200)
        request = json.loads(self.send.call_args.args[0].data)
        self.assertNotIn("response_format", request)
        self.assertIn("科学", request["messages"][1]["content"])
        self.assertNotIn("小学数学教案编写专家", request["messages"][1]["content"])

    def test_access_failure_does_not_fall_back_or_store_partial_work(self):
        self.send.side_effect = HTTPError("https://example.test", 403, "Denied", {}, io.BytesIO(b"private-detail"))
        result = self.generate()
        self.assertEqual(result.status_code, 503)
        self.assertIn("gpt-6-sol", result.json["message"])
        self.assertNotIn("private-detail", result.json["message"])
        self.send.assert_called_once()
        self.assertEqual(Lesson.query.count(), 0)
        self.assertEqual(LessonWorkflow.query.count(), 0)

    def test_truncated_response_not_saved(self):
        self.response('{"title":', finish="length")
        self.assertEqual(self.generate().status_code, 502)
        self.assertEqual(Lesson.query.count(), 0)
        self.assertEqual(GenerationLog.query.count(), 0)

    def test_invalid_input_stops_before_generation(self):
        for fields in ({"topic": " "}, {"topic": 42}, {"topic": "a"*256}, {"workflow_id": "abc"}):
            self.assertEqual(self.generate(**fields).status_code, 400)
        self.send.assert_not_called()

    def test_account_details_use_session_identity(self):
        self.assertEqual(self.client.get("/api/user/me", headers={"X-User-Id": "1"}).status_code, 401)
        headers = {**self.headers, "X-User-Id": "2"}
        result = self.client.patch("/api/user/me", headers=headers, json={"nickname": "New name"})
        self.assertEqual(result.status_code, 200)
        self.assertEqual(db.session.get(User, 1).nickname, "New name")
        self.assertIsNone(db.session.get(User, 2).nickname)
        self.assertEqual(self.client.get("/api/lesson/history", headers=self.headers).json["data"], [])

    def test_unlinked_student_account_cannot_be_a_teacher(self):
        self.headers["Authorization"] = "Bearer " + generate_token(3)
        self.assertEqual(self.generate().status_code, 401)
        self.send.assert_not_called()
