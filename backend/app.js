const express = require("express");
const cors = require("cors");
const { allowedOrigins } = require("./config");
const authRoutes = require("./routes/auth");
const quizRoutes = require("./routes/quiz");
const interviewRoutes = require("./routes/interview");

const app = express();

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

// TEST ROUTE
app.get("/", (req, res) => {
  res.send("API running");
});

app.use("/api/auth", authRoutes);
app.use("/api/interview", interviewRoutes);
app.use("/api", quizRoutes);

// ERRORS: keep details in the server log, not in the response
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ message: status >= 500 ? "Server error" : "Bad request" });
});

module.exports = app;
