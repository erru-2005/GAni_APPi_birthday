from __future__ import annotations

import json
from datetime import datetime
from pathlib import Path
from typing import List

from flask import Flask, Response, jsonify, render_template, request

# Minimal Flask app focused on serving a mobile-first experience.
app = Flask(__name__)

BASE_DIR = Path(__file__).parent
FEEDBACK_PATH = BASE_DIR / "feedback.json"
ADMIN_USER = "admin"
ADMIN_PASS = "123"


def load_feedback() -> List[dict]:
    if not FEEDBACK_PATH.exists():
        return []
    try:
        with FEEDBACK_PATH.open("r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return []


def save_feedback(entries: List[dict]) -> None:
    FEEDBACK_PATH.write_text(json.dumps(entries, ensure_ascii=False, indent=2), encoding="utf-8")


def is_mobile(user_agent: str | None) -> bool:
    if not user_agent:
        return False
    ua = user_agent.lower()
    return any(token in ua for token in ["iphone", "ipad", "android", "mobile", "ipod"])


def require_admin_auth():
    auth = request.authorization
    if not auth or auth.username != ADMIN_USER or auth.password != ADMIN_PASS:
        return Response(
            "Authentication required",
            401,
            {"WWW-Authenticate": 'Basic realm="Admin"'},
        )
    return None


@app.route("/")
def home():
    # Single entry point that delivers the animated storytelling page.
    return render_template("index.html")


@app.route("/feedback", methods=["POST"])
def feedback():
    data = request.get_json(force=True, silent=True) or {}
    message = (data.get("message") or "").strip()
    if not message:
        return jsonify({"ok": False, "error": "Message is required"}), 400
    if len(message) > 1200:
        return jsonify({"ok": False, "error": "Message is too long"}), 400

    entries = load_feedback()
    entry = {
        "message": message,
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "ip": request.remote_addr,
        "user_agent": request.headers.get("User-Agent"),
        "language": request.headers.get("Accept-Language"),
        "device": "mobile" if is_mobile(request.headers.get("User-Agent")) else "desktop",
    }
    entries.append(entry)
    save_feedback(entries)
    return jsonify({"ok": True})


@app.route("/admin")
def admin():
    auth_resp = require_admin_auth()
    if auth_resp:
        return auth_resp
    entries = load_feedback()[::-1]  # newest first
    return render_template("admin.html", entries=entries)


if __name__ == "__main__":
    # Bind to all interfaces for easy local testing on mobile devices.
    app.run(host="0.0.0.0", port=5000, debug=True)

