// The password rules, the same as in the backend: at least 8 characters, at most 72 bytes.

export var PASSWORD_HINT = "At least 8 letters or numbers.";

// Returns a message, or "" when the password is fine
export function passwordProblem(password) {
  if (password.length < 8) {
    return "That's too short. Use at least 8 letters or numbers.";
  }
  if (new TextEncoder().encode(password).length > 72) {
    return "That's too long. Use a shorter one.";
  }
  return "";
}
