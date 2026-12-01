const express = require("express");
const cors = require("cors");
const { allowedOrigins, requestsPer15Min } = require("./config");
const securityHeaders = require("./security");
const limit = require("./limit");
const errors = require("./models/errors");
const authRoutes = require("./routes/auth");
const accountRoutes = require("./routes/account");
const adminRoutes = require("./routes/admin");
const contactRoutes = require("./routes/contact");
const quizRoutes = require("./routes/quiz");
const interviewRoutes = require("./routes/interview");

const app = express();

app.disable("x-powered-by");
app.use(securityHeaders);
app.use(cors({ origin: allowedOrigins }));
app.use("/api", limit("all", requestsPer15Min, 15));
app.use(express.json({ limit: "20kb" }));

// TEST ROUTE
app.get("/", (req, res) => {
  res.send("API running");
});

app.use("/api/auth", authRoutes);
app.use("/api/account", accountRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/interview", interviewRoutes);
app.use("/api", quizRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Not found" });
});

// ERRORS: keep details on the server, not in the response
app.use(async (err, req, res, next) => {
  const status = err.status || 500;

  if (status >= 500) {
    console.error(err);
    await errors.record(err, req);
  }

  res.status(status).json({ message: status >= 500 ? "Server error" : "Bad request" });
});

module.exports = app;
