import { useRef } from "react";
import { motion, useReducedMotion, useSpring } from "motion/react";

// A card that reacts to the mouse: it tilts slightly toward the cursor, lifts a little,
// and a soft light follows the cursor across the card and along its edge.
// On phones (no mouse) and with reduced motion it stays still.
//   still      true = no tilt or lift (light still follows the cursor)
//   tilt       maximum tilt in degrees (default 4)
//   bare       true = no panel colour and border (the card brings its own look)
//   morph      a name for the "card grows into a page" effect (see lib/cardMorph.js)
//   className  extra classes (padding and so on)

var SPRING = { stiffness: 220, damping: 22, mass: 0.6 };

export default function InteractiveCard(props) {
  var cardRef = useRef(null);
  var reduce = useReducedMotion();
  var still = props.still === true || reduce;
  var maxTilt = props.tilt === undefined ? 4 : props.tilt;

  var rotateX = useSpring(0, SPRING);
  var rotateY = useSpring(0, SPRING);

  function handleMove(event) {
    if (event.pointerType !== "mouse" || !cardRef.current) {
      return;
    }
    var rect = cardRef.current.getBoundingClientRect();
    var px = (event.clientX - rect.left) / rect.width;
    var py = (event.clientY - rect.top) / rect.height;

    // Position of the light, read by .spot-fill and .spot-border in index.css
    cardRef.current.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
    cardRef.current.style.setProperty("--my", (py * 100).toFixed(1) + "%");

    if (!still) {
      rotateX.set((0.5 - py) * 2 * maxTilt);
      rotateY.set((px - 0.5) * 2 * maxTilt);
    }
  }

  function handleLeave() {
    rotateX.set(0);
    rotateY.set(0);
  }

  var look = "rounded-2xl border border-line bg-panel shadow-card ";
  if (props.bare) {
    look = "";
  }

  return (
    <motion.div
      ref={cardRef}
      data-morph={props.morph}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      whileHover={still ? undefined : { y: -3 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
      style={{ rotateX: rotateX, rotateY: rotateY, transformPerspective: 1000 }}
      className={"spot-card relative " + look + (props.className || "")}
    >
      <span className="spot-fill" aria-hidden="true" />
      <span className="spot-border" aria-hidden="true" />
      <div className="relative h-full">{props.children}</div>
    </motion.div>
  );
}
