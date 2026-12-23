import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Plus, X } from "lucide-react";

// The "Track" button on a card. Turns blue with a check and a small burst when tracked.
//   tracked   true or false
//   onClick   called when pressed (the parent decides what tracking means)
//   ask       true = the first press on "Tracked" asks "Remove?", and only a second press removes it.
//             This stops you from losing your notes by accident.
//   words     what it says when tracked (default "Tracked")
//   big       true = as tall as a large button (used on a card's own page)
//   name      the company, so screen readers know which card this button belongs to

var BURST_DOTS = 8;
var ASK_FOR_MS = 3000;

export default function TrackButton(props) {
  var reduce = useReducedMotion();
  var tracked = props.tracked;

  var burstState = useState(0);
  var burst = burstState[0];
  var setBurst = burstState[1];

  var askingState = useState(false);
  var asking = askingState[0] && tracked;
  var setAsking = askingState[1];

  // "Remove?" goes back to "Tracked" by itself
  useEffect(
    function () {
      if (!asking) {
        return undefined;
      }
      var timer = setTimeout(function () {
        setAsking(false);
      }, ASK_FOR_MS);
      return function () {
        clearTimeout(timer);
      };
    },
    [asking]
  );

  function handleClick() {
    if (!tracked) {
      setBurst(burst + 1);
    } else if (props.ask && !asking) {
      setAsking(true);
      return;
    }
    setAsking(false);
    props.onClick();
  }

  var dots = [];
  if (tracked && burst > 0 && !reduce) {
    for (var i = 0; i < BURST_DOTS; i++) {
      var angle = (i / BURST_DOTS) * Math.PI * 2;
      dots.push(
        <motion.span
          key={burst + "-" + i}
          aria-hidden="true"
          className={"absolute top-1/2 left-1/2 -mt-[3px] -ml-[3px] size-1.5 rounded-full " + (i % 2 === 0 ? "bg-signal" : "bg-amber")}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{ x: Math.cos(angle) * 30, y: Math.sin(angle) * 22, opacity: 0, scale: 0.3 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        />
      );
    }
  }

  var look = "track";
  var text = "Track";
  var Icon = Plus;
  var colours = "border-line text-text hover:border-signal-text/60 hover:bg-panel-hi";
  var label = "Track";
  if (asking) {
    look = "ask";
    text = "Remove?";
    Icon = X;
    label = "Press again to remove";
  } else if (tracked) {
    look = "tracked";
    text = props.words || "Tracked";
    Icon = Check;
    colours = "border-signal bg-signal text-white";
    label = text;
  }
  if (props.name) {
    label = label + ", " + props.name;
  }

  var size = "h-8 min-w-[6.25rem] rounded-lg px-3 text-xs";
  var iconSize = 14;
  if (props.big) {
    size = "h-12 min-w-30 rounded-xl px-4 text-base sm:min-w-32";
    iconSize = 18;
  }

  return (
    <motion.button
      type="button"
      aria-pressed={tracked}
      aria-label={label}
      onClick={handleClick}
      whileTap={{ scale: 0.92 }}
      className={
        "relative inline-flex shrink-0 cursor-pointer items-center justify-center border font-medium whitespace-nowrap transition-colors duration-200 " +
        size +
        " " +
        colours
      }
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={look}
          className="inline-flex items-center gap-1.5"
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -10, opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          <Icon size={iconSize} aria-hidden="true" />
          {text}
        </motion.span>
      </AnimatePresence>
      {dots}
    </motion.button>
  );
}
