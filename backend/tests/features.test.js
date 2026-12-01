// Tests for accounts, one-time links, contact, admin and backups
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const mongoHost = process.env.TEST_MONGODB_HOST || "mongodb://127.0.0.1:27017";
process.env.MONGODB_URI = `${mongoHost}/skillforge_features_test_${process.pid}`;
process.env.APP_URL = "http://app.test";
process.env.SIGNUPS_PER_HOUR = "100";

const password = "dummy-test-value";
const outbox = [];
let db, config, bank, users, questions, api;

before(async () => {
  config = require("../config");
  db = require("../db");
  bank = require("../data/questions");
  users = require("../models/users");
  questions = require("../models/questions");
  require("../mailer").send = async mail => outbox.push(mail); // capture instead of printing

  await db.connect(config.mongoUri);
  await questions.replaceAll(bank);

  api = http.createServer(require("../app"));
  await new Promise(done => api.listen(0, "127.0.0.1", done));
});

after(async () => {
  api?.close();
  if (db) {
    await db.drop();
    await db.close();
  }
});

async function call(route, { method, body, token } = {}) {
  const res = await fetch(`http://127.0.0.1:${api.address().port}${route}`, {
    method: method || (body ? "POST" : "GET"),
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body)
  });
  return { status: res.status, body: await res.json().catch(() => null), headers: res.headers };
}

const login = (email, pass = password) => call("/api/auth/login", { body: { email, password: pass } });

async function signIn(email) {
  await call("/api/auth/register", { body: { name: "Test", email, password } });
  return (await login(email)).body.token;
}

// The one-time code from the latest email to this address
function linkFor(email, page) {
  const mail = outbox.filter(m => m.to === email && m.text.includes(`/${page}.html`)).at(-1);
  return mail?.text.match(/token=([0-9a-f]+)/)[1];
}

test("replies carry safety headers", async () => {
  const res = await call("/api/questions");

  assert.equal(res.headers.get("x-content-type-options"), "nosniff");
  assert.equal(res.headers.get("x-frame-options"), "DENY");
  assert.match(res.headers.get("content-security-policy"), /default-src 'none'/);
  assert.equal(res.headers.get("x-powered-by"), null);
});

test("an email can be confirmed once", async () => {
  const email = "verify@example.test";
  const token = await signIn(email);
  assert.equal((await call("/api/account", { token })).body.emailVerified, false);

  const code = linkFor(email, "verify");
  assert.equal((await call("/api/auth/verify", { body: { token: code } })).status, 200);
  assert.equal((await call("/api/auth/verify", { body: { token: code } })).status, 400);
  assert.equal((await call("/api/account", { token })).body.emailVerified, true);
});

test("password reset works once and logs out old sessions", async () => {
  const email = "reset@example.test";
  const oldSession = await signIn(email);
  const forgot = address => call("/api/auth/forgot", { body: { email: address } });

  const known = await forgot(email);
  const unknown = await forgot("nobody@example.test");
  assert.deepEqual(known.body, unknown.body); // doesn't reveal who is registered

  const code = linkFor(email, "reset");
  const reset = pass => call("/api/auth/reset", { body: { token: code, password: pass } });

  assert.equal((await reset("short")).status, 400);
  assert.equal((await reset("another-test-value")).status, 200);
  assert.equal((await reset("third-test-value")).status, 400);
  assert.equal((await call("/api/account", { token: oldSession })).status, 401);
  assert.equal((await login(email)).status, 401);
  assert.equal((await login(email, "another-test-value")).status, 200);
});

test("name and password can be changed", async () => {
  const email = "change@example.test";
  const token = await signIn(email);
  const other = (await login(email)).body.token;

  assert.equal((await call("/api/account", { method: "PATCH", token, body: { name: "New Name" } })).status, 200);
  assert.equal((await call("/api/account", { token })).body.name, "New Name");

  const change = currentPassword =>
    call("/api/account/password", { token, body: { currentPassword, newPassword: "another-test-value" } });

  assert.equal((await change("wrong-password")).status, 403);
  assert.equal((await change(password)).status, 200);
  assert.equal((await call("/api/account", { token })).status, 200);
  assert.equal((await call("/api/account", { token: other })).status, 401);
});

test("deleting an account removes its data", async () => {
  const email = "delete@example.test";
  const token = await signIn(email);
  await call("/api/questions", { token });
  const { _id } = await users.findByEmail(email);

  const remove = pass => call("/api/account/delete", { token, body: { password: pass } });
  assert.equal((await remove("wrong-password")).status, 403);
  assert.equal((await remove(password)).status, 200);

  assert.equal(await users.findByEmail(email), null);
  for (const name of ["attempts", "sessions", "tokens"]) {
    assert.equal(await db.collection(name).countDocuments({ userId: _id }), 0, name);
  }
});

test("only admins can use the admin routes", async () => {
  const email = "admin@example.test";
  const token = await signIn(email);
  assert.equal((await call("/api/admin/overview", { token })).status, 403);

  await users.setRole(email, "admin");
  assert.equal((await call("/api/admin/overview", { token })).status, 200);
  assert.equal((await call("/api/admin/errors", { token })).status, 200);
});

test("admin question changes survive loading the bank again", async () => {
  const email = "editor@example.test";
  const token = await signIn(email);
  await users.setRole(email, "admin");

  const question = { question: "New one?", category: "Technical", options: ["Yes", "No"], answer: "Yes" };
  const send = (route, method, body) => call(route, { method, token, body });

  assert.equal((await send("/api/admin/questions", "POST", { ...question, answer: "Maybe" })).status, 400);
  const added = await send("/api/admin/questions", "POST", question);
  assert.equal(added.status, 201);
  assert.equal((await send("/api/admin/questions/1", "PUT", { ...question, question: "Edited?" })).status, 200);
  assert.equal((await send("/api/admin/questions/2", "DELETE")).status, 200);

  await questions.replaceAll(bank);
  const list = (await send("/api/admin/questions", "GET")).body;

  assert.equal(list.find(q => q.id === 1).question, "Edited?");
  assert.ok(!list.some(q => q.id === 2));
  assert.ok(list.some(q => q.id === added.body.id));
  assert.equal(list.length, bank.length);
});

test("contact messages are checked, saved and limited", async () => {
  const send = message =>
    call("/api/contact", { body: { name: "Visitor", email: "v@example.test", message } });

  assert.equal((await send("short")).status, 400);
  assert.equal((await send("This message is long enough.")).status, 201);
  assert.equal(await db.collection("messages").countDocuments(), 1);

  for (let i = 0; i < 3; i++) await send("This message is long enough.");
  assert.equal((await send("This message is long enough.")).status, 429);
});

test("a backup can be restored", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "skillforge-backup-"));
  const run = (script, ...args) => execFileSync(process.execPath, [path.join("scripts", script), ...args], {
    cwd: path.join(__dirname, ".."),
    env: { ...process.env, BACKUP_DIR: dir },
    stdio: "pipe"
  });

  try {
    const before = await db.collection("users").find().sort({ email: 1 }).toArray();
    run("backup.js");
    const folder = path.join(dir, fs.readdirSync(dir)[0]);

    assert.throws(() => run("restore.js", folder)); // won't overwrite without --replace
    await db.collection("users").deleteMany({});
    run("restore.js", folder, "--replace");

    assert.deepEqual(await db.collection("users").find().sort({ email: 1 }).toArray(), before);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
