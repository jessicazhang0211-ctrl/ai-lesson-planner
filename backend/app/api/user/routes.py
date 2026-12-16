# app/api/user/routes.py
from flask import Blueprint, request, g
from app.extensions import db
from app.models.user import User
from app.utils.response import ok, err
from app.utils.auth import token_required, validate_password_strength

bp = Blueprint("user", __name__, url_prefix="/api/user")

@bp.route("/me", methods=["GET", "OPTIONS"])
@token_required
def get_me():
    if request.method == "OPTIONS":
        return "", 204

    user = g.current_user

    return ok({
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "nickname": user.nickname,
        "gender": user.gender,
        "bio": user.bio,
        "phone": user.phone,
        "school": user.school,
        "major": user.major,
        "job_title": user.job_title,
        "avatar_url": user.avatar_url
    })

@bp.route("/me", methods=["PATCH", "OPTIONS"])
@token_required
def update_me():
    if request.method == "OPTIONS":
        return "", 204

    user = g.current_user
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return err("expected a JSON object", http_status=400)

    allowed = {
        "nickname", "gender", "bio", "phone",
        "school", "major", "job_title", "avatar_url"
    }

    updates = {k: payload.get(k) for k in payload if k in allowed}
    if not updates:
        return err("no valid fields", http_status=400)

    for field, value in updates.items():
        if value is not None and (not isinstance(value, str) or len(value) > User.__table__.columns[field].type.length):
            return err(f"invalid {field}", http_status=400)
    gender = (updates.get("gender") or "").strip()
    if gender and gender not in ["male", "female", "男", "女"]:
        return err("invalid gender", http_status=400)

    for k, v in updates.items():
        setattr(user, k, v)

    db.session.commit()

    return ok({
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "nickname": user.nickname,
            "gender": user.gender,
            "bio": user.bio,
            "phone": user.phone,
            "school": user.school,
            "major": user.major,
            "job_title": user.job_title,
            "avatar_url": user.avatar_url
        }
    }, "updated")

@bp.route("/change-password", methods=["POST", "OPTIONS"])
@token_required
def change_password():
    if request.method == "OPTIONS":
        return "", 204

    user = g.current_user

    data = request.get_json(silent=True) or {}
    if not isinstance(data, dict) or not all(isinstance(data.get(k), str) for k in ("current_password", "new_password")):
        return err("missing fields", http_status=400)
    current_password = (data.get("current_password") or "").strip()
    new_password = (data.get("new_password") or "").strip()

    if not current_password or not new_password:
        return err("missing fields", http_status=400)

    strong, msg = validate_password_strength(new_password)
    if not strong:
        return err(msg, http_status=400)

    if not user.check_password(current_password):
        return err("current password incorrect", http_status=400)

    user.set_password(new_password)
    db.session.commit()

    return ok("password changed")
