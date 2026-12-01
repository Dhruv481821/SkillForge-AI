// Loads the question bank into the database. Safe to run again.
const config = require("../config");
const db = require("../db");
const questions = require("../models/questions");
const bank = require("../data/questions");

async function seed() {
  await db.connect(config.mongoUri);
  await questions.replaceAll(bank);
  console.log(`Loaded ${bank.length} questions`);
  await db.close();
}

seed().catch(err => {
  console.error("Seeding failed:", err.message);
  process.exit(1);
});
