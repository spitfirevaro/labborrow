/**
 * Development HTTP server untuk Front-end LabBorrow (Twelve-Factor Config).
 * Membaca PORT, APP_ENV, dan API_BASE_URL dari .env / environment variables.
 */
const fs = require("fs");
const http = require("http");
const path = require("path");

// Muat .env secara manual jika paket dotenv belum di-install, atau pakai dotenv jika tersedia
try {
  require("dotenv").config();
} catch (_) {
  const envPath = path.join(__dirname, ".env");
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (m && !(m[1] in process.env)) {
        process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, "");
      }
    }
  }
}

const PORT = Number(process.env.PORT || 8080);
const APP_ENV = process.env.APP_ENV || "development";
const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:5000";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

const server = http.createServer((req, res) => {
  const reqPath = (req.url || "/").split("?")[0];

  if (reqPath === "/env-config.js") {
    res.writeHead(200, { "Content-Type": MIME[".js"] });
    res.end(
      `window.LABBORROW_CONFIG = ${JSON.stringify({ APP_ENV, API_BASE_URL })};\n`
    );
    return;
  }

  const safePath = reqPath === "/" ? "index.html" : reqPath.replace(/^\/+/, "");
  const fullPath = path.resolve(__dirname, safePath);
  if (!fullPath.startsWith(__dirname) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("404 Not Found");
    return;
  }

  const ext = path.extname(fullPath).toLowerCase();
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
  fs.createReadStream(fullPath).pipe(res);
});

server.listen(PORT, () => {
  console.log(`[LabBorrow Frontend] env=${APP_ENV} listening on http://localhost:${PORT} (API=${API_BASE_URL})`);
});
