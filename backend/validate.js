const MIN_PASSWORD = 8;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isFilled = value => typeof value === "string" && value.trim() !== "";
const normalizeEmail = email => email.trim().toLowerCase();
const isEmail = value => isFilled(value) && value.length <= 254 && EMAIL_PATTERN.test(value.trim());
const isName = value => isFilled(value) && value.trim().length <= 80;

// Returns a message if the password is not acceptable
function passwordProblem(password) {
  if (typeof password !== "string" || password.length < MIN_PASSWORD) {
    return `Password must be at least ${MIN_PASSWORD} characters`;
  }
  if (password.length > 200) return "Password is too long";
  return null;
}

module.exports = { isFilled, normalizeEmail, isEmail, isName, passwordProblem };
