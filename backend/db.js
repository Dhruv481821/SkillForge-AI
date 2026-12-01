const { MongoClient } = require("mongodb");

let client;
let db;

async function connect(uri) {
  client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  await client.connect();
  db = client.db();

  // One account per email
  await db.collection("users").createIndex({ email: 1 }, { unique: true });
  // MongoDB deletes sessions by itself once expiresAt has passed
  await db.collection("sessions").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  // History lookups, and cleanup of tests that were never submitted
  await db.collection("attempts").createIndex({ userId: 1, submittedAt: -1 });
  await db.collection("attempts").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  // One-time links and old error records clean themselves up
  await db.collection("tokens").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  await db.collection("errors").createIndex({ createdAt: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 });
}

function collection(name) {
  return db.collection(name);
}

// Used by the tests to remove their throwaway database
async function drop() {
  await db.dropDatabase();
}

async function close() {
  await client.close();
}

module.exports = { connect, collection, drop, close };
