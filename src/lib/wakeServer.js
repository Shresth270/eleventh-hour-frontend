import { API_URL } from "@/config.js";

// The free server falls asleep when nobody uses it for 15 minutes, and needs up to a minute to wake up.
// So we knock on its door as soon as the site opens. By the time someone logs in, it is awake.
export async function wakeServer() {
  try {
    await fetch(API_URL + "/api/health");
  } catch (err) {
    // still asleep, or no internet: the next real request will say so
  }
}
