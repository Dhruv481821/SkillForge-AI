// Usage: npm run make-admin -- you@example.com
const config = require("../config");
const db = require("../db");
const users = require("../models/users");

async function run() {
  const email = (process.argv[2] || "").trim().toLowerCase();
  if (!email) throw new Error("Give the email of an existing account");

  await db.connect(config.mongoUri);
  const result = await users.setRole(email, "admin");
  await db.close();

  if (result.matchedCount === 0) throw new Error("No account with that email. Sign up first");
  console.log(`${email} is now an admin`);
}

run().catch(err => {
  console.error(err.message);
  process.exit(1);
});
