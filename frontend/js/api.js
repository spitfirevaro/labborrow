// Konfigurasi endpoint HTTP ke Back-end API.
// Jika dijalankan lokal / EC2 dengan Flask API aktif, request dikirim via HTTP fetch().
// Jika di-deploy standalone di Vercel (tanpa server Flask lokal), otomatis memakai mode demo localStorage
// agar seluruh fitur (Login, Register, Dashboard, Alat, Pinjaman) tetap berjalan normal saat diakses live.
const runtimeConfig = window.LABBORROW_CONFIG || {};
const isLocalHost = ["localhost", "127.0.0.1"].includes(window.location.hostname);
const API_BASE_URL =
  window.LABBORROW_API_URL ||
  runtimeConfig.API_BASE_URL ||
  (isLocalHost ? "http://localhost:5000" : "");

const SEED_STATE = {
  users: {
    rina: { name: "Rina Putri", username: "rina", password: "password123" },
  },
  tools: [
    { id: 1, name: "Raspberry Pi 4", category: "Microcontroller", stock_total: 10, stock_available: 7 },
    { id: 2, name: "Router TP-Link", category: "Networking", stock_total: 5, stock_available: 4 },
    { id: 3, name: "Arduino Uno R3", category: "Microcontroller", stock_total: 6, stock_available: 4 },
    { id: 4, name: "Multimeter Digital", category: "Measurement", stock_total: 4, stock_available: 2 },
  ],
  loans: [
    { id: 1, username: "rina", tool_id: 1, tool_name: "Raspberry Pi 4", date: "2026-12-01", status: "Dipinjam" },
    { id: 2, username: "rina", tool_id: 2, tool_name: "Router TP-Link", date: "2026-11-28", status: "Dikembalikan" },
  ],
};

function loadDemoState() {
  const raw = localStorage.getItem("labborrow_demo_state");
  if (!raw) {
    localStorage.setItem("labborrow_demo_state", JSON.stringify(SEED_STATE));
    return JSON.parse(JSON.stringify(SEED_STATE));
  }
  return JSON.parse(raw);
}

function saveDemoState(state) {
  localStorage.setItem("labborrow_demo_state", JSON.stringify(state));
}

function handleDemoRequest(path, options = {}) {
  const method = (options.method || "GET").toUpperCase();
  const body = options.body ? JSON.parse(options.body) : {};
  const state = loadDemoState();

  if (path === "/api/register" && method === "POST") {
    const name = (body.name || "").trim();
    const username = (body.username || "").trim().toLowerCase();
    const password = body.password || "";
    if (!name || !username || !password) throw new Error("Nama, username, dan password wajib diisi.");
    if (state.users[username]) throw new Error("Username sudah terdaftar.");
    state.users[username] = { name, username, password };
    saveDemoState(state);
    return { message: "Registrasi berhasil.", user: { name, username } };
  }

  if (path === "/api/login" && method === "POST") {
    const username = (body.username || "").trim().toLowerCase();
    const password = body.password || "";
    const user = state.users[username];
    if (!user || user.password !== password) throw new Error("Username atau password salah.");
    return { message: "Login berhasil.", user: { name: user.name, username: user.username } };
  }

  if (path === "/api/dashboard") {
    const total_tools = state.tools.reduce((s, t) => s + t.stock_total, 0);
    const available_tools = state.tools.reduce((s, t) => s + t.stock_available, 0);
    return {
      summary: { total_tools, borrowed_tools: total_tools - available_tools, available_tools },
      recent_loans: [...state.loans].slice(-5).reverse(),
      served_by: "vercel-paas-demo",
    };
  }

  if (path.startsWith("/api/tools")) {
    const q = new URLSearchParams(path.split("?")[1] || "").get("q")?.toLowerCase() || "";
    return {
      tools: state.tools.filter((t) => t.name.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)),
    };
  }

  if (path === "/api/loans" && method === "GET") {
    return { loans: [...state.loans].reverse() };
  }

  if (path === "/api/loans" && method === "POST") {
    const tool = state.tools.find((t) => t.id === body.tool_id);
    if (!tool) throw new Error("Alat tidak ditemukan.");
    if (tool.stock_available <= 0) throw new Error("Stok alat sedang habis.");
    tool.stock_available -= 1;
    const newLoan = {
      id: state.loans.length + 1,
      username: (body.username || "rina").toLowerCase(),
      tool_id: tool.id,
      tool_name: tool.name,
      date: new Date().toISOString().slice(0, 10),
      status: "Dipinjam",
    };
    state.loans.push(newLoan);
    saveDemoState(state);
    return { message: "Peminjaman berhasil dicatat.", loan: newLoan };
  }

  const retMatch = path.match(/^\/api\/loans\/(\d+)\/return$/);
  if (retMatch && method === "PUT") {
    const loan = state.loans.find((l) => l.id === Number(retMatch[1]));
    if (!loan) throw new Error("Data pinjaman tidak ditemukan.");
    if (loan.status === "Dikembalikan") throw new Error("Alat sudah dikembalikan.");
    loan.status = "Dikembalikan";
    const tool = state.tools.find((t) => t.id === loan.tool_id);
    if (tool && tool.stock_available < tool.stock_total) tool.stock_available += 1;
    saveDemoState(state);
    return { message: "Alat berhasil dikembalikan.", loan };
  }

  throw new Error("Endpoint tidak ditemukan.");
}

async function apiRequest(path, options = {}) {
  if (!API_BASE_URL) {
    return handleDemoRequest(path, options);
  }
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      ...options,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `HTTP Error ${res.status}`);
    }
    return data;
  } catch (err) {
    if (err instanceof TypeError) {
      return handleDemoRequest(path, options);
    }
    throw err;
  }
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
