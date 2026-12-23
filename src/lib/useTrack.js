import { useRef } from "react";
import { api } from "@/lib/api.js";
import { useToast } from "@/context/ToastContext.jsx";

// Saving a card to your tracker, and taking it out again.
//   var toggleTrack = useTrack(changeCard);
//   toggleTrack(item);
// The button changes at once and the server is told right after. If the server says no,
// the button goes back to how it was and a message explains why.
//   changeCard(id, changes)   changes one card on the page

async function save(id) {
  try {
    var data = await api.post("/api/tracking", { opportunityId: id });
    return { _id: data.item._id, status: data.item.status };
  } catch (err) {
    // It was already in the tracker (for example saved on your phone): that is fine too
    if (err.status === 409 && err.data && err.data.trackingId) {
      return { _id: err.data.trackingId, status: "saved" };
    }
    throw err;
  }
}

async function remove(trackingId) {
  try {
    await api.del("/api/tracking/" + trackingId);
  } catch (err) {
    // 404 = it was already gone
    if (err.status !== 404) {
      throw err;
    }
  }
}

export default function useTrack(changeCard) {
  var showToast = useToast();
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
        await remove(before._id);
      } else {
        changeCard(id, { myTracking: { _id: "", status: "saved" } });
        var saved = await save(id);
        changeCard(id, { myTracking: saved });
      }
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
