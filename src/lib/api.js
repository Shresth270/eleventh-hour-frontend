import { API_URL } from "@/config.js";

var TOKEN_KEY = "pt_token";

// ---------- token storage ----------
// localStorage can throw (private mode, blocked storage), so every use is in try/catch.

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || "";
  } catch (err) {
    return "";
  }
}

export function setToken(token) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch (err) {
    // nothing to do: the user stays logged in until the page is closed
  }
}

export function clearToken() {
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

export var AUTH_EXPIRED_EVENT = "auth:expired";

function makeError(message, status, data) {
  var err = new Error(message);
  err.status = status;
  err.data = data || null;
  return err;
}

export async function apiRequest(method, path, body) {
  var token = getToken();
  var headers = { Accept: "application/json" };
  if (token) {
    headers.Authorization = "Bearer " + token;
  }

  var options = { method: method, headers: headers };
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }

  var response;
  try {
    response = await fetch(API_URL + path, options);
  } catch (err) {
    throw makeError(
      "Can't reach the server. It may be waking up, so try again in a few seconds.",
      0,
      null
    );
  }

  var data = null;
  try {
    data = await response.json();
  } catch (err) {
    data = null;
  }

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
    message = "Too many requests. Wait a few minutes and try again.";
  }

  throw makeError(message, response.status, data);
}

export var api = {
  get: function (path) {
    return apiRequest("GET", path);
  },
  post: function (path, body) {
    return apiRequest("POST", path, body === undefined ? {} : body);
  },
  patch: function (path, body) {
    return apiRequest("PATCH", path, body);
  },
  del: function (path) {
    return apiRequest("DELETE", path);
  },
};
