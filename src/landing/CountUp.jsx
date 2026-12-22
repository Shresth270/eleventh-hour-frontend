import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";

// A number that counts up from 0 the first time it scrolls into view.
export default function CountUp(props) {
  var ref = useRef(null);
  var inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  var reduce = useReducedMotion();

  var shownState = useState(0);
  var shown = shownState[0];
  var setShown = shownState[1];

  useEffect(
    function () {
      if (!inView) {
        return undefined;
      }
      if (reduce) {
        setShown(props.value);
        return undefined;
      }
      var controls = animate(0, props.value, {
        duration: 1.4,
        ease: "easeOut",
        onUpdate: function (latest) {
          setShown(Math.round(latest));
        },
      });
      return function () {
        controls.stop();
      };
    },
    [inView, reduce, props.value]
  );

  return (
    <span ref={ref} className="tabular-nums">
      {shown}
    </span>
  );
}
