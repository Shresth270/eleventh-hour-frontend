// The helper that opens Eleventh Hour without internet (a "service worker").
// The browser runs this file next to the site, and every request of the site passes through it.
//
// It has one box per version of the site. In the box are the page and all its files (scripts, colours, fonts).
//   With internet:     the page always comes from the internet, so you never get stuck on an old version.
//   Without internet:  the page comes out of the box.
// It never touches requests to the backend. Your last cards are kept by src/lib/savedAnswers.js.
//
// The two texts in capital letters are filled in when the site is built (see vite.config.js).

var VERSION = "BUILD_VERSION";
var FILES = "BUILD_FILES";

var BOX = "eleventh-hour-" + VERSION;

// ---------- a new version arrives: fill its box ----------

async function fillBox() {
  var box = await caches.open(BOX);
  await box.addAll(FILES);
}

self.addEventListener("install", function (event) {
  event.waitUntil(fillBox());
});

// ---------- the new version takes over: throw the old boxes away ----------
// The browser waits with this until no tab uses the old version any more.

async function removeOldBoxes() {
  var names = await caches.keys();
  for (var i = 0; i < names.length; i++) {
    if (names[i].indexOf("eleventh-hour-") === 0 && names[i] !== BOX) {
      await caches.delete(names[i]);
    }
  }
  await self.clients.claim();
}

self.addEventListener("activate", function (event) {
  event.waitUntil(removeOldBoxes());
});

// ---------- every request ----------

async function openPage(request) {
  try {
    return await fetch(request);
  } catch (err) {
    // No internet: every address of the site is the same page, "/"
    var box = await caches.open(BOX);
    var page = await box.match("/", { ignoreVary: true });
    if (page) {
      return page;
    }
    throw err;
  }
}

async function getFile(request) {
  var box = await caches.open(BOX);
  var file = await box.match(request, { ignoreVary: true });
  if (file) {
    return file;
  }
  return fetch(request);
}

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) {
    return;
  }
  if (request.mode === "navigate") {
    event.respondWith(openPage(request));
  } else {
    event.respondWith(getFile(request));
  }
});
