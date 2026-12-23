import { useEffect, useState } from "react";

// The time right now (in milliseconds), refreshed while "on" is true.
//   var now = useNow(true);           every second
//   var now = useNow(true, 30000);    every 30 seconds
export default function useNow(on, everyMs) {
  var nowState = useState(Date.now());
  var now = nowState[0];
  var setNow = nowState[1];

  useEffect(
    function () {
      if (!on) {
        return undefined;
      }
      setNow(Date.now());
      var id = setInterval(function () {
        setNow(Date.now());
      }, everyMs || 1000);
      return function () {
        clearInterval(id);
      };
    },
    [on, everyMs]
  );

  return now;
}
