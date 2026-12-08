# LabBorrow — Aplikasi Peminjaman Alat Laboratorium

Proyek aplikasi peminjaman alat laboratorium (Tugas 10–13 Komputasi Awan dan Terdistribusi) yang mengadopsi prinsip **Twelve-Factor App**:
1. **Codebase:** Satu repositori Git terpusat (`https://github.com/spitfirevaro/labborrow`).
2. **Dependencies:** Dideklarasikan secara eksplisit dan terisolasi melalui `backend/requirements.txt` (Python `venv`) dan `frontend/package.json` (Node.js).
3. **Config (Development Configuration):** Seluruh konfigurasi (`PORT`, `HOST`, `APP_ENV`, `FLASK_DEBUG`, `API_BASE_URL`, `SECRET_KEY`) dipisahkan dari kode sumber menggunakan *environment variables* / `.env` (template tersedia di `backend/.env.example` dan `frontend/.env.example`).

## Struktur Folder
- `frontend/` — Halaman statis (`index.html`, `register.html`, `dashboard.html`, `team.html`), `package.json`, `server.js` (dev config server), `env-config.js`, `.env.example`, CSS, dan klien HTTP (`js/api.js`)
- `backend/` — Server REST API Python Flask (`app.py`), `requirements.txt`, dan `.env.example`
- `scripts/monitor_ec2.sh` — Script Bash monitoring AWS EC2 Linux
- `vercel.json` — Konfigurasi PaaS Vercel

## Cara Menjalankan di Development (Twelve-Factor Setup)

### 1. Back-end (Python + Virtual Environment + `.env`)
```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate  |  Linux/Mac: source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python app.py
```

### 2. Front-end (Node.js + `package.json` + `.env`)
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Buka browser ke `http://localhost:8080` (akun default: username `rina`, password `password123`).
