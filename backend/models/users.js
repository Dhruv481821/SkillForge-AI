const { collection } = require("../db");

const users = () => collection("users");

function findByEmail(email) {
  return users().findOne({ email });
}

function findById(id) {
  return users().findOne({ _id: id });
}

// Returns false if the email is already registered
async function create({ name, email, salt, passwordHash }) {
  try {
    await users().insertOne({ name, email, salt, passwordHash, createdAt: new Date() });
    return true;
  } catch (err) {
    if (err.code === 11000) return false; // duplicate key
    throw err;
  }
}

module.exports = { findByEmail, findById, create };
