// Default runtime config untuk hosting statis (Vercel).
// Saat dijalankan via `node server.js`, endpoint /env-config.js akan menimpa nilai ini dari .env / process.env.
window.LABBORROW_CONFIG = window.LABBORROW_CONFIG || {
  APP_ENV: "production",
  API_BASE_URL: ""
};
