import { motion } from "motion/react";

// The clock on the pass. It is the clock from the logo, and it shows how much time an emailed code has left.
// The short hand goes from 11 to 12 and closes the amber slice, while the long hand goes round once.
//   passed     0 = the code was just sent (11 o'clock, like the logo), 1 = its time is over (12 o'clock)
//   done       true = the slice turns green
//   className  the size, for example "size-20"

// The same numbers as the logo (512 x 512, centre at 256, 256)
var ZOOM = 1.25;
var SHIFT = 256 * (1 - ZOOM);
var AROUND_CENTRE = { transformBox: "view-box" };

// The amber slice between the short hand and 12.
// angle: how many degrees the short hand has moved from 11 (0 to 30)
function slicePath(angle) {
  var radians = ((angle - 30) * Math.PI) / 180;
  var x = 256 + 171 * Math.sin(radians);
  var y = 256 - 171 * Math.cos(radians);
  // 238 is the left edge of the long hand: the slice can't get narrower than nothing
  if (x > 238) {
    x = 238;
    y = 86;
  }
  return "M238 256V86A171 171 0 0 0 " + x.toFixed(1) + " " + y.toFixed(1) + "L256 256Z";
}

export default function PassClock(props) {
  var angle = 30 * props.passed;

  // Glides from second to second. In the first moments of a new code it swings back quickly instead.
  var glide = { duration: 1, ease: "linear" };
  if (props.passed < 0.004) {
    glide = { duration: 0.7, ease: "easeInOut" };
  }

  var sliceColour = "#FFB547";
  if (props.done) {
    sliceColour = "#4ADE9C";
  }

  return (
    <svg viewBox="0 0 512 512" fill="none" aria-hidden="true" className={"shrink-0 " + (props.className || "")}>
      <g transform={"translate(" + SHIFT + " " + SHIFT + ") scale(" + ZOOM + ")"}>
        <circle cx="256" cy="256" r="155" fill="#FFFFFF" />
        <motion.path
          initial={false}
          animate={{ d: slicePath(angle), fill: sliceColour }}
          transition={glide}
        />
        <motion.g initial={false} animate={{ rotate: angle }} transition={glide} style={AROUND_CENTRE} strokeLinecap="round">
          <path d="M256 256L214.5 184.1" stroke="#FFFFFF" strokeWidth="36" />
          <path d="M256 256L214.5 184.1" stroke="#16225E" strokeWidth="26" />
        </motion.g>
        <motion.g initial={false} animate={{ rotate: 360 * props.passed }} transition={glide} style={AROUND_CENTRE}>
          <path d="M256 256V104" stroke="#FFFFFF" strokeWidth="36" />
          <path d="M256 256V66" stroke="#16225E" strokeWidth="26" strokeLinecap="round" />
        </motion.g>
        <circle cx="256" cy="256" r="28" fill="#FFFFFF" />
        <circle cx="256" cy="256" r="23" fill="#16225E" />
      </g>
    </svg>
  );
}
