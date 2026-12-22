import { useId } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { APP_NAME } from "@/config.js";

// The Eleventh Hour logo: a clock at 11:00. The amber slice between 11 and 12 is the last hour left.
//
// <Logo />       the clock and the name, as a link
//   to              where it links (default "/")
//   hideName        true = clock only (the name stays for screen readers)
//   nameOnWideOnly  true = the name hides on narrow phones
//   calm            true = no idle pulse (used inside the app, so it never distracts)
//
// <LogoMark />   the clock on its own
//   size            in pixels (default 32)
//   calm            same as above
//   spin            true = the long hand keeps turning (for loading screens)
//
// How it moves:
//   appears   the long hand sweeps one full turn, then the amber slice pops in
//   idle      the slice lifts and brightens for a moment every few seconds (.last-hour in index.css)
//   hover     an hour passes: the long hand goes round once, the short hand moves from 11 to 12
//             and closes the slice. It rewinds when the mouse leaves.
// Nothing moves for people who turned on "reduce motion" on their device.

// ---------- the drawing (512 x 512, clock centre at 256, 256) ----------

// The slice, open (11 to 12) and closed (nothing left). Only the last point is different,
// so Motion can slide from one shape to the other.
var SLICE_OPEN = "M238 256V86A171 171 0 0 0 170.5 107.9L256 256Z";
var SLICE_CLOSED = "M238 256V86A171 171 0 0 0 238 86L256 256Z";

// ---------- the three positions of each moving part ----------

var LONG_HAND = {
  start: { rotate: -360 },
  rest: { rotate: 0, transition: { duration: 1, ease: [0.22, 1, 0.36, 1] } },
  hover: { rotate: 360, transition: { duration: 0.8, ease: "easeInOut" } },
};

var SHORT_HAND = {
  start: { rotate: -30 },
  rest: { rotate: 0, transition: { duration: 0.7, ease: "easeOut" } },
  hover: { rotate: 30, transition: { duration: 0.8, ease: "easeInOut" } },
};

var SLICE = {
  start: { scale: 0, d: SLICE_OPEN },
  rest: {
    scale: 1,
    d: SLICE_OPEN,
    transition: {
      scale: { type: "spring", stiffness: 320, damping: 15, delay: 0.55 },
      d: { duration: 0.7, ease: "easeOut" },
    },
  },
  hover: { scale: 1, d: SLICE_CLOSED, transition: { duration: 0.8, ease: "easeInOut" } },
};

// Makes a part turn and grow around the centre of the whole drawing, not its own centre
var AROUND_CENTRE = { transformBox: "view-box" };

function Clock(props) {
  var size = props.size || 32;

  // Each clock on the page needs its own gradient id, or the browser mixes them up.
  // useId gives a unique value; the replace keeps only letters and numbers.
  var gradientId = "logo-" + useId().replace(/[^a-zA-Z0-9]/g, "");

  // Small logos show the same clock a little larger inside the tile, so the hands stay readable
  var zoom = 1;
  if (size < 48) {
    zoom = 1.15;
  }
  var shift = 256 * (1 - zoom);

  var sliceClass = "last-hour";
  if (props.calm) {
    sliceClass = "";
  }
  var handClass = "";
  if (props.spin) {
    handClass = "clock-spin";
  }

  return (
    <svg width={size} height={size} viewBox="0 0 512 512" fill="none" aria-hidden="true" className="shrink-0">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6868FD" />
          <stop offset="1" stopColor="#0D3AFA" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="114" fill={"url(#" + gradientId + ")"} />

      <g transform={"translate(" + shift + " " + shift + ") scale(" + zoom + ")"}>
        <circle cx="256" cy="256" r="155" fill="#FFFFFF" />

        <g className={sliceClass} fill="#FFB547">
          <motion.path variants={SLICE} style={AROUND_CENTRE} />
        </g>

        {/* Each hand is drawn twice: a wider white line first, which leaves a thin gap around it */}
        <motion.g variants={SHORT_HAND} style={AROUND_CENTRE} strokeLinecap="round">
          <path d="M256 256L214.5 184.1" stroke="#FFFFFF" strokeWidth="36" />
          <path d="M256 256L214.5 184.1" stroke="#16225E" strokeWidth="26" />
        </motion.g>

        <g className={handClass}>
          <motion.g variants={LONG_HAND} style={AROUND_CENTRE}>
            <path d="M256 256V104" stroke="#FFFFFF" strokeWidth="36" />
            <path d="M256 256V66" stroke="#16225E" strokeWidth="26" strokeLinecap="round" />
          </motion.g>
        </g>

        <circle cx="256" cy="256" r="28" fill="#FFFFFF" />
        <circle cx="256" cy="256" r="23" fill="#16225E" />
      </g>
    </svg>
  );
}

// Starts the clock when it comes on screen, and runs the hover animation.
// Whatever is inside (the clock, or the clock and the name) reacts to the mouse as one piece.
function ClockMotion(props) {
  var reduce = useReducedMotion();

  if (reduce) {
    return (
      <motion.span className={props.className} initial={false} animate="rest">
        {props.children}
      </motion.span>
    );
  }

  return (
    <motion.span
      className={props.className}
      initial="start"
      whileInView="rest"
      viewport={{ once: true }}
      whileHover="hover"
    >
      {props.children}
    </motion.span>
  );
}

export function LogoMark(props) {
  return (
    <ClockMotion className="inline-flex">
      <Clock size={props.size} calm={props.calm} spin={props.spin} />
    </ClockMotion>
  );
}

export default function Logo(props) {
  var name = null;
  if (!props.hideName) {
    var nameClass = "font-display text-lg leading-none font-bold tracking-tight";
    if (props.nameOnWideOnly) {
      nameClass = nameClass + " max-sm:hidden";
    }
    name = <span className={nameClass}>{APP_NAME}</span>;
  }

  return (
    <Link to={props.to || "/"} aria-label={APP_NAME} className="inline-flex whitespace-nowrap">
      <ClockMotion className="inline-flex items-center gap-2.5">
        <Clock size={32} calm={props.calm} />
        {name}
      </ClockMotion>
    </Link>
  );
}
