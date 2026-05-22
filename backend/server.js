const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// TEMP DATABASE (in-memory)
let users = [];

// TEST ROUTE
app.get("/", (req, res) => {
  res.send("API running");
});

// REGISTER
app.post("/api/auth/register", (req, res) => {
  const { name, email, password } = req.body;

  users.push({ name, email, password });

  res.json({ message: "User registered" });
});

// LOGIN
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;

  const user = users.find(
    u => u.email === email && u.password === password
  );

  if (!user) {
    return res.json({ message: "Invalid credentials" });
  }

  res.json(user);
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});


// QUESTIONS DATA
const questions = [
  {
    id: 1,
    question: "What is Java?",
    options: ["Language", "Database", "OS"],
    answer: "Language",
    category: "Technical"
  },
  {
    id: 2,
    question: "Correct sentence?",
    options: ["He go school", "He goes to school"],
    answer: "He goes to school",
    category: "Communication"
  }
];

// GET QUESTIONS
app.get("/api/questions", (req, res) => {
  res.json(questions.map(q => ({
    id: q.id,
    question: q.question,
    options: q.options
  })));
});

// SUBMIT TEST
app.post("/api/submit", (req, res) => {
  const { answers } = req.body;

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