import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Plus } from "lucide-react";

// The "Track" button on a card. Turns blue with a check and a small burst when tracked.
//   tracked   true or false
//   onClick   called when pressed (the parent decides what tracking means)

var BURST_DOTS = 8;

export default function TrackButton(props) {
  var reduce = useReducedMotion();
  var tracked = props.tracked;

  var burstState = useState(0);
  var burst = burstState[0];
  var setBurst = burstState[1];

  function handleClick() {
    if (!tracked) {
      setBurst(burst + 1);
    }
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

  return (
    <motion.button
      type="button"
      aria-pressed={tracked}
      onClick={handleClick}
      whileTap={{ scale: 0.92 }}
      className={
        "relative inline-flex h-8 min-w-[6.25rem] cursor-pointer items-center justify-center rounded-lg border px-3 text-xs font-medium transition-colors duration-200 " +
        (tracked
          ? "border-signal bg-signal text-white"
          : "border-line text-text hover:border-signal-text/60 hover:bg-panel-hi")
      }
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={tracked ? "on" : "off"}
          className="inline-flex items-center gap-1.5"
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -10, opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          {tracked ? <Check size={14} aria-hidden="true" /> : <Plus size={14} aria-hidden="true" />}
          {tracked ? "Tracked" : "Track"}
        </motion.span>
      </AnimatePresence>
      {dots}
    </motion.button>
  );
}
