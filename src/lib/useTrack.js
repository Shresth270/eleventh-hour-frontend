import { useRef } from "react";
import { removeTracking, saveTracking } from "@/lib/tracking.js";
import { useToast } from "@/context/ToastContext.jsx";
import { useTracker } from "@/context/TrackerContext.jsx";

// Saving a card to your tracker, and taking it out again.
//   var toggleTrack = useTrack(changeCard);
//   toggleTrack(item);
// The button changes at once and the server is told right after. If the server says no,
// the button goes back to how it was and a message explains why.
//   changeCard(id, changes)   changes one card on the page

export default function useTrack(changeCard) {
  var showToast = useToast();
  var tracker = useTracker();
  var workingRef = useRef({}); // cards that are waiting for the server

  return async function toggleTrack(item) {
    var id = item._id;
    if (workingRef.current[id]) {
      return;
    }
    workingRef.current[id] = true;

    var before = item.myTracking;
    try {
      if (before) {
        changeCard(id, { myTracking: null });
        await removeTracking(before._id);
      } else {
        changeCard(id, { myTracking: { _id: "", status: "saved" } });
        var saved = await saveTracking(id, "saved");
        changeCard(id, { myTracking: saved });
      }
      tracker.touch(); // the board and the bell should know
    } catch (err) {
      changeCard(id, { myTracking: before });
      // After a 401 the login page explains what happened
      if (err.status !== 401) {
        showToast(err.message);
      }
    }
    workingRef.current[id] = false;
  };
}
