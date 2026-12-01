const { collection } = require("../db");

const questions = () => collection("questions");

function random(category, count) {
  return questions().aggregate([
    { $match: { category } },
    { $sample: { size: count } }
  ]).toArray();
}

function findByIds(ids) {
  return questions().find({ _id: { $in: ids } }).toArray();
}

// Makes the database match the question bank
async function replaceAll(list) {
  await questions().bulkWrite(list.map(({ id, ...q }) => ({
    replaceOne: { filter: { _id: id }, replacement: q, upsert: true }
  })));
  await questions().deleteMany({ _id: { $nin: list.map(q => q.id) } });
}

module.exports = { random, findByIds, replaceAll };
