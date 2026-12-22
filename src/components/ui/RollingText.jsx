import { AnimatePresence, motion, useReducedMotion } from "motion/react";

// Text where each character that changes rolls in from above, like a departure board.
// Used for countdown numbers. Screen readers should get the text from somewhere else
// (this part is hidden from them so they don't hear every tick).
export default function RollingText(props) {
  var reduce = useReducedMotion();
  var text = props.text;

  if (reduce) {
    return (
      <span aria-hidden="true" className="tabular-nums">
        {text}
      </span>
    );
  }

  var pieces = [];
  for (var i = 0; i < text.length; i++) {
    var character = text.charAt(i);
    pieces.push(
      <span key={i} className="relative inline-block overflow-hidden leading-[1.15]">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={character}
            className="inline-block"
            initial={{ y: "-100%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {character === " " ? " " : character}
          </motion.span>
        </AnimatePresence>
      </span>
    );
  }

  return (
    <span aria-hidden="true" className="inline-flex tabular-nums">
      {pieces}
    </span>
  );
}
