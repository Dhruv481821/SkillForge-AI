// No email service is set up, so messages are printed in the backend terminal.
// To send real email later, replace the body of send().
async function send({ to, subject, text }) {
  console.log(`\n--- EMAIL to ${to} ---\n${subject}\n${text}\n---\n`);
}

module.exports = { send };
