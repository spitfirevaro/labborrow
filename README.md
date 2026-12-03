# LabBorrow — Aplikasi Peminjaman Alat Laboratorium

Proyek Tugas 11 (Arsitektur Komputasi Awan) — implementasi awal Front-end (HTML/CSS/JS statis) dan Back-end (Flask REST API dengan penyimpanan memori `dict/list`, tanpa database) yang berkomunikasi melalui protokol **HTTP**.

## Struktur Folder
- `frontend/` — Halaman statis (`index.html` Login, `register.html` Register, `dashboard.html` Dashboard/Alat/Pinjaman), CSS, dan klien HTTP (`js/api.js`)
- `backend/` — Server REST API Python Flask (`app.py`) pada port `5000`
- `scripts/monitor_ec2.sh` — Script Bash untuk pengecekan OS, disk, RAM, dan status HTTP API pada AWS EC2 Linux

## Cara Menjalankan Secara Lokal
1. Jalankan Back-end (port `5000`):
   ```bash
   cd backend
   pip install -r requirements.txt
   python app.py
   ```
2. Jalankan Front-end (port `8080`):
   ```bash
   cd frontend
   python -m http.server 8080
   ```
3. Buka browser ke `http://localhost:8080` (akun default: username `rina`, password `password123`).
