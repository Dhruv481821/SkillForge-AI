const express = require("express");
const cors = require("cors");
const crypto = require("crypto");

const app = express();

app.use(cors());
app.use(express.json());

// TEMP DATABASE (in-memory)
let users = [];
const sessions = new Map(); // token -> user email

// PASSWORD HASHING
function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64);
}

function passwordMatches(password, user) {
  return crypto.timingSafeEqual(hashPassword(password, user.salt), user.passwordHash);
}

// INPUT HELPERS
function isFilled(value) {
  return typeof value === "string" && value.trim() !== "";
}

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

// AUTH CHECK
function requireAuth(req, res, next) {
  const token = (req.headers.authorization || "").replace("Bearer ", "");

  if (!sessions.has(token)) {
    return res.status(401).json({ message: "Please login again" });
  }

  req.token = token;
  next();
}

// TEST ROUTE
app.get("/", (req, res) => {
  res.send("API running");
});

// REGISTER
app.post("/api/auth/register", (req, res) => {
  const { name, email, password } = req.body || {};

  if (!isFilled(name) || !isFilled(email) || !isFilled(password)) {
    return res.status(400).json({ message: "Please fill all fields" });
  }

  const cleanEmail = normalizeEmail(email);

  if (users.some(u => u.email === cleanEmail)) {
    return res.status(409).json({ message: "Email already registered" });
  }

  const salt = crypto.randomBytes(16);

  users.push({
    name: name.trim(),
    email: cleanEmail,
    salt,
    passwordHash: hashPassword(password, salt)
  });

  res.status(201).json({ message: "User registered" });
});

// LOGIN
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body || {};

  if (!isFilled(email) || !isFilled(password)) {
    return res.status(400).json({ message: "Please fill all fields" });
  }

  const user = users.find(u => u.email === normalizeEmail(email));

  if (!user || !passwordMatches(password, user)) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const token = crypto.randomBytes(32).toString("hex");
  sessions.set(token, user.email);

  // Never send the password or its hash back
  res.json({ token, user: { name: user.name, email: user.email } });
});

// LOGOUT
app.post("/api/auth/logout", requireAuth, (req, res) => {
  sessions.delete(req.token);
  res.json({ message: "Logged out" });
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
app.get("/api/questions", requireAuth, (req, res) => {
  res.json(questions.map(q => ({
    id: q.id,
    question: q.question,
    options: q.options
  })));
});

// SUBMIT TEST
app.post("/api/submit", requireAuth, (req, res) => {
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

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
