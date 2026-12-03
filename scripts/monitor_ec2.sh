#!/usr/bin/env bash
# Script Bash sederhana untuk cek kesehatan server EC2 Linux & setup LabBorrow
set -euo pipefail

echo "============================================"
echo "  LabBorrow EC2 Linux Health & Info Check   "
echo "============================================"
echo "Hostname     : $(hostname)"
echo "OS           : $(grep -E '^PRETTY_NAME=' /etc/os-release | cut -d= -f2 | tr -d '\"')"
echo "Kernel       : $(uname -r)"
echo "Uptime       : $(uptime -p)"
echo ""
echo "--- Penggunaan Disk (Root /) ---"
df -h /
echo ""
echo "--- Penggunaan Memori (RAM) ---"
free -h
echo ""
echo "--- Cek Layanan Python3 & HTTP API ---"
if command -v python3 >/dev/null 2>&1; then
  echo "Python3 terpasang: $(python3 --version)"
else
  echo "Python3 belum terpasang."
fi

if curl -fsS http://localhost:5000/api/health >/dev/null 2>&1; then
  echo "Status API (HTTP :5000): AKTIF"
  curl -fsS http://localhost:5000/api/health
  echo ""
else
  echo "Status API (HTTP :5000): TIDAK AKTIF (jalankan: python3 backend/app.py)"
fi
