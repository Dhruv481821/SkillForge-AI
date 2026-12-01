const express = require("express");
const users = require("../models/users");
const questions = require("../models/questions");
const attempts = require("../models/attempts");
const messages = require("../models/messages");
const errors = require("../models/errors");
const auth = require("../auth");
const { isFilled } = require("../validate");

const router = express.Router();

router.use(auth.requireAuth, auth.loadUser, auth.requireAdmin);

const CATEGORIES = ["Technical", "Communication"];

// Returns a clean question, or a message saying what is wrong
function readQuestion(body = {}) {
  const { question, options, answer, category } = body;

  if (!isFilled(question) || question.length > 300) return { problem: "Write a question of up to 300 characters" };
  if (!CATEGORIES.includes(category)) return { problem: "Pick a category" };
  if (!Array.isArray(options) || !options.every(o => isFilled(o) && o.length <= 200)) {
    return { problem: "Every option needs text" };
  }

  const clean = options.map(o => o.trim());

  if (clean.length < 2 || clean.length > 6 || new Set(clean).size !== clean.length) {
    return { problem: "Give 2 to 6 different options" };
  }
  if (typeof answer !== "string" || !clean.includes(answer.trim())) {
    return { problem: "The answer must be one of the options" };
  }

  return { value: { question: question.trim(), options: clean, answer: answer.trim(), category } };
}

router.get("/overview", async (req, res) => {
  res.json({
    users: await users.count(),
    questions: await questions.count(),
    attempts: await attempts.count(),
    messages: await messages.count(),
    errors: await errors.count()
  });
});

router.get("/questions", async (req, res) => {
  res.json((await questions.list()).map(({ _id, question, options, answer, category }) =>
    ({ id: _id, question, options, answer, category })));
});

router.post("/questions", async (req, res) => {
  const { value, problem } = readQuestion(req.body);
  if (problem) return res.status(400).json({ message: problem });

  res.status(201).json({ id: await questions.add(value) });
});

router.put("/questions/:id", async (req, res) => {
  const { value, problem } = readQuestion(req.body);
  if (problem) return res.status(400).json({ message: problem });

  if (!await questions.update(Number(req.params.id), value)) {
    return res.status(404).json({ message: "Question not found" });
  }
  res.json({ message: "Question saved" });
});

router.delete("/questions/:id", async (req, res) => {
  if (!await questions.remove(Number(req.params.id))) {
    return res.status(404).json({ message: "Question not found" });
  }
  res.json({ message: "Question deleted" });
});

router.get("/messages", async (req, res) => {
  res.json((await messages.list()).map(({ _id, ...m }) => ({ id: _id.toString(), ...m })));
});

router.delete("/messages/:id", async (req, res) => {
  if (!await messages.remove(req.params.id)) {
    return res.status(404).json({ message: "Message not found" });
  }
  res.json({ message: "Message deleted" });
});

router.get("/errors", async (req, res) => {
  res.json(await errors.list());
});

module.exports = router;
