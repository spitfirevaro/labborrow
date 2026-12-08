"""
LabBorrow Back-end API (Flask + In-Memory Dict/JSON, tanpa database).
Menerapkan prinsip Twelve-Factor App:
- Codebase: satu repo Git terpusat
- Dependencies: dideklarasikan eksplisit di requirements.txt (diisolasi dengan venv)
- Config: seluruh konfigurasi lingkungan dibaca dari environment variables / .env
"""
import os
import socket
from datetime import date
from flask import Flask, jsonify, request

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

APP_ENV = os.environ.get("APP_ENV", "development")
HOST = os.environ.get("HOST", "0.0.0.0")
PORT = int(os.environ.get("PORT", "5000"))
FLASK_DEBUG = os.environ.get("FLASK_DEBUG", "false").lower() == "true"
CORS_ALLOWED_ORIGINS = os.environ.get("CORS_ALLOWED_ORIGINS", "*")

app = Flask(__name__)
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "dev-fallback-key")

# Data awal hardcoded dalam memori (konsisten antar-instance)
USERS = {
    "rina": {"name": "Rina Putri", "username": "rina", "password": "password123"}
}

TOOLS = [
    {"id": 1, "name": "Raspberry Pi 4", "category": "Microcontroller", "stock_total": 10, "stock_available": 7},
    {"id": 2, "name": "Router TP-Link", "category": "Networking", "stock_total": 5, "stock_available": 4},
    {"id": 3, "name": "Arduino Uno R3", "category": "Microcontroller", "stock_total": 6, "stock_available": 4},
    {"id": 4, "name": "Multimeter Digital", "category": "Measurement", "stock_total": 4, "stock_available": 2},
]

LOANS = [
    {"id": 1, "username": "rina", "tool_id": 1, "tool_name": "Raspberry Pi 4", "date": "2026-12-01", "status": "Dipinjam"},
    {"id": 2, "username": "rina", "tool_id": 2, "tool_name": "Router TP-Link", "date": "2026-11-28", "status": "Dikembalikan"},
]


@app.after_request
def add_cors_headers(response):
    """Izinkan akses HTTP dari front-end sesuai konfigurasi CORS_ALLOWED_ORIGINS."""
    response.headers["Access-Control-Allow-Origin"] = CORS_ALLOWED_ORIGINS
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, OPTIONS"
    return response


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok",
        "service": "LabBorrow API",
        "environment": APP_ENV,
        "instance": socket.gethostname(),
    }), 200


@app.route("/api/register", methods=["POST", "OPTIONS"])
def register():
    if request.method == "OPTIONS":
        return ("", 204)
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    username = (data.get("username") or "").strip().lower()
    password = data.get("password") or ""

    if not name or not username or not password:
        return jsonify({"error": "Nama, username, dan password wajib diisi."}), 400
    if username in USERS:
        return jsonify({"error": "Username sudah terdaftar."}), 409

    USERS[username] = {"name": name, "username": username, "password": password}
    return jsonify({"message": "Registrasi berhasil.", "user": {"name": name, "username": username}}), 201


@app.route("/api/login", methods=["POST", "OPTIONS"])
def login():
    if request.method == "OPTIONS":
        return ("", 204)
    data = request.get_json(silent=True) or {}
    username = (data.get("username") or "").strip().lower()
    password = data.get("password") or ""

    user = USERS.get(username)
    if not user or user["password"] != password:
        return jsonify({"error": "Username atau password salah."}), 401

    return jsonify({
        "message": "Login berhasil.",
        "user": {"name": user["name"], "username": user["username"]},
    }), 200


@app.route("/api/dashboard", methods=["GET"])
def dashboard():
    total_tools = sum(t["stock_total"] for t in TOOLS)
    available_tools = sum(t["stock_available"] for t in TOOLS)
    borrowed_tools = total_tools - available_tools
    recent_loans = list(reversed(LOANS[-5:]))
    return jsonify({
        "summary": {
            "total_tools": total_tools,
            "borrowed_tools": borrowed_tools,
            "available_tools": available_tools,
        },
        "recent_loans": recent_loans,
        "served_by": socket.gethostname(),
    }), 200


@app.route("/api/tools", methods=["GET"])
def list_tools():
    query = (request.args.get("q") or "").strip().lower()
    filtered = [t for t in TOOLS if query in t["name"].lower() or query in t["category"].lower()]
    return jsonify({"tools": filtered}), 200


@app.route("/api/loans", methods=["GET", "POST", "OPTIONS"])
def loans():
    if request.method == "OPTIONS":
        return ("", 204)
    if request.method == "GET":
        return jsonify({"loans": list(reversed(LOANS))}), 200

    data = request.get_json(silent=True) or {}
    username = (data.get("username") or "rina").strip().lower()
    tool_id = data.get("tool_id")

    tool = next((t for t in TOOLS if t["id"] == tool_id), None)
    if not tool:
        return jsonify({"error": "Alat tidak ditemukan."}), 404
    if tool["stock_available"] <= 0:
        return jsonify({"error": "Stok alat sedang habis."}), 400

    tool["stock_available"] -= 1
    new_loan = {
        "id": len(LOANS) + 1,
        "username": username,
        "tool_id": tool["id"],
        "tool_name": tool["name"],
        "date": str(date.today()),
        "status": "Dipinjam",
    }
    LOANS.append(new_loan)
    return jsonify({"message": "Peminjaman berhasil dicatat.", "loan": new_loan}), 201


@app.route("/api/loans/<int:loan_id>/return", methods=["PUT", "OPTIONS"])
def return_loan(loan_id):
    if request.method == "OPTIONS":
        return ("", 204)
    loan = next((l for l in LOANS if l["id"] == loan_id), None)
    if not loan:
        return jsonify({"error": "Data pinjaman tidak ditemukan."}), 404
    if loan["status"] == "Dikembalikan":
        return jsonify({"error": "Alat sudah dikembalikan."}), 400

    loan["status"] = "Dikembalikan"
    tool = next((t for t in TOOLS if t["id"] == loan["tool_id"]), None)
    if tool and tool["stock_available"] < tool["stock_total"]:
        tool["stock_available"] += 1

    return jsonify({"message": "Alat berhasil dikembalikan.", "loan": loan}), 200


if __name__ == "__main__":
    app.run(host=HOST, port=PORT, debug=FLASK_DEBUG)
