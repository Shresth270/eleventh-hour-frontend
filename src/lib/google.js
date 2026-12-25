import { api } from "@/lib/api.js";

// "Continue with Google". Google wants every website to use its own button, which comes with this script:
// https://developers.google.com/identity/gsi/web
// The script is only loaded on the pages that show the button.

var SCRIPT_URL = "https://accounts.google.com/gsi/client";
var STORAGE_KEY = "pt_google"; // the Client ID from last time (so the button is there at once), or "off"
var VIT_DOMAIN = "vitstudent.ac.in";
var MAX_WIDTH = 400; // Google does not make it wider

var loading = null; // the script, on its way (so it is loaded only once)
var startedWith = ""; // the Client ID that Google's script was started with
var onAnswer = null; // the button on the page right now. It gets the answer.

function readSaved() {
  try {
    return localStorage.getItem(STORAGE_KEY) || "";
  } catch (err) {
    return "";
  }
}

// "" when Google login is off, or when this is the first visit
export function savedClientId() {
  var saved = readSaved();
  if (saved === "off") {
    return "";
  }
  return saved;
}

// true only when we know it. Then the cursor may start in the email box, because there is no button above it.
export function isGoogleOff() {
  return readSaved() === "off";
}

function saveClientId(clientId) {
  try {
    localStorage.setItem(STORAGE_KEY, clientId || "off");
  } catch (err) {
    // blocked: then we ask the server again next time
  }
}

// Our server knows the Client ID (GOOGLE_CLIENT_ID). Gives back "" when Google login is off.
export async function askClientId() {
  var clientId = "";
  try {
    var data = await api.get("/api/auth/google");
    clientId = data.clientId || "";
  } catch (err) {
    if (err.status === 0) {
      return savedClientId(); // no answer: what we know from last time is still the best guess
    }
  }
  saveClientId(clientId);
  return clientId;
}

// Loads Google's script. Fails when the browser blocks it.
export function loadGoogle() {
  if (loading) {
    return loading;
  }
  loading = new Promise(function (resolve, reject) {
    var script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = resolve;
    script.onerror = function () {
      script.remove();
      loading = null; // the next page may try again
      reject(new Error("Google's script did not load"));
    };
    document.head.appendChild(script);
  });
  return loading;
}

function handleAnswer(answer) {
  if (onAnswer) {
    onAnswer(answer.credential);
  }
}

// Puts Google's button into "box". Wait for loadGoogle() first.
//   theme      "dark" or "light"
//   onToken    gets the token when somebody has chosen their account
export function drawGoogleButton(box, clientId, theme, onToken) {
  var google = window.google.accounts.id;

  onAnswer = onToken;
  if (startedWith !== clientId) {
    // hd: Google then shows the VIT accounts first. Our server checks it again.
    google.initialize({ client_id: clientId, callback: handleAnswer, hd: VIT_DOMAIN });
    startedWith = clientId;
  }

  var look = "outline";
  if (theme === "dark") {
    look = "filled_black";
  }
  box.replaceChildren();
  google.renderButton(box, {
    type: "standard",
    text: "continue_with",
    size: "large",
    shape: "pill",
    theme: look,
    width: Math.min(box.clientWidth, MAX_WIDTH),
    locale: "en",
  });
}
