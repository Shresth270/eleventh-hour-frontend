import { motion } from "motion/react";
import { Check } from "lucide-react";

// The ring that fills up like a clock while you complete your profile. Full = green.
//   part   0 to 1

var RADIUS = 52;

export default function ProfileRing(props) {
  var full = props.part >= 1;
  var percent = Math.round(props.part * 100);

  var colour = "stroke-signal-text";
  var middle = <span className="font-display text-2xl font-semibold tabular-nums">{percent}%</span>;
  if (full) {
    colour = "stroke-mint-text";
    middle = (
      <motion.span
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 380, damping: 18 }}
        className="text-mint-text"
      >
        <Check size={44} strokeWidth={2.5} aria-hidden="true" />
      </motion.span>
    );
  }

  // Twelve small marks, like on a clock
  var marks = [];
  for (var i = 0; i < 12; i++) {
    marks.push(
      <line key={i} x1="60" y1="21" x2="60" y2="24" transform={"rotate(" + i * 30 + " 60 60)"} className="stroke-line" strokeWidth="2" strokeLinecap="round" />
    );
  }

  return (
    <div className="relative grid size-32 shrink-0 place-items-center">
      <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className="absolute inset-0 -rotate-90">
        <circle cx="60" cy="60" r={RADIUS} className="stroke-line" strokeWidth="9" />
        <motion.circle
          cx="60"
          cy="60"
          r={RADIUS}
          className={"transition-[stroke] duration-300 " + colour}
          strokeWidth="9"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: Math.max(props.part, 0.001) }}
          transition={{ type: "spring", stiffness: 90, damping: 20 }}
        />
        {marks}
      </svg>
      <div className="relative">
        <span className="sr-only">Your profile is {percent} percent full. </span>
        {middle}
      </div>
    </div>
  );
}
