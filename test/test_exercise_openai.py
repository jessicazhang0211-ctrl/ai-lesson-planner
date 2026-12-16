"""Offline regression tests: python -m unittest discover -s test -p test_exercise_openai.py"""

import io
import json
from pathlib import Path
import sys
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))

from flask import Flask

from app.api.exercise.routes import bp
from app.config import Config
from app.extensions import db
from app.models import Exercise, User, ValidationLog
from app.services.ai_service import ai_service
from app.utils.auth import generate_token


def completion(content):
    return io.BytesIO(json.dumps({
        "choices": [{"message": {"content": content}, "finish_reason": "stop"}]
    }).encode("utf-8"))


def exercise_content(title="Addition"):
    return json.dumps({
        "title": title,
        "questions": [{
            "id": "q1", "type": "fill", "stem": "2+2",
            "answer": "4", "analysis": "Two plus two is four.", "score": 5,
        }],
    }, ensure_ascii=False)


class ExerciseOpenAITests(unittest.TestCase):
    def setUp(self):
        config = patch.multiple(
            Config,
            OPENAI_API_KEY="test-openai-key",
            OPENAI_BASE_URL="https://openai.example.test/v1",
            EXERCISE_GENERATION_MODEL="test-exercise-model",
            EXERCISE_MAX_COMPLETION_TOKENS=15000,
            GEMINI_API_KEY="",
            JWT_SECRET="offline-test-secret-at-least-32-characters",
        )
        config.start()
        self.addCleanup(config.stop)
        network = patch("urllib.request.urlopen")
        self.urlopen = network.start()
        self.addCleanup(network.stop)
        gemini = patch.object(ai_service, "generate_text", side_effect=AssertionError("Unexpected Gemini call"))
        self.gemini = gemini.start()
        self.addCleanup(gemini.stop)

        app = Flask(__name__)
        app.config.update(
            TESTING=True,
            SQLALCHEMY_DATABASE_URI="sqlite:///:memory:",
            SQLALCHEMY_TRACK_MODIFICATIONS=False,
        )
        db.init_app(app)
        app.register_blueprint(bp)
        context = app.app_context()
        context.push()
        self.addCleanup(context.pop)
        db.create_all()
        self.addCleanup(db.engine.dispose)
        self.addCleanup(db.session.remove)
        user = User(name="Teacher", email="teacher@example.test", password_hash="unused")
        db.session.add(user)
        db.session.commit()
        self.client = app.test_client()
        self.headers = {"Authorization": f"Bearer {generate_token(user.id)}"}

    def generate(self, **overrides):
        payload = {"topic": "Addition", "subject": "math", "count": 1, "lang": "zh"}
        payload.update(overrides)
        return self.client.post("/api/exercise/generate", json=payload, headers=self.headers)

    def assert_openai_requests(self, count):
        self.assertEqual(self.urlopen.call_count, count)
        for call in self.urlopen.call_args_list:
            request = call.args[0]
            self.assertEqual(request.full_url, "https://openai.example.test/v1/chat/completions")
            self.assertEqual(request.get_header("Authorization"), "Bearer test-openai-key")
            body = json.loads(request.data)
            self.assertEqual(body["model"], "test-exercise-model")
            self.assertEqual(body["max_completion_tokens"], 15000)
            self.assertIn("exercise", body["messages"][0]["content"])
        self.gemini.assert_not_called()

    def test_generation_uses_openai_and_saves_exercise_and_validation(self):
        self.urlopen.return_value = completion(exercise_content())
        response = self.generate()
        self.assertEqual(response.status_code, 200)
        self.assertFalse(response.json["data"]["need_review"])
        saved = db.session.get(Exercise, response.json["data"]["exercise_id"])
        self.assertEqual(json.loads(saved.content_json)["questions"][0]["answer"], "4")
        self.assertEqual(ValidationLog.query.one().validation_status, "passed")
        self.assert_openai_requests(1)

    def test_english_json_repair_also_uses_openai(self):
        self.urlopen.side_effect = [completion(exercise_content("加法")), completion(exercise_content())]
        response = self.generate(lang="en")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(json.loads(Exercise.query.one().content_json)["title"], "Addition")
        self.assert_openai_requests(2)

    def test_english_text_rewrite_also_uses_openai(self):
        self.urlopen.side_effect = [completion("加法练习"), completion(exercise_content())]
        response = self.generate(lang="en")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(json.loads(Exercise.query.one().content_json)["title"], "Addition")
        self.assert_openai_requests(2)

    def test_missing_openai_key_does_not_call_network_or_save(self):
        with patch.object(Config, "OPENAI_API_KEY", ""):
            response = self.generate()
        self.assertEqual(response.status_code, 500)
        self.assertIn("OpenAI API key not configured", response.json["message"])
        self.urlopen.assert_not_called()
        self.assertEqual(Exercise.query.count(), 0)

    def test_empty_openai_response_does_not_save(self):
        self.urlopen.return_value = completion("")
        response = self.generate()
        self.assertEqual(response.status_code, 500)
        self.assertIn("OpenAI returned empty content", response.json["message"])
        self.assertEqual(Exercise.query.count(), 0)

    def test_invalid_json_is_still_logged_for_review(self):
        self.urlopen.return_value = completion("Unable to return JSON")
        response = self.generate()
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.json["data"]["need_review"])
        self.assertEqual(ValidationLog.query.one().parse_status, "extract_failed")

    def test_lesson_generation_keeps_its_model_and_system_prompt(self):
        self.urlopen.return_value = completion("Lesson content")
        with patch.object(Config, "LESSON_GENERATION_MODEL", "test-lesson-model"):
            self.assertEqual(ai_service.generate_lesson_text("Create a lesson"), "Lesson content")
        body = json.loads(self.urlopen.call_args.args[0].data)
        self.assertEqual(body["model"], "test-lesson-model")
        self.assertEqual(body["messages"][0]["content"], "Return only the requested lesson-plan content.")


if __name__ == "__main__":
    unittest.main()
