// Keeps the last answers of the server on this device (in localStorage). That is why you see your cards
// right away when the free server is still waking up, and also when you have no internet.
// lib/api.js uses this for every GET. Logging out deletes everything.
//
//   canKeep(path)            is this something we keep?
//   keepAnswer(path, data)   keeps it, with the time
//   readAnswer(path)         { data, at }, or null
//   forgetAnswers()          deletes all of it

var LIST_KEY = "pt_saved"; // which addresses we have, the oldest first
var ITEM_KEY = "pt_saved:"; // + the address
var MAX_ANSWERS = 30;

// Only things you look at: who you are, the feed, the cards you opened, your tracker and your reminders
var KEPT_PATHS = ["/api/auth/me", "/api/opportunities", "/api/tracking"];

export function canKeep(path) {
  // Not for a search: every word would be one more thing to keep
  if (path.indexOf("&q=") !== -1) {
    return false;
  }
  for (var i = 0; i < KEPT_PATHS.length; i++) {
    if (path.indexOf(KEPT_PATHS[i]) === 0) {
      return true;
    }
  }
  return false;
}

function readList() {
  var list = JSON.parse(localStorage.getItem(LIST_KEY));
  if (Array.isArray(list)) {
    return list;
  }
  return [];
}

export function keepAnswer(path, data) {
  try {
    var list = readList();
    var place = list.indexOf(path);
    if (place !== -1) {
      list.splice(place, 1);
    }
    list.push(path);

    // Too many? The ones we did not use for the longest time go
    while (list.length > MAX_ANSWERS) {
      localStorage.removeItem(ITEM_KEY + list.shift());
    }

    localStorage.setItem(ITEM_KEY + path, JSON.stringify({ at: Date.now(), data: data }));
    localStorage.setItem(LIST_KEY, JSON.stringify(list));
  } catch (err) {
    // Storage is full or blocked. Then we start over, or simply keep nothing.
    forgetAnswers();
  }
}

export function readAnswer(path) {
  try {
    var saved = JSON.parse(localStorage.getItem(ITEM_KEY + path));
    if (saved && saved.data) {
      return saved;
    }
  } catch (err) {
    // blocked or broken: nothing saved
  }
  return null;
}

export function forgetAnswers() {
  clearNote();
  try {
    var list = readList();
    for (var i = 0; i < list.length; i++) {
      localStorage.removeItem(ITEM_KEY + list[i]);
    }
    localStorage.removeItem(LIST_KEY);
  } catch (err) {
    // nothing to do
  }
}

// ---------- the note "this is what we saved" ----------
// While the page shows saved answers, everyone should know. The note holds the time of the oldest one shown.
//   readNote()   { at }, or null when everything on the screen is fresh
//   setNote(at)
//   clearNote()
// components/layout/SavedNote.jsx listens to the event, shows the message and brings the fresh answers.

export var NOTE_EVENT = "saved:note";

var note = null;

export function readNote() {
  return note;
}

export function setNote(at) {
  if (note && note.at <= at) {
    return;
  }
  note = { at: at };
  window.dispatchEvent(new Event(NOTE_EVENT));
}

export function clearNote() {
  if (note) {
    note = null;
    window.dispatchEvent(new Event(NOTE_EVENT));
  }
}
