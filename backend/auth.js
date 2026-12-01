const crypto = require("crypto");
const { promisify } = require("util");
const sessions = require("./models/sessions");
const users = require("./models/users");

const scrypt = promisify(crypto.scrypt);

// PASSWORD HASHING
async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const passwordHash = (await scrypt(password, salt, 64)).toString("hex");
  return { salt, passwordHash };
}

async function passwordMatches(password, user) {
  const hash = await scrypt(password, user.salt, 64);
  return crypto.timingSafeEqual(hash, Buffer.from(user.passwordHash, "hex"));
}

// AUTH CHECK
async function requireAuth(req, res, next) {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  const session = token && await sessions.findValid(token);

  if (!session) {
    return res.status(401).json({ message: "Please login again" });
  }

  req.token = token;
  req.userId = session.userId;
  next();
}

// Use after requireAuth
async function loadUser(req, res, next) {
  req.user = await users.findById(req.userId);
  if (!req.user) return res.status(401).json({ message: "Please login again" });
  next();
}

// Use after loadUser
function requireAdmin(req, res, next) {
  if (req.user.role !== "admin") return res.status(403).json({ message: "Admins only" });
  next();
}

// LOGIN LIMIT: 5 tries per email from one address every 15 minutes
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const attempts = new Map();

// Counts a try before the password is checked, so parallel requests can't slip past
function takeLoginAttempt(key) {
  const now = Date.now();

  for (const [k, entry] of attempts) {
    if (entry.resetAt <= now) attempts.delete(k);
  }

  const entry = attempts.get(key) || { count: 0, resetAt: now + WINDOW_MS };
  entry.count++;
  attempts.set(key, entry);

  return entry.count <= MAX_ATTEMPTS;
}

function clearLoginAttempts(key) {
  attempts.delete(key);
}

module.exports = {
  hashPassword,
  passwordMatches,
  requireAuth,
  loadUser,
  requireAdmin,
  takeLoginAttempt,
  clearLoginAttempts
};
