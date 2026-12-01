// API TESTS: run with "npm test". Needs MongoDB running, but not Ollama.
// Uses its own throwaway database, which is deleted afterwards.
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");

const mongoHost = process.env.TEST_MONGODB_HOST || "mongodb://127.0.0.1:27017";
process.env.MONGODB_URI = `${mongoHost}/skillforge_test_${process.pid}`;
process.env.ALLOWED_ORIGINS = "http://allowed.test";
process.env.APP_URL = "http://app.test";
process.env.SIGNUPS_PER_HOUR = "100";

const password = "dummy-test-value";
const origin = server => `http://127.0.0.1:${server.address().port}`;
const listen = server => new Promise(done => server.listen(0, "127.0.0.1", done));

let db, config, bank, api, fakeOllama;
let aiWorks = true;

before(async () => {
  // Stands in for Ollama so the tests are quick and repeatable
  fakeOllama = http.createServer((req, res) => {
    if (!aiWorks) {
      res.writeHead(500);
      return res.end("model failed");
    }
    const content = JSON.stringify({ score: 14, strengths: ["Clear"], improvements: ["Add detail"] });
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ message: { content } }));
  });
  await listen(fakeOllama);
  process.env.OLLAMA_URL = origin(fakeOllama);

  // Loaded here because they read the settings above
  config = require("../config");
  db = require("../db");
  bank = require("../data/questions");

  await db.connect(config.mongoUri);
  await require("../models/questions").replaceAll(bank);

  api = http.createServer(require("../app"));
  await listen(api);
});

after(async () => {
  api?.close();
  fakeOllama?.close();
  if (db) {
    await db.drop();
    await db.close();
  }
});

async function call(path, { body, token, headers } = {}) {
  const res = await fetch(origin(api) + path, {
    method: body ? "POST" : "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...headers
    },
    body: body && JSON.stringify(body)
  });
  const text = await res.text();
  const json = text.startsWith("{") || text.startsWith("[") ? JSON.parse(text) : null;
  return { status: res.status, body: json, text, headers: res.headers };
}

async function signIn(email) {
  await call("/api/auth/register", { body: { name: "Test", email, password } });
  const res = await call("/api/auth/login", { body: { email, password } });
  return res.body.token;
}

test("register validates input and rejects duplicate emails", async () => {
  const user = { name: "Test", email: "dup@example.test", password };

  assert.equal((await call("/api/auth/register", { body: user })).status, 201);
  assert.equal((await call("/api/auth/register", { body: { ...user, email: " DUP@example.test " } })).status, 409);
  assert.equal((await call("/api/auth/register", { body: { email: user.email } })).status, 400);
});

test("register rejects bad emails and short passwords", async () => {
  const register = body => call("/api/auth/register", { body: { name: "Test", ...body } });

  for (const email of ["plain", "a@b", "two words@example.test"]) {
    assert.equal((await register({ email, password })).status, 400, email);
  }
  assert.equal((await register({ email: "short@example.test", password: "1234567" })).status, 400);
  assert.equal((await register({ email: "short@example.test", password: "12345678" })).status, 201);
});

test("login never returns the password, and logout ends the session", async () => {
  const email = "login@example.test";
  await signIn(email);

  const res = await call("/api/auth/login", { body: { email, password } });
  assert.equal(res.status, 200);
  assert.doesNotMatch(res.text, /password|salt/i);

  const { token } = res.body;
  assert.equal((await call("/api/attempts", { token })).status, 200);
  await call("/api/auth/logout", { token, body: {} });
  assert.equal((await call("/api/attempts", { token })).status, 401);
});

test("repeated wrong passwords are blocked", async () => {
  const email = "limit@example.test";
  await signIn(email);

  for (let i = 0; i < 5; i++) {
    assert.equal((await call("/api/auth/login", { body: { email, password: "wrong" } })).status, 401);
  }
  assert.equal((await call("/api/auth/login", { body: { email, password } })).status, 429);
});

test("protected routes need a session", async () => {
  for (const path of ["/api/questions", "/api/attempts", "/api/interview/questions"]) {
    assert.equal((await call(path)).status, 401, path);
  }
});

test("a quiz attempt is scored once and saved to history", async () => {
  const token = await signIn("quiz@example.test");
  const { body } = await call("/api/questions", { token });

  assert.equal(body.questions.length, 10);
  assert.ok(body.questions.every(q => !("answer" in q)));

  const answers = Object.fromEntries(bank.map(q => [q.id, q.answer]));
  const submit = { token, body: { attemptId: body.attemptId, answers } };
  const first = await call("/api/submit", submit);

  const { review, ...scores } = first.body;
  assert.deepEqual(scores, { techScore: 5, techTotal: 5, commScore: 5, commTotal: 5 });
  assert.deepEqual(review.map(r => r.question), body.questions.map(q => q.question));
  assert.ok(review.every(r => r.correct && r.yourAnswer === r.answer));
  assert.equal((await call("/api/submit", submit)).status, 409);
  assert.equal((await call("/api/attempts", { token })).body.length, 1);

  const other = await signIn("other@example.test");
  assert.equal((await call("/api/attempts", { token: other })).body.length, 0);
});

test("the review shows wrong and missing answers", async () => {
  const token = await signIn("review@example.test");
  const { body } = await call("/api/questions", { token });
  const [first] = body.questions;
  const { answer } = bank.find(q => q.id === first.id);
  const wrong = first.options.find(option => option !== answer);

  const res = await call("/api/submit", {
    token,
    body: { attemptId: body.attemptId, answers: { [first.id]: wrong } }
  });

  assert.deepEqual(res.body.review[0], { question: first.question, yourAnswer: wrong, answer, correct: false });
  assert.equal(res.body.review[1].yourAnswer, null);
  assert.equal(res.body.review.length, 10);
});

test("interview feedback checks input, limits the score and reports failures", async () => {
  const token = await signIn("interview@example.test");
  const answer = "I built a small web app and tested it carefully.";
  const send = body => call("/api/interview/feedback", { token, body });

  assert.equal((await send({ questionId: 1, answer: "short" })).status, 400);
  assert.equal((await send({ questionId: 999, answer })).status, 400);

  const res = await send({ questionId: 1, answer });
  assert.equal(res.status, 200);
  assert.equal(res.body.score, 10); // the fake model says 14

  aiWorks = false;
  assert.equal((await send({ questionId: 1, answer })).status, 503);
  aiWorks = true;
});

test("only allowed web addresses get CORS permission", async () => {
  const allowed = await call("/", { headers: { Origin: "http://allowed.test" } });
  const blocked = await call("/", { headers: { Origin: "http://evil.test" } });

  assert.equal(allowed.headers.get("access-control-allow-origin"), "http://allowed.test");
  assert.equal(blocked.headers.get("access-control-allow-origin"), null);
});
