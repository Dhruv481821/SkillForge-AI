const config = require("./config");
const db = require("./db");
const app = require("./app");
const errors = require("./models/errors");

// Record anything that slips through, instead of losing it
process.on("unhandledRejection", err => {
  console.error(err);
  errors.record(err);
});

async function start() {
  await db.connect(config.mongoUri);

  app.listen(config.port, () => {
    console.log(`Server running on port ${config.port}`);
  });
}

start().catch(err => {
  console.error("Could not start. Is MongoDB running?", err.message);
  process.exit(1);
});
