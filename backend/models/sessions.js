const crypto = require("crypto");
const { collection } = require("../db");
const { sessionHours } = require("../config");

const sessions = () => collection("sessions");

// Only a hash of the token is stored, so a leaked database can't be used to log in
function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function create(userId) {
  const token = crypto.randomBytes(32).toString("hex");

  await sessions().insertOne({
    _id: hashToken(token),
    userId,
    expiresAt: new Date(Date.now() + sessionHours * 60 * 60 * 1000)
  });

  return token;
}

// Checks expiresAt too, because MongoDB's cleanup can lag by about a minute
function findValid(token) {
  return sessions().findOne({ _id: hashToken(token), expiresAt: { $gt: new Date() } });
}

function remove(token) {
  return sessions().deleteOne({ _id: hashToken(token) });
}

// keepToken leaves the current device logged in
function removeAllForUser(userId, keepToken) {
  const filter = { userId };
  if (keepToken) filter._id = { $ne: hashToken(keepToken) };
  return sessions().deleteMany(filter);
}

module.exports = { create, findValid, remove, removeAllForUser };
