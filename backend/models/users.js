const { collection } = require("../db");

const users = () => collection("users");

function findByEmail(email) {
  return users().findOne({ email });
}

function findById(id) {
  return users().findOne({ _id: id });
}

// Returns the new id, or null if the email is already registered
async function create({ name, email, salt, passwordHash }) {
  try {
    const result = await users().insertOne({
      name, email, salt, passwordHash, emailVerified: false, createdAt: new Date()
    });
    return result.insertedId;
  } catch (err) {
    if (err.code === 11000) return null; // duplicate key
    throw err;
  }
}

function update(id, changes) {
  return users().updateOne({ _id: id }, { $set: changes });
}

function setRole(email, role) {
  return users().updateOne({ email }, { $set: { role } });
}

function remove(id) {
  return users().deleteOne({ _id: id });
}

function count() {
  return users().countDocuments();
}

module.exports = { findByEmail, findById, create, update, setRole, remove, count };
