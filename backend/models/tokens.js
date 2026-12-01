// One-time links for password reset and email confirmation
const crypto = require("crypto");
const { collection } = require("../db");

const tokens = () => collection("tokens");
const hash = token => crypto.createHash("sha256").update(token).digest("hex");

// A new link replaces any older one of the same type
async function create(userId, type, hours) {
  const token = crypto.randomBytes(32).toString("hex");

  await tokens().deleteMany({ userId, type });
  await tokens().insertOne({
    _id: hash(token),
    userId,
    type,
    expiresAt: new Date(Date.now() + hours * 60 * 60 * 1000)
  });

  return token;
}

// Finds and deletes in one step, so a link works only once
async function consume(token, type) {
  if (typeof token !== "string") return null;
  return tokens().findOneAndDelete({ _id: hash(token), type, expiresAt: { $gt: new Date() } });
}

function removeAllForUser(userId) {
  return tokens().deleteMany({ userId });
}

module.exports = { create, consume, removeAllForUser };
