// Saves a copy of the data to backups/<date and time>/
const fs = require("fs");
const path = require("path");
const { EJSON } = require("mongodb").BSON;
const config = require("../config");
const db = require("../db");

// Sessions and one-time links are left out on purpose
const COLLECTIONS = ["users", "questions", "attempts", "messages"];

async function run() {
  const root = process.env.BACKUP_DIR || path.join(__dirname, "..", "backups");
  const folder = path.join(root, new Date().toISOString().replace(/[:.]/g, "-"));

  await db.connect(config.mongoUri);
  fs.mkdirSync(folder, { recursive: true });

  for (const name of COLLECTIONS) {
    const docs = await db.collection(name).find().toArray();
    fs.writeFileSync(path.join(folder, `${name}.json`), EJSON.stringify(docs, { relaxed: false }));
    console.log(`${name}: ${docs.length}`);
  }

  await db.close();
  console.log(`Saved to ${folder}`);
}

run().catch(err => {
  console.error("Backup failed:", err.message);
  process.exit(1);
});
