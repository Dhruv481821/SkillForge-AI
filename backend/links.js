// Builds and sends the one-time links
const mailer = require("./mailer");
const tokens = require("./models/tokens");
const { appUrl } = require("./config");

async function sendVerification(user) {
  const token = await tokens.create(user._id, "verify", 24);
  await mailer.send({
    to: user.email,
    subject: "Confirm your SkillForge email",
    text: `Open this link within 24 hours:\n${appUrl}/verify.html?token=${token}`
  });
}

async function sendPasswordReset(user) {
  const token = await tokens.create(user._id, "reset", 1);
  await mailer.send({
    to: user.email,
    subject: "Reset your SkillForge password",
    text: `Open this link within 1 hour:\n${appUrl}/reset.html?token=${token}`
  });
}

module.exports = { sendVerification, sendPasswordReset };
