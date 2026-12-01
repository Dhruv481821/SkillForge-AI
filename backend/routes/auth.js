const express = require("express");
const users = require("../models/users");
const sessions = require("../models/sessions");
const tokens = require("../models/tokens");
const auth = require("../auth");
const limit = require("../limit");
const links = require("../links");
const config = require("../config");
const { isFilled, normalizeEmail, isEmail, isName, passwordProblem } = require("../validate");

const router = express.Router();

// REGISTER
router.post("/register", limit("register", config.signupsPerHour, 60), async (req, res) => {
  const { name, email, password } = req.body || {};

  if (!isFilled(name) || !isFilled(email) || !isFilled(password)) {
    return res.status(400).json({ message: "Please fill all fields" });
  }
  if (!isName(name)) return res.status(400).json({ message: "Name is too long" });
  if (!isEmail(email)) return res.status(400).json({ message: "Enter a valid email address" });

  const problem = passwordProblem(password);
  if (problem) return res.status(400).json({ message: problem });

  const user = { name: name.trim(), email: normalizeEmail(email) };
  const id = await users.create({ ...user, ...await auth.hashPassword(password) });

  if (!id) {
    return res.status(409).json({ message: "Email already registered" });
  }

  await links.sendVerification({ _id: id, ...user });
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

// FORGOT PASSWORD
router.post("/forgot", limit("forgot", 5, 15), async (req, res) => {
  const { email } = req.body || {};

  if (!isEmail(email)) return res.status(400).json({ message: "Enter a valid email address" });

  const user = await users.findByEmail(normalizeEmail(email));
  if (user) await links.sendPasswordReset(user);

  // Same reply either way, so nobody can find out which emails are registered
  res.json({ message: "If that email is registered, a reset link has been sent" });
});

// RESET PASSWORD
router.post("/reset", limit("reset", 10, 15), async (req, res) => {
  const { token, password } = req.body || {};

  const problem = passwordProblem(password);
  if (problem) return res.status(400).json({ message: problem });

  const link = await tokens.consume(token, "reset");
  if (!link) return res.status(400).json({ message: "This link is invalid or has expired" });

  // Opening the link also proves the email belongs to them
  await users.update(link.userId, { ...await auth.hashPassword(password), emailVerified: true });
  await sessions.removeAllForUser(link.userId);

  res.json({ message: "Password changed. Please login" });
});

// CONFIRM EMAIL
router.post("/verify", limit("verify", 10, 15), async (req, res) => {
  const link = await tokens.consume((req.body || {}).token, "verify");
  if (!link) return res.status(400).json({ message: "This link is invalid or has expired" });

  await users.update(link.userId, { emailVerified: true });
  res.json({ message: "Email confirmed" });
});

// LOGOUT
router.post("/logout", auth.requireAuth, async (req, res) => {
  await sessions.remove(req.token);
  res.json({ message: "Logged out" });
});

module.exports = router;
