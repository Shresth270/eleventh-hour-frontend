import { flushSync } from "react-dom";

// The "card grows into a page" effect.
//
// Browsers can take a picture of the page before and after a change, and slide one into the other
// (this is called the View Transitions API). Things that have the same name in both pictures move together.
// So we give the same three names to a card and to the top of its page: the box, the letter and the company.
// They are marked in the HTML with data-morph="box", "letter" and "company".
//
// Browsers that can't do this, and people who asked for less motion, simply get the new page straight away.

var MOVING = "card-moving"; // a class on <html> while it runs, used in index.css

function canMorph() {
  if (!document.startViewTransition || !window.matchMedia) {
    return false;
  }
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// Turns the names on or off for everything inside one element
function setNames(element, on) {
  if (!element) {
    return;
  }
  var parts = element.querySelectorAll("[data-morph]");
  for (var i = 0; i < parts.length; i++) {
    if (on) {
      parts[i].style.viewTransitionName = "card-" + parts[i].getAttribute("data-morph");
    } else {
      parts[i].style.viewTransitionName = "";
    }
  }
}

// from        the element that moves (the card, or the top of the page)
// changePage  an async function that shows the new page
// findTarget  returns the element on the new page where it should land
async function morph(from, changePage, findTarget) {
  if (!from || !canMorph()) {
    await changePage();
    return;
  }

  var target = null;
  setNames(from, true);
  document.documentElement.classList.add(MOVING);

  var transition = document.startViewTransition(async function () {
    await changePage();
    setNames(from, false);
    target = findTarget();
    setNames(target, true);
  });

  try {
    await transition.ready;
  } catch (err) {
    // The browser skipped the animation (for example because the window changed size). The page still changes.
  }
  try {
    await transition.finished;
  } catch (err) {
    // nothing to do
  }
  setNames(target, false);
  document.documentElement.classList.remove(MOVING);
}

// Feed -> card page
export function openCard(cardElement, navigate, address) {
  return morph(
    cardElement,
    async function () {
      // flushSync = draw the new page right now, so the browser can take its second picture
      flushSync(function () {
        navigate(address, { state: { fromFeed: true } });
      });
    },
    function () {
      return document.getElementById("drive-top");
    }
  );
}

// Card page -> back to the feed, into the same card
export function closeCard(topElement, navigate, id) {
  return morph(
    topElement,
    function () {
      // The browser goes back a moment later, and tells us with "popstate"
      return new Promise(function (resolve) {
        window.addEventListener(
          "popstate",
          function () {
            setTimeout(resolve, 0);
          },
          { once: true }
        );
        setTimeout(resolve, 600); // never wait longer than this
        navigate(-1);
      });
    },
    function () {
      return document.getElementById("card-" + id);
    }
  );
}
