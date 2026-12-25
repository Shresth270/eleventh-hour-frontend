// Settings used in many places. Change them here once.

export var APP_NAME = "Eleventh Hour";

// Students write here with questions, or when they want their account deleted (shown on the privacy page).
export var CONTACT_EMAIL = "eleventhhour.app11@gmail.com";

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

// The site says "the mails of the last 7 days" on the feed and on the main page. This is that number.
// It is only words: what the backend really looks through is INGEST_SINCE_DAYS on Render, so change both together.
export var MAIL_DAYS = 7;

// The AI features need a key on the backend (GROQ_API_KEY is free). If you launch without one, set this to false:
// it hides the "You can just ask" row and the "AI helps us look" sentence on the landing page.
export var SHOW_AI_ON_LANDING = true;

// Animated grid behind the logged-in pages. The landing page always has it.
// Set to false if it feels distracting or slow on your phone.
export var LIVE_BACKGROUND_IN_APP = true;
