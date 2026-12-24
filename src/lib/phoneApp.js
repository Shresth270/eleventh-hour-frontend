// Everything about using the site like an app: opening it without internet, and putting it on the phone.

// ---------- opening without internet ----------
// public/sw.js saves the files of the site on the device. We start it only after someone logged in,
// so people who just look at the front page don't download anything extra.
// It runs only on the real site, not with "npm run dev".

export async function startOfflineHelper() {
  if (!import.meta.env.PROD || !navigator.serviceWorker) {
    return;
  }
  try {
    await navigator.serviceWorker.register("/sw.js");
  } catch (err) {
    // The browser doesn't allow it (some private windows). The site works, only not without internet.
  }
}

// ---------- installing ----------
// Chrome and Edge (also on Android) tell the page "you can be installed" with an event. We keep that event,
// and use it when someone presses our own button. The iPhone has no such thing: there you do it by hand.

export var INSTALL_EVENT = "app:install";

var question = null; // the event we kept

function tellPage() {
  window.dispatchEvent(new Event(INSTALL_EVENT));
}

// Called once when the site starts, because the browser sends the event very early
export function watchInstall() {
  window.addEventListener("beforeinstallprompt", function (event) {
    event.preventDefault(); // no banner by the browser, we have our own button
    question = event;
    tellPage();
  });
  window.addEventListener("appinstalled", function () {
    question = null;
    tellPage();
  });
}

export function canInstall() {
  return question !== null;
}

// Shows the browser's own question. Gives back true when the answer was yes.
export async function installApp() {
  if (!question) {
    return false;
  }
  var asked = question;
  question = null; // it can be used only once
  asked.prompt();
  var choice = await asked.userChoice;
  tellPage();
  return choice.outcome === "accepted";
}

// Is this the installed app already, and not a tab in the browser?
export function isInstalled() {
  if (navigator.standalone) {
    return true; // iPhone
  }
  return Boolean(window.matchMedia) && window.matchMedia("(display-mode: standalone)").matches;
}

export function isIphone() {
  if (/iPhone|iPad|iPod/.test(navigator.userAgent)) {
    return true;
  }
  // New iPads say that they are a Mac, but a Mac has no touch screen
  return navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
}
