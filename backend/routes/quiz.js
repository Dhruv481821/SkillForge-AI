const crypto = require("crypto");
const express = require("express");
const questions = require("../models/questions");
const attempts = require("../models/attempts");
const { requireAuth } = require("../auth");

const router = express.Router();

const PER_CATEGORY = 5;

function shuffle(list) {
  const copy = [...list];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
}

// GET QUESTIONS: starts a new attempt
router.get("/questions", requireAuth, async (req, res) => {
  const picked = shuffle([
    ...await questions.random("Technical", PER_CATEGORY),
    ...await questions.random("Communication", PER_CATEGORY)
  ]);

  if (picked.length === 0) {
    return res.status(503).json({ message: "No questions yet. Run: npm run seed" });
  }

  const attemptId = await attempts.start(req.userId, picked.map(q => q._id));

  res.json({
    attemptId,
    questions: picked.map(q => ({
      id: q._id,
      question: q.question,
      options: shuffle(q.options)
    }))
  });
});

// SUBMIT TEST
router.post("/submit", requireAuth, async (req, res) => {
  const { attemptId, answers } = req.body || {};

  if (!answers || typeof answers !== "object") {
    return res.status(400).json({ message: "Answers are required" });
  }

  const attempt = await attempts.findOpen(attemptId, req.userId);

  if (!attempt) {
    return res.status(409).json({ message: "This test has expired or was already submitted" });
  }

  const scores = { techScore: 0, techTotal: 0, commScore: 0, commTotal: 0 };
  const given = {};
  const review = [];

  const found = await questions.findByIds(attempt.questionIds);
  const byId = new Map(found.map(q => [q._id, q]));

  // Same order as the questions were shown
  for (const q of attempt.questionIds.map(id => byId.get(id)).filter(Boolean)) {
    const prefix = q.category === "Technical" ? "tech" : "comm";
    scores[`${prefix}Total`]++;

    if (typeof answers[q._id] === "string") given[q._id] = answers[q._id];
    const correct = given[q._id] === q.answer;
    if (correct) scores[`${prefix}Score`]++;

    review.push({ question: q.question, yourAnswer: given[q._id] ?? null, answer: q.answer, correct });
  }

  if (!await attempts.finish(attempt._id, given, scores)) {
    return res.status(409).json({ message: "This test has expired or was already submitted" });
  }

  // Correct answers are sent only now, after the attempt is closed
  res.json({ ...scores, review });
});

// HISTORY
router.get("/attempts", requireAuth, async (req, res) => {
  res.json(await attempts.history(req.userId));
});

module.exports = router;
