// Messages sent from the Contact page
const { ObjectId } = require("mongodb");
const { collection } = require("../db");

const messages = () => collection("messages");

function create({ name, email, message }) {
  return messages().insertOne({ name, email, message, createdAt: new Date() });
}

function list() {
  return messages().find().sort({ createdAt: -1 }).limit(100).toArray();
}

async function remove(id) {
  if (!/^[0-9a-f]{24}$/.test(id)) return false;
  return (await messages().deleteOne({ _id: new ObjectId(id) })).deletedCount === 1;
}

function removeByEmail(email) {
  return messages().deleteMany({ email });
}

function count() {
  return messages().countDocuments();
}

module.exports = { create, list, remove, removeByEmail, count };
