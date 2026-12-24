// Remembers that somebody has logged in on this device before. It saves only "yes": no name and no email.
// That is why the main page says "Log in" after a logout, and does not offer a new account again.

var STORAGE_KEY = "pt_known";

export function rememberDevice() {
  try {
    localStorage.setItem(STORAGE_KEY, "yes");
  } catch (err) {
    // blocked: then the main page offers a new account after a logout, as before
  }
}

export function isKnownDevice() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "yes";
  } catch (err) {
    return false;
  }
}
