// Settings used in many places. Change them here once.

export var APP_NAME = "Eleventh Hour";

// Backend address. On your laptop it comes from .env, on Vercel from .env.production (VITE_API_URL).
export var API_URL = import.meta.env.VITE_API_URL || "http://localhost:5050";

// Only works on the dev server. Lets you open the app shell without logging in.
export var SKIP_AUTH = import.meta.env.DEV && import.meta.env.VITE_SKIP_AUTH === "true";

// Numbers shown on the landing page. Update them by hand now and then.
// (Later they can come from a small public stats endpoint on the backend.)
export var LANDING_STATS = {
  mailsRead: 300,
  drivesTracked: 80,
};

// The AI features need ANTHROPIC_API_KEY on the backend. If you launch without the key, set this to false:
// it hides the "Ask instead of scrolling" row and the "AI fills the gap" sentence on the landing page.
export var SHOW_AI_ON_LANDING = true;

// Animated grid behind the logged-in pages. The landing page always has it.
// Set to false if it feels distracting or slow on your phone.
export var LIVE_BACKGROUND_IN_APP = true;
