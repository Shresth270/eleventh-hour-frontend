import { createContext, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api.js";
import { useFeedCache } from "./FeedCacheContext.jsx";
import { useToast } from "./ToastContext.jsx";

// Your tracker and your reminders, shared by the tracker page, the card pages, the bell and the chat.
//   var tracker = useTracker();
//   tracker.entries               everything in your tracker, or null when it is not loaded yet
//   tracker.error, tracker.load()
//   tracker.change(entry, { status, notes, reminderAt })   changes one entry. Gives back true when it was saved.
//   tracker.remove(entry)                                  takes it out of the tracker. Same answer.
//   tracker.touch()               something was tracked somewhere else: refresh the bell, reload the board next time
//   tracker.refresh()             ask the server again for everything we have. What is on the screen stays until then.
//   tracker.reminders             { due, alerts, upcoming, selected, called } for the bell and the pop-up, or null
//
// An entry looks like this (see GET /api/tracking in docs/api.md):
//   { _id, opportunityId, status, notes, reminderAt, available, opportunity: the card }
// Changes show on the screen at once. If the server says no, they go back and a message explains why.

var CHECK_EVERY_MS = 5 * 60 * 1000;
var ONE_DAY_MS = 24 * 60 * 60 * 1000;

var TrackerContext = createContext(null);

export function TrackerProvider(props) {
  var cache = useFeedCache();
  var showToast = useToast();

  var entriesState = useState(null);
  var entries = entriesState[0];
  var setEntries = entriesState[1];

  var errorState = useState("");
  var error = errorState[0];
  var setError = errorState[1];

  var remindersState = useState(null);
  var reminders = remindersState[0];
  var setReminders = remindersState[1];

  // ---------- the board ----------

  // The server sends at most 50 at a time, so ask until we have them all
  async function load() {
    setError("");
    try {
      var all = [];
      var page = 1;
      var totalPages = 1;
      while (page <= totalPages) {
        var data = await api.get("/api/tracking?limit=50&page=" + page);
        all = all.concat(data.items);
        totalPages = data.totalPages;
        page = page + 1;
      }
      setEntries(all);
    } catch (err) {
      setError(err.message);
    }
  }

  function changeOnScreen(entry, changes) {
    setEntries(function (current) {
      if (!current) {
        return current;
      }
      var next = [];
      for (var i = 0; i < current.length; i++) {
        if (current[i]._id === entry._id) {
          next.push(Object.assign({}, current[i], changes));
        } else {
          next.push(current[i]);
        }
      }
      return next;
    });

    // The same card in the feed
    if (changes.status && entry.opportunityId) {
      cache.changeCard(entry.opportunityId, { myTracking: { _id: entry._id, status: changes.status } });
    }
  }

  function explain(err) {
    // After a 401 the login page explains what happened
    if (err.status !== 401) {
      showToast(err.message);
    }
  }

  async function change(entry, changes) {
    var before = {};
    for (var name in changes) {
      before[name] = entry[name];
    }
    changeOnScreen(entry, changes);
    try {
      await api.patch("/api/tracking/" + entry._id, changes);
    } catch (err) {
      changeOnScreen(entry, before);
      explain(err);
      return false;
    }
    loadReminders();
    return true;
  }

  async function remove(entry) {
    var before = entries;
    if (entries) {
      var rest = [];
      for (var i = 0; i < entries.length; i++) {
        if (entries[i]._id !== entry._id) {
          rest.push(entries[i]);
        }
      }
      setEntries(rest);
    }
    try {
      await api.del("/api/tracking/" + entry._id);
    } catch (err) {
      // 404 = it was already gone
      if (err.status !== 404) {
        setEntries(before);
        explain(err);
        return false;
      }
    }
    if (entry.opportunityId) {
      cache.changeCard(entry.opportunityId, { myTracking: null });
    }
    loadReminders();
    return true;
  }

  function touch() {
    setEntries(null);
    loadReminders();
  }

  function refresh() {
    if (entries) {
      load();
    }
    loadReminders();
  }

  // ---------- the bell ----------

  async function loadReminders() {
    try {
      var data = await api.get("/api/tracking/reminders");
      setReminders(data);
    } catch (err) {
      // The bell just stays as it was. The next check comes in a few minutes.
    }
  }

  // Check now, every few minutes, and when you come back to this tab
  useEffect(function () {
    function onVisible() {
      if (document.visibilityState === "visible") {
        loadReminders();
      }
    }
    loadReminders();
    var id = setInterval(loadReminders, CHECK_EVERY_MS);
    document.addEventListener("visibilitychange", onVisible);
    return function () {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  // And exactly when your next reminder is due
  useEffect(
    function () {
      if (!reminders || reminders.upcoming.length === 0) {
        return undefined;
      }
      var wait = new Date(reminders.upcoming[0].reminderAt).getTime() - Date.now();
      if (wait > ONE_DAY_MS) {
        return undefined;
      }
      var timer = setTimeout(loadReminders, Math.max(0, wait) + 1500);
      return function () {
        clearTimeout(timer);
      };
    },
    [reminders]
  );

  var value = {
    entries: entries,
    error: error,
    load: load,
    change: change,
    remove: remove,
    touch: touch,
    refresh: refresh,
    reminders: reminders,
  };
  return <TrackerContext.Provider value={value}>{props.children}</TrackerContext.Provider>;
}

export function useTracker() {
  return useContext(TrackerContext);
}
