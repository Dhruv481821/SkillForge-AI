const express = require("express");
const users = require("../models/users");
const sessions = require("../models/sessions");
const tokens = require("../models/tokens");
const attempts = require("../models/attempts");
const messages = require("../models/messages");
const auth = require("../auth");
const limit = require("../limit");
const links = require("../links");
const { isName, passwordProblem } = require("../validate");

const router = express.Router();

router.use(auth.requireAuth, auth.loadUser);

// Guards the actions that ask for the password again
const passwordLimit = limit("account-password", 10, 15, req => req.userId.toString());

async function passwordIsRight(req, password) {
  return typeof password === "string" && auth.passwordMatches(password, req.user);
}

router.get("/", (req, res) => {
  const { name, email, emailVerified, role } = req.user;
  res.json({ name, email, emailVerified: Boolean(emailVerified), isAdmin: role === "admin" });
});

router.patch("/", async (req, res) => {
  const { name } = req.body || {};
  if (!isName(name)) return res.status(400).json({ message: "Enter a name of up to 80 characters" });

  await users.update(req.userId, { name: name.trim() });
  res.json({ name: name.trim() });
});

router.post("/password", passwordLimit, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};

  if (!await passwordIsRight(req, currentPassword)) {
    return res.status(403).json({ message: "Current password is wrong" });
  }
  const problem = passwordProblem(newPassword);
  if (problem) return res.status(400).json({ message: problem });

  await users.update(req.userId, await auth.hashPassword(newPassword));
  await sessions.removeAllForUser(req.userId, req.token); // log out other devices

  res.json({ message: "Password changed" });
});

router.post("/verification", limit("verification", 3, 15, req => req.userId.toString()), async (req, res) => {
  if (!req.user.emailVerified) await links.sendVerification(req.user);
  res.json({ message: "Confirmation link sent" });
});

// DELETE ACCOUNT and everything stored about it
router.post("/delete", passwordLimit, async (req, res) => {
  if (!await passwordIsRight(req, (req.body || {}).password)) {
    return res.status(403).json({ message: "Password is wrong" });
  }

  await attempts.removeAllForUser(req.userId);
  await tokens.removeAllForUser(req.userId);
  // Only a confirmed address proves that the contact messages are theirs
  if (req.user.emailVerified) await messages.removeByEmail(req.user.email);
  await sessions.removeAllForUser(req.userId);
  await users.remove(req.userId);

  res.json({ message: "Account deleted" });
});

module.exports = router;
