const { ObjectId } = require("mongodb");
const { collection } = require("../db");

const attempts = () => collection("attempts");

const UNFINISHED_HOURS = 2;

// Records which questions were handed out, so only those are scored
async function start(userId, questionIds) {
  const result = await attempts().insertOne({
    userId,
    questionIds,
    submittedAt: null,
    // MongoDB removes the attempt at this time unless it is submitted first
    expiresAt: new Date(Date.now() + UNFINISHED_HOURS * 60 * 60 * 1000)
  });

  return result.insertedId.toString();
}

function findOpen(id, userId) {
  if (typeof id !== "string" || !/^[0-9a-f]{24}$/.test(id)) return null;

  return attempts().findOne({
    _id: new ObjectId(id),
    userId,
    submittedAt: null,
    expiresAt: { $gt: new Date() }
  });
}

// Returns false if the attempt was already submitted
async function finish(id, answers, scores) {
  const result = await attempts().updateOne(
    { _id: id, submittedAt: null },
    { $set: { answers, ...scores, submittedAt: new Date() }, $unset: { expiresAt: "" } }
  );

  return result.modifiedCount === 1;
}

// Newest first
function history(userId) {
  return attempts()
    .find(
      { userId, submittedAt: { $ne: null } },
      { projection: { _id: 0, submittedAt: 1, techScore: 1, techTotal: 1, commScore: 1, commTotal: 1 } }
    )
    .sort({ submittedAt: -1 })
    .limit(50)
    .toArray();
}

function removeAllForUser(userId) {
  return attempts().deleteMany({ userId });
}

function count() {
  return attempts().countDocuments({ submittedAt: { $ne: null } });
}

module.exports = { start, findOpen, finish, history, removeAllForUser, count };
