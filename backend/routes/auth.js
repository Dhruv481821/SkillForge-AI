const express = require("express");
const users = require("../models/users");
const sessions = require("../models/sessions");
const auth = require("../auth");

const router = express.Router();

const MIN_PASSWORD = 8;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isFilled(value) {
  return typeof value === "string" && value.trim() !== "";
}

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

// REGISTER
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body || {};

  if (!isFilled(name) || !isFilled(email) || !isFilled(password)) {
    return res.status(400).json({ message: "Please fill all fields" });
  }

  if (!EMAIL_PATTERN.test(email.trim())) {
    return res.status(400).json({ message: "Enter a valid email address" });
  }

  if (password.length < MIN_PASSWORD) {
    return res.status(400).json({ message: `Password must be at least ${MIN_PASSWORD} characters` });
  }

  const created = await users.create({
    name: name.trim(),
    email: normalizeEmail(email),
    ...await auth.hashPassword(password)
  });

  if (!created) {
    return res.status(409).json({ message: "Email already registered" });
  }

  res.status(201).json({ message: "User registered" });
});

// LOGIN
router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};

  if (!isFilled(email) || !isFilled(password)) {
    return res.status(400).json({ message: "Please fill all fields" });
  }

  const cleanEmail = normalizeEmail(email);
  const attemptKey = `${req.ip} ${cleanEmail}`;

  if (!auth.takeLoginAttempt(attemptKey)) {
    return res.status(429).json({ message: "Too many attempts. Try again in 15 minutes" });
  }

  const user = await users.findByEmail(cleanEmail);

  if (!user || !await auth.passwordMatches(password, user)) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  auth.clearLoginAttempts(attemptKey);
  const token = await sessions.create(user._id);

  // Never send the password hash back
  res.json({ token, user: { name: user.name, email: user.email } });
});

// LOGOUT
router.post("/logout", auth.requireAuth, async (req, res) => {
  await sessions.remove(req.token);
  res.json({ message: "Logged out" });
});

module.exports = router;
