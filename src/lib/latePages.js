import { createElement, lazy, useState } from "react";

// Pages that are loaded only when someone needs them. So the front page stays small and opens fast.
//
// Every page here has two parts:
//   page.Component   used like any other component: <trackerPage.Component />
//   page.load()      fetches the file of the page
// loadEarly([trackerPage, profilePage]) fetches pages a bit before they are needed, while nothing else is
// going on. Then a click on the link feels instant. loadNow([...]) does the same straight away.

function makeLatePage(getFile) {
  var Ready = null; // the page itself, as soon as its file is here

  async function load() {
    var file = await getFile();
    Ready = file.default;
    return file;
  }

  // React's own way: it waits for the file, and the nearest <Suspense> shows a loading shape
  var Waiting = lazy(load);

  function Component(props) {
    // Is the file here already? Then we don't have to wait at all.
    // useState keeps the choice, so a page is never swapped while someone uses it.
    var chosenState = useState(function () {
      return Ready || Waiting;
    });
    return createElement(chosenState[0], props);
  }

  return { Component: Component, load: load };
}

export var loginPage = makeLatePage(function () {
  return import("@/pages/Login.jsx");
});
export var signupPage = makeLatePage(function () {
  return import("@/pages/Signup.jsx");
});
export var forgotPasswordPage = makeLatePage(function () {
  return import("@/pages/ForgotPassword.jsx");
});
export var googleReturnPage = makeLatePage(function () {
  return import("@/pages/GoogleReturn.jsx");
});
export var privacyPage = makeLatePage(function () {
  return import("@/pages/Privacy.jsx");
});
export var appPages = makeLatePage(function () {
  return import("@/pages/app/AppPages.jsx");
});
export var trackerPage = makeLatePage(function () {
  return import("@/pages/app/Tracker.jsx");
});
export var profilePage = makeLatePage(function () {
  return import("@/pages/app/Profile.jsx");
});
export var adminPages = makeLatePage(function () {
  return import("@/pages/app/admin/AdminPages.jsx");
});
export var chatPanel = makeLatePage(function () {
  return import("@/components/chat/ChatPanel.jsx");
});

export async function loadNow(pages) {
  for (var i = 0; i < pages.length; i++) {
    try {
      await pages[i].load();
    } catch (err) {
      // No internet right now. It is loaded when someone opens the page.
    }
  }
}

// "await loadEarly(...)" goes on when all of them are here
export function loadEarly(pages) {
  return new Promise(function (resolve) {
    async function start() {
      await loadNow(pages);
      resolve();
    }
    if (window.requestIdleCallback) {
      window.requestIdleCallback(start, { timeout: 4000 });
    } else {
      setTimeout(start, 1500); // Safari
    }
  });
}

// After a new version went online, an old tab may ask for a file that is not there any more.
// Loading the page once more gets the new version. (Only once a minute, so it can never go round in circles.)
var RELOADED_KEY = "pt_reloaded_at";

export function reloadWhenOutdated() {
  window.addEventListener("vite:preloadError", function () {
    try {
      var last = Number(sessionStorage.getItem(RELOADED_KEY));
      if (navigator.onLine && Date.now() - last > 60 * 1000) {
        sessionStorage.setItem(RELOADED_KEY, String(Date.now()));
        window.location.reload();
      }
    } catch (err) {
      // Storage is blocked, so we could not stop a second reload. The page shows its error message instead.
    }
  });
}
