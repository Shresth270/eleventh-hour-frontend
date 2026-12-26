import { api } from "@/lib/api.js";

// "Continue with Google", without a second window (many browsers block those):
//   1. The button sends the visitor to Google (goToGoogle).
//   2. They choose their VIT account there.
//   3. Google sends them back to /google (pages/GoogleReturn.jsx). Behind the # of the address is a token,
//      signed by Google, that says who they are (readGoogleAnswer).
//   4. Our server checks the token and logs them in.
// Google explains it here: https://developers.google.com/identity/openid-connect/openid-connect

var GOOGLE_URL = "https://accounts.google.com/o/oauth2/v2/auth";
var RETURN_PATH = "/google"; // the full address must be in the "Authorized redirect URIs" at Google
var VIT_DOMAIN = "vitstudent.ac.in";
var ID_KEY = "pt_google"; // the Client ID from last time (so the button is there at once), or "off"
var TRIP_KEY = "pt_google_trip"; // what we remember while the visitor is at Google

var STOPPED = "You stopped the Google login. Try again, or use your VIT email and a password.";
var NOT_RIGHT = "Google login did not work. Try again, or use your VIT email and a password.";

// ---------- the Client ID ----------

function readSaved() {
  try {
    return localStorage.getItem(ID_KEY) || "";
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
    localStorage.setItem(ID_KEY, clientId || "off");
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

// ---------- the way to Google ----------

// A long text that nobody can guess
function randomText() {
  var numbers = crypto.getRandomValues(new Uint32Array(5));
  return Array.from(numbers).join("");
}

//   from   the page they wanted to see before we asked for a login ("" = the feed)
export function goToGoogle(clientId, from) {
  // Google gives both random texts back, so we can see that the answer belongs to this visitor:
  // "state" is in the address, "nonce" is inside the token.
  var trip = { state: randomText(), nonce: randomText(), from: from };
  try {
    sessionStorage.setItem(TRIP_KEY, JSON.stringify(trip));
  } catch (err) {
    // blocked: then readGoogleAnswer says that it did not work
  }

  var question = new URLSearchParams({
    client_id: clientId,
    redirect_uri: window.location.origin + RETURN_PATH,
    response_type: "id_token",
    scope: "openid email profile",
    hd: VIT_DOMAIN, // Google then shows the VIT accounts first. Our server checks it again.
    prompt: "select_account",
    state: trip.state,
    nonce: trip.nonce,
  });
  window.location.assign(GOOGLE_URL + "?" + question.toString());
}

// ---------- the way back ----------

function takeTrip() {
  var trip = null;
  try {
    trip = JSON.parse(sessionStorage.getItem(TRIP_KEY));
    sessionStorage.removeItem(TRIP_KEY); // every trip counts only once
  } catch (err) {
    // blocked or broken: the same as no trip
  }
  return trip;
}

// The middle part of the token is readable text. Whether the token is real is checked by our server.
function readNonce(token) {
  try {
    var middle = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(middle)).nonce;
  } catch (err) {
    return "";
  }
}

function readAnswer() {
  var parts = new URLSearchParams(window.location.hash.slice(1));
  var token = parts.get("id_token") || "";
  var problem = parts.get("error") || "";
  if (token === "" && problem === "") {
    return { token: "", from: "", error: "" };
  }

  // The token must not stay in the address, where somebody could copy it
  window.history.replaceState(window.history.state, "", RETURN_PATH);

  var trip = takeTrip();
  if (!trip || trip.state !== parts.get("state")) {
    return { token: "", from: "", error: NOT_RIGHT }; // not the answer to our question
  }
  if (problem === "access_denied") {
    return { token: "", from: trip.from, error: STOPPED };
  }
  if (problem !== "" || trip.nonce !== readNonce(token)) {
    return { token: "", from: trip.from, error: NOT_RIGHT };
  }
  return { token: token, from: trip.from, error: "" };
}

// What Google said: { token, from, error }. All three are "" when nobody came from Google.
// The address is read only once, so the page may ask as often as it likes.
var answer = null;

export function readGoogleAnswer() {
  if (answer === null) {
    answer = readAnswer();
  }
  return answer;
}
