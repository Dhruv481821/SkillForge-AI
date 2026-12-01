const express = require("express");
const questions = require("../data/questions");
const { requireAuth } = require("../auth");

const router = express.Router();

// GET QUESTIONS
router.get("/questions", requireAuth, (req, res) => {
  res.json(questions.map(q => ({
    id: q.id,
    question: q.question,
    options: q.options
  })));
});

// SUBMIT TEST
router.post("/submit", requireAuth, (req, res) => {
  const { answers } = req.body || {};

  if (!answers || typeof answers !== "object") {
    return res.status(400).json({ message: "Answers are required" });
  }

  let tech = 0;
  let comm = 0;

  questions.forEach(q => {
    if (answers[q.id] === q.answer) {
      if (q.category === "Technical") tech++;
      if (q.category === "Communication") comm++;
    }
  });

  res.json({
    techScore: tech,
    commScore: comm
  });
});

module.exports = router;
