const express = require("express");
const questions = require("../data/interviewQuestions");
const { interviewFeedback } = require("../ai");
const errors = require("../models/errors");
const limit = require("../limit");
const { requireAuth } = require("../auth");

const feedbackLimit = limit("feedback", 30, 15, req => req.userId.toString());

const router = express.Router();

const MIN_LENGTH = 20;
const MAX_LENGTH = 3000;

// A local model is slow, so each user can have only one request running
const busy = new Set();

router.get("/questions", requireAuth, (req, res) => {
  res.json(questions);
});

router.post("/feedback", requireAuth, feedbackLimit, async (req, res) => {
  const { questionId, answer } = req.body || {};
  const question = questions.find(q => q.id === questionId);
  const text = typeof answer === "string" ? answer.trim() : "";

  if (!question) {
    return res.status(400).json({ message: "Pick a question" });
  }

  if (text.length < MIN_LENGTH || text.length > MAX_LENGTH) {
    return res.status(400).json({ message: `Write between ${MIN_LENGTH} and ${MAX_LENGTH} characters` });
  }

  const user = req.userId.toString();

  if (busy.has(user)) {
    return res.status(429).json({ message: "Your last answer is still being analyzed" });
  }

  busy.add(user);

  try {
    res.json(await interviewFeedback(question.question, text));
  } catch (err) {
    console.error("Feedback failed:", err.message);
    await errors.record(err, req);
    res.status(503).json({ message: "Feedback is unavailable. Check that Ollama is running" });
  } finally {
    busy.delete(user);
  }
});

module.exports = router;
