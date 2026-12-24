import { API_URL } from "@/config.js";
import { canKeep, keepAnswer, readAnswer, readNote, setNote } from "@/lib/savedAnswers.js";
import { isAwake, serverAnswered } from "@/lib/wakeServer.js";

export var TOKEN_KEY = "pt_token";

// The free server can take up to a minute to wake up, so we wait a bit longer than that
var MAX_WAIT_MS = 90 * 1000;

// But when we still have the last answer on this device, nobody has to look at an empty page for longer than this
var SHOW_SAVED_AFTER_MS = 3000;

// Used only when the browser blocks localStorage: the login then lasts until the page is closed
var memoryToken = "";

// ---------- token storage ----------
// localStorage can throw (private mode, blocked storage), so every use is in try/catch.

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || "";
  } catch (err) {
    return memoryToken;
  }
}

export function setToken(token) {
  memoryToken = token;
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch (err) {
    // blocked: memoryToken is used instead
  }
}

export function clearToken() {
  memoryToken = "";
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch (err) {
    // nothing to do
  }
}

// ---------- the request function ----------
// Every call to the backend goes through here, so these rules live in one place:
//  - adds "Authorization: Bearer <token>" when logged in
//  - 401 while holding a token  -> token is cleared and the "auth:expired" event fires
//  - 429                        -> friendly "too many requests" message
//  - network failure            -> says the server may be waking up (Render free sleeps)
// On failure it throws an Error with .status (number) and .data (the JSON body, if any).
//
//   withoutToken  true = never send the saved token (for login, signup and codes)

export var AUTH_EXPIRED_EVENT = "auth:expired";

// How many changes (everything that is not a GET) are on their way to the server right now
var changesOnTheWay = 0;

export function isSendingChanges() {
  return changesOnTheWay > 0;
}

function makeError(message, status, data) {
  var err = new Error(message);
  err.status = status;
  err.data = data || null;
  return err;
}

export async function apiRequest(method, path, body, withoutToken) {
  if (method === "GET") {
    return sendRequest(method, path, body, withoutToken);
  }
  changesOnTheWay = changesOnTheWay + 1;
  try {
    return await sendRequest(method, path, body, withoutToken);
  } finally {
    changesOnTheWay = changesOnTheWay - 1;
  }
}

async function sendRequest(method, path, body, withoutToken) {
  var token = "";
  if (!withoutToken) {
    token = getToken();
  }

  var headers = { Accept: "application/json" };
  if (token) {
    headers.Authorization = "Bearer " + token;
  }

  // Gives up when the server has not answered for a long time
  var stopper = new AbortController();
  var timer = setTimeout(function () {
    stopper.abort();
  }, MAX_WAIT_MS);

  var options = { method: method, headers: headers, signal: stopper.signal };
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }

  var response;
  try {
    response = await fetch(API_URL + path, options);
  } catch (err) {
    clearTimeout(timer);
    var reason = "We can't reach the server. It may be waking up. Try again in a few seconds.";
    if (!navigator.onLine) {
      reason = "You have no internet right now. Try again when you are back online.";
    }
    throw makeError(reason, 0, null);
  }

  serverAnswered();

  var data = null;
  try {
    data = await response.json();
  } catch (err) {
    data = null;
  }
  clearTimeout(timer);

  if (response.ok) {
    return data;
  }

  var message = "Something went wrong. Please try again.";
  if (data && data.error) {
    message = data.error;
  }

  if (response.status === 401 && token) {
    clearToken();
    window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
  }

  if (response.status === 429 && !(data && data.error)) {
    message = "That was too many tries. Wait a few minutes and try again.";
  }

  throw makeError(message, response.status, data);
}

// ---------- looking things up ----------
// Every good answer to a GET is kept on this device (lib/savedAnswers.js). When the server is asleep,
// or there is no internet, you get what it said last time, and a note on the page says so.

function wait(ms) {
  return new Promise(function (resolve) {
    setTimeout(resolve, ms);
  });
}

// Asks the server. Never throws: gives back { data } or { error }.
async function askServer(path) {
  var token = getToken();
  try {
    var data = await apiRequest("GET", path);
    // Only if it is still the same login. Someone may have logged out while we waited.
    if (canKeep(path) && token && getToken() === token) {
      keepAnswer(path, data);
    }
    return { data: data };
  } catch (err) {
    return { error: err };
  }
}

async function get(path) {
  var saved = null;
  if (canKeep(path)) {
    saved = readAnswer(path);
  }

  // The page already shows saved answers, so we know that the server is not there right now
  if (saved && readNote()) {
    setNote(saved.at);
    return saved.data;
  }

  var answer;
  if (saved && !isAwake()) {
    // Whoever is first: the server, or the clock (then "answer" is empty)
    answer = await Promise.race([askServer(path), wait(SHOW_SAVED_AFTER_MS)]);
  } else {
    answer = await askServer(path);
  }

  var noServer = !answer || (answer.error && answer.error.status === 0);
  if (saved && noServer) {
    setNote(saved.at);
    return saved.data;
  }
  if (answer.error) {
    throw answer.error;
  }
  return answer.data;
}

export var api = {
  get: get,
  post: function (path, body) {
    return apiRequest("POST", path, body === undefined ? {} : body);
  },
  // For login, signup and codes: these never need the saved token
  postPublic: function (path, body) {
    return apiRequest("POST", path, body, true);
  },
  patch: function (path, body) {
    return apiRequest("PATCH", path, body);
  },
  del: function (path) {
    return apiRequest("DELETE", path);
  },
};
