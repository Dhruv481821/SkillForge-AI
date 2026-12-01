const { collection } = require("../db");

const questions = () => collection("questions");

// Ids from here up belong to questions added in the admin panel
const ADMIN_IDS_FROM = 100000;
const LIVE = { deleted: { $ne: true } };

function random(category, count) {
  return questions().aggregate([
    { $match: { category, ...LIVE } },
    { $sample: { size: count } }
  ]).toArray();
}

// Includes deleted ones, so a test already in progress can still be scored
function findByIds(ids) {
  return questions().find({ _id: { $in: ids } }).toArray();
}

function list() {
  return questions().find(LIVE).sort({ category: -1, _id: 1 }).toArray();
}

function count() {
  return questions().countDocuments(LIVE);
}

async function add(question) {
  const id = Date.now();
  await questions().insertOne({ _id: id, ...question, editedByAdmin: true });
  return id;
}

async function update(id, question) {
  const result = await questions().updateOne(
    { _id: id, ...LIVE },
    { $set: { ...question, editedByAdmin: true } }
  );
  return result.matchedCount === 1;
}

// Marked as deleted, not removed, so loading the bank again doesn't bring it back
async function remove(id) {
  const result = await questions().updateOne(
    { _id: id, ...LIVE },
    { $set: { deleted: true, editedByAdmin: true } }
  );
  return result.matchedCount === 1;
}

// Loads the question bank without overwriting changes made in the admin panel
async function replaceAll(list) {
  const edited = await questions().find({ editedByAdmin: true }, { projection: { _id: 1 } }).toArray();
  const protectedIds = new Set(edited.map(q => q._id));
  const incoming = list.filter(q => !protectedIds.has(q.id));

  if (incoming.length > 0) {
    await questions().bulkWrite(incoming.map(({ id, ...q }) => ({
      replaceOne: { filter: { _id: id }, replacement: q, upsert: true }
    })));
  }

  await questions().deleteMany({
    _id: { $lt: ADMIN_IDS_FROM, $nin: list.map(q => q.id) },
    editedByAdmin: { $ne: true }
  });
}

module.exports = { random, findByIds, list, count, add, update, remove, replaceAll };
