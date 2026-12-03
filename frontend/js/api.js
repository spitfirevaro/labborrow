// Konfigurasi endpoint HTTP ke Back-end API (ganti ke DNS ALB / IP EC2 saat deploy)
const API_BASE_URL = window.LABBORROW_API_URL || "http://localhost:5000";

async function apiRequest(path, options = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `HTTP Error ${res.status}`);
  }
  return data;
}

function getCurrentUser() {
  const raw = localStorage.getItem("labborrow_user");
  return raw ? JSON.parse(raw) : null;
}

function saveCurrentUser(user) {
  localStorage.setItem("labborrow_user", JSON.stringify(user));
}

function logoutUser() {
  localStorage.removeItem("labborrow_user");
  window.location.href = "index.html";
}
