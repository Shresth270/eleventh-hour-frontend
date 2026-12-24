import { useEffect, useRef, useState } from "react";
import { CloudOff } from "lucide-react";
import { useAuth } from "@/context/AuthContext.jsx";
import { useFeedCache } from "@/context/FeedCacheContext.jsx";
import { useTracker } from "@/context/TrackerContext.jsx";
import MiniClock from "@/components/ui/MiniClock.jsx";
import { isSendingChanges } from "@/lib/api.js";
import { showAgo, showTime } from "@/lib/dates.js";
import { NOTE_EVENT, clearNote, readNote } from "@/lib/savedAnswers.js";
import { wakeServer } from "@/lib/wakeServer.js";

// A line at the top of the page when you have no internet, or when the server doesn't answer
// and you see what we saved on this device (see lib/savedAnswers.js).
// Meanwhile it keeps knocking at the server. As soon as the server answers, everything is loaded again.

var KNOCK_EVERY_MS = 5000;

function wait(ms) {
  return new Promise(function (resolve) {
    setTimeout(resolve, ms);
  });
}

export default function SavedNote() {
  var auth = useAuth();
  var cache = useFeedCache();
  var tracker = useTracker();

  // { at } while saved answers are on the screen, otherwise null
  var noteState = useState(readNote);
  var note = noteState[0];
  var setNote = noteState[1];

  var onlineState = useState(navigator.onLine);
  var online = onlineState[0];
  var setOnline = onlineState[1];

  useEffect(function () {
    function onChange() {
      setNote(readNote());
      setOnline(navigator.onLine);
    }
    onChange();
    window.addEventListener(NOTE_EVENT, onChange);
    window.addEventListener("online", onChange);
    window.addEventListener("offline", onChange);
    return function () {
      window.removeEventListener(NOTE_EVENT, onChange);
      window.removeEventListener("online", onChange);
      window.removeEventListener("offline", onChange);
    };
  }, []);

  // Always the newest version of this function, for the loop below
  var loadAgainRef = useRef(null);
  loadAgainRef.current = function () {
    cache.clear();
    tracker.refresh();
    auth.refresh();
  };

  var waiting = note !== null;
  useEffect(
    function () {
      if (!waiting) {
        return undefined;
      }
      var stopped = false;

      async function keepKnocking() {
        var answered = await wakeServer();
        while (!answered && !stopped) {
          await wait(KNOCK_EVERY_MS);
          answered = await wakeServer();
        }
        // Something you changed is still on its way? Let it arrive first, or it would look like it was lost.
        while (isSendingChanges() && !stopped) {
          await wait(300);
        }
        if (!stopped) {
          clearNote();
          loadAgainRef.current();
        }
      }

      keepKnocking();
      return function () {
        stopped = true;
      };
    },
    [waiting]
  );

  var text = "";
  if (note) {
    var when = showAgo(note.at, Date.now()) + " at " + showTime(note.at);
    text = "The server is waking up. Until then, this is how it looked " + when + ".";
    if (!online) {
      text = "You have no internet right now. This is how it looked " + when + ".";
    }
  } else if (!online) {
    text = "You have no internet right now. You can look around, but you can't change anything.";
  }

  // The box for the message is always there, so screen readers notice when a message appears in it
  var message = null;
  if (text !== "") {
    var icon = <CloudOff size={17} className="shrink-0 text-muted" aria-hidden="true" />;
    if (online) {
      icon = <MiniClock size={17} />;
    }
    message = (
      <p className="mb-6 flex items-center gap-3 rounded-2xl border border-line bg-panel px-4 py-3 text-sm leading-snug">
        {icon}
        {text}
      </p>
    );
  }
  return <div role="status">{message}</div>;
}
