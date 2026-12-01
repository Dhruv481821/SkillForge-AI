// Server errors, kept for 30 days and shown in the admin panel
const { collection } = require("../db");

const errors = () => collection("errors");

// Never throws: recording a problem must not cause another one.
// Request bodies are left out so passwords and answers are never stored.
async function record(err, req) {
  try {
    await errors().insertOne({
      message: String(err?.message ?? err),
      stack: String(err?.stack ?? "").slice(0, 4000),
      method: req?.method ?? null,
      path: req ? req.originalUrl.split("?")[0] : null,
      createdAt: new Date()
    });
  } catch (failure) {
    console.error("Could not record the error:", failure.message);
  }
}

function list() {
  return errors().find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).limit(50).toArray();
}

function count() {
  return errors().countDocuments();
}

module.exports = { record, list, count };
