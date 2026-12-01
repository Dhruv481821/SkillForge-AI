const fs = require("fs");
const path = require("path");

// Load backend/.env if it exists (built into Node, no extra package needed)
const envFile = path.join(__dirname, ".env");
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);

module.exports = {
  port: Number(process.env.PORT) || 5000,
  // Web addresses allowed to call the API (5500 is Live Server)
  allowedOrigins: (process.env.ALLOWED_ORIGINS || "http://localhost:5500,http://127.0.0.1:5500")
    .split(",")
    .map(origin => origin.trim()),
  mongoUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/skillforge",
  sessionHours: Number(process.env.SESSION_HOURS) || 24,
  ollamaUrl: process.env.OLLAMA_URL || "http://127.0.0.1:11434",
  ollamaModel: process.env.OLLAMA_MODEL || "qwen2.5:7b"
};
