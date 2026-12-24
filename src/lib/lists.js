import { API_URL } from "@/config.js";
import { showDay, toTime } from "@/lib/dates.js";
import { safeLink } from "@/lib/drives.js";

// A registration is for everybody who fits the rules. A test, an interview, a shortlist and a result
// are for a list of students. The server reads that list from the mail or from the file that came with it:
//   item.myList   on every card: { total, you }
//   item.list     on the card's own page: { total, you, details, people, hasNumbers, files }
// "you" is "yes", "maybe" (your name is on it, but we can't be sure it is you), "no", or "" without a list.
// "details" is what the list says about you, like your reporting time.
// Lists with fewer than 30 students come with their names. Longer ones come as a file.

var LIST_KINDS = ["test", "interview", "shortlist", "result"];

export function hasList(item) {
  return LIST_KINDS.indexOf(item.kind) !== -1;
}

var TITLES = {
  test: "Who can take this test",
  interview: "Who is called for the interview",
  shortlist: "Who is on the shortlist",
  result: "Who got selected",
};

export function listTitle(item) {
  return TITLES[item.kind];
}

export function studentCount(total) {
  if (total === 1) {
    return "1 student";
  }
  return total + " students";
}

// The server gives the link to a file without its own address: "/api/files/6b2b...?until=...&key=..."
export function fileLink(file) {
  if (!file.url) {
    return "";
  }
  return safeLink(API_URL + file.url);
}

// Many tests are for everybody who applied. Then the mail has no list, and says so.
export function isForAllWhoApplied(item) {
  return /\b(applied|registered)\s+(students|candidates)\b/i.test(item.description || "");
}

// For the bell: what does it mean that you are on this list?
export function listNews(item, you) {
  if (you === "maybe") {
    return "Your name is on the list. Is it you?";
  }
  if (item.kind === "result") {
    return "You got selected! Well done.";
  }
  if (item.kind === "interview") {
    return "You are called for the interview.";
  }
  if (item.kind === "test") {
    return "You are on the list for this test.";
  }
  return "You are on the shortlist.";
}

// "the list from Tue 29 Sep"
export function listFrom(item) {
  if (!item.postedAt) {
    return "the list";
  }
  return "the list from " + showDay(toTime(item.postedAt));
}

// ---------- "Congratulations" ----------
// The pop-up comes every time you open the site, until you press "Don't show this again".
// The browser remembers both things: what was shown since you opened the site, and what you switched off.

var SHOWN_KEY = "pt_congrats_shown"; // forgotten when you close the tab
var OFF_KEY = "pt_congrats_off"; // stays on this device

// Used when the browser blocks its storage: then it is remembered until the page is closed
var onlyHere = {};

// A blocked storage throws as soon as it is touched, so call this inside try/catch only
function storageOf(name) {
  if (name === SHOWN_KEY) {
    return sessionStorage;
  }
  return localStorage;
}

function readKeys(name) {
  try {
    var saved = JSON.parse(storageOf(name).getItem(name));
    if (Array.isArray(saved)) {
      return saved;
    }
  } catch (err) {
    return onlyHere[name] || [];
  }
  return [];
}

function addKeys(name, keys) {
  var all = readKeys(name).slice();
  for (var i = 0; i < keys.length; i++) {
    if (all.indexOf(keys[i]) === -1) {
      all.push(keys[i]);
    }
  }
  try {
    storageOf(name).setItem(name, JSON.stringify(all));
  } catch (err) {
    onlyHere[name] = all;
  }
}

// Two students can use the same computer, so the key holds the user too
function keysOf(user, news) {
  var keys = [];
  for (var i = 0; i < news.length; i++) {
    keys.push(user.id + "-" + news[i].opportunity._id);
  }
  return keys;
}

// Which of the lists that have you on it did not get their pop-up yet?
export function newCongrats(user, selected) {
  var shown = readKeys(SHOWN_KEY);
  var off = readKeys(OFF_KEY);
  var keys = keysOf(user, selected);
  var fresh = [];
  for (var i = 0; i < selected.length; i++) {
    if (shown.indexOf(keys[i]) === -1 && off.indexOf(keys[i]) === -1) {
      fresh.push(selected[i]);
    }
  }
  return fresh;
}

export function congratsShown(user, news) {
  addKeys(SHOWN_KEY, keysOf(user, news));
}

export function congratsOff(user, news) {
  addKeys(OFF_KEY, keysOf(user, news));
}
