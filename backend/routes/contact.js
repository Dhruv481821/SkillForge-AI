const express = require("express");
const messages = require("../models/messages");
const limit = require("../limit");
const { isFilled, isEmail, isName, normalizeEmail } = require("../validate");

const router = express.Router();

router.post("/", limit("contact", 5, 60), async (req, res) => {
  const { name, email, message } = req.body || {};

  if (!isName(name)) return res.status(400).json({ message: "Enter your name" });
  if (!isEmail(email)) return res.status(400).json({ message: "Enter a valid email address" });
  if (!isFilled(message) || message.trim().length < 10 || message.length > 2000) {
    return res.status(400).json({ message: "Write between 10 and 2000 characters" });
  }

  await messages.create({ name: name.trim(), email: normalizeEmail(email), message: message.trim() });
  res.status(201).json({ message: "Thanks, your message was sent" });
});

module.exports = router;
