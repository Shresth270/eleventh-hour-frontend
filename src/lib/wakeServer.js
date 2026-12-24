import { API_URL } from "@/config.js";

// The free server falls asleep when nobody uses it for 15 minutes, and needs up to a minute to wake up.
// So we knock on its door as soon as the site opens. By the time someone logs in, it is awake.

var STAYS_AWAKE_MS = 10 * 60 * 1000;
var MAX_WAIT_MS = 90 * 1000;
var lastAnswerAt = 0;

// lib/api.js calls this with every answer
export function serverAnswered() {
  lastAnswerAt = Date.now();
}

// Did it answer in the last 10 minutes? Then it is not asleep.
export function isAwake() {
  return Date.now() - lastAnswerAt < STAYS_AWAKE_MS;
}

// Gives back true when the server answered
export async function wakeServer() {
  var stopper = new AbortController();
  var timer = setTimeout(function () {
    stopper.abort();
  }, MAX_WAIT_MS);

  var answered = false;
  try {
    await fetch(API_URL + "/api/health", { signal: stopper.signal });
    serverAnswered();
    answered = true;
  } catch (err) {
    // still asleep, or no internet: the next real request will say so
  }
  clearTimeout(timer);
  return answered;
}
