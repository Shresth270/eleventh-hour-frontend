import { api } from "@/lib/api.js";

// Everything about the 6-digit codes we send by mail.
// The backend's rules: a code works for 10 minutes and 5 tries, a new one can be sent every 60 seconds
// and at most 5 times an hour.

export var CODE_LIFE_MS = 10 * 60 * 1000;
export var RESEND_WAIT_MS = 60 * 1000;

// What the code screens need to know about the last code:
//   sentAt    when it was sent (0 = we don't know)
//   resendAt  when "Send a new code" may be pressed again
//   devCode   the code itself, only when the backend runs on your laptop with EMAIL_MODE=console
export var NO_CODE = { sentAt: 0, resendAt: 0, devCode: "" };

export function codeJustSent(data) {
  var devCode = "";
  if (import.meta.env.DEV && data && data.devCode) {
    devCode = data.devCode;
  }
  return { sentAt: Date.now(), resendAt: Date.now() + RESEND_WAIT_MS, devCode: devCode };
}

// The server said "wait first". Works out until when.
export function waitUntil(err) {
  if (err.data && err.data.retryAfterSeconds) {
    return Date.now() + err.data.retryAfterSeconds * 1000;
  }
  return 0;
}

// Asks the server for a new code. kind is "signup" or "reset".
// Returns { code, error }: "code" is what the screen should remember, "error" is a message or "".
export async function sendNewCode(kind, email) {
  var path = "/api/auth/resend-code";
  if (kind === "reset") {
    path = "/api/auth/forgot-password";
  }

  try {
    var data = await api.postPublic(path, { email: email });
    return { code: codeJustSent(data), error: "" };
  } catch (err) {
    var until = waitUntil(err);
    var waitMs = until - Date.now();

    // Asked again within a minute: the code from a moment ago still works
    if (err.status === 429 && waitMs > 0 && waitMs <= RESEND_WAIT_MS) {
      return { code: { sentAt: until - RESEND_WAIT_MS, resendAt: until, devCode: "" }, error: "" };
    }
    return { code: { sentAt: 0, resendAt: until, devCode: "" }, error: err.message };
  }
}

// Turns the server's answer about a wrong code into simple words
export function codeErrorWords(err) {
  if (err.data && err.data.attemptsLeft === 1) {
    return "That code is not right. You have 1 try left.";
  }
  if (err.data && err.data.attemptsLeft > 1) {
    return "That code is not right. You have " + err.data.attemptsLeft + " tries left.";
  }
  return err.message;
}

// "9:41"
export function showMinutes(ms) {
  var seconds = Math.max(0, Math.ceil(ms / 1000));
  var rest = seconds % 60;
  if (rest < 10) {
    rest = "0" + rest;
  }
  return Math.floor(seconds / 60) + ":" + rest;
}

// ---------- remembering the code screen ----------
// On phones, opening the mail app can close our tab. We note that a code is on its way,
// so the code screen is still there when you come back.
// sessionStorage lasts only for this tab. The password is never saved.

var STORAGE_KEY = "pt_code";

export function rememberCode(kind, email, name, sentAt) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ kind: kind, email: email, name: name, sentAt: sentAt }));
  } catch (err) {
    // blocked: the screen just isn't remembered
  }
}

export function forgetCode() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    // nothing to do
  }
}

// Returns { kind, email, name, sentAt }, or null when there is none or it is too old
export function readCode(kind) {
  try {
    var saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY));
    if (saved && saved.kind === kind && Date.now() - saved.sentAt < CODE_LIFE_MS) {
      return saved;
    }
  } catch (err) {
    // nothing saved
  }
  return null;
}
