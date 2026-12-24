import { api } from "@/lib/api.js";

// The two calls that put a card into your tracker and take it out again.

// Gives back the new entry: { _id, status, notes, reminderAt }
export async function saveTracking(cardId, status) {
  try {
    var data = await api.post("/api/tracking", { opportunityId: cardId, status: status });
    return { _id: data.item._id, status: data.item.status, notes: "", reminderAt: null };
  } catch (err) {
    // It was already in the tracker (for example saved on your phone): that is fine too
    if (err.status === 409 && err.data && err.data.trackingId) {
      return { _id: err.data.trackingId, status: "saved", notes: "", reminderAt: null };
    }
    throw err;
  }
}

export async function removeTracking(trackingId) {
  try {
    await api.del("/api/tracking/" + trackingId);
  } catch (err) {
    // 404 = it was already gone
    if (err.status !== 404) {
      throw err;
    }
  }
}
