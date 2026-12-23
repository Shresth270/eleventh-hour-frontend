import { useEffect, useState } from "react";

// Tells you when something is taking long, so the page can explain why.
//   var slow = useSlow(busy);          true once "busy" has been true for 4 seconds
//   var slow = useSlow(busy, 8000);    the same, after 8 seconds
export default function useSlow(busy, afterMs) {
  var slowState = useState(false);
  var slow = slowState[0];
  var setSlow = slowState[1];

  useEffect(
    function () {
      if (!busy) {
        setSlow(false);
        return undefined;
      }
      var timer = setTimeout(function () {
        setSlow(true);
      }, afterMs || 4000);
      return function () {
        clearTimeout(timer);
      };
    },
    [busy, afterMs]
  );

  return Boolean(busy) && slow;
}
