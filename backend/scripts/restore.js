// Usage: npm run restore -- backups/<folder> [--replace]
const fs = require("fs");
const path = require("path");
const { EJSON } = require("mongodb").BSON;
const config = require("../config");
const db = require("../db");

async function run() {
  const [folder, flag] = process.argv.slice(2);
  if (!folder || !fs.existsSync(folder)) throw new Error("Give the path of a backup folder");

  // Read everything first, so a broken file changes nothing
  const files = fs.readdirSync(folder).filter(f => f.endsWith(".json"));
  const data = files.map(file => ({
    name: path.basename(file, ".json"),
    docs: EJSON.parse(fs.readFileSync(path.join(folder, file), "utf8"), { relaxed: false })
  }));

  await db.connect(config.mongoUri);

  if (flag !== "--replace") {
    for (const { name } of data) {
      if (await db.collection(name).countDocuments() > 0) {
        await db.close();
        throw new Error(`"${name}" already has data. Add --replace to overwrite it`);
      }
    }
  }

  for (const { name, docs } of data) {
    await db.collection(name).deleteMany({});
    if (docs.length > 0) await db.collection(name).insertMany(docs);
    console.log(`${name}: ${docs.length}`);
  }

  await db.close();
}

run().catch(err => {
  console.error("Restore failed:", err.message);
  process.exit(1);
});
