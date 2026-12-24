import { useEffect, useState } from "react";

// True on screens that are at least 1024 pixels wide (the same point as "lg:" in the class names).
// Use it only when wide and narrow screens need different components. For looks, use lg: classes.

var QUERY = "(min-width: 64rem)";

export default function useWide() {
  var wideState = useState(function () {
    return window.matchMedia(QUERY).matches;
  });
  var wide = wideState[0];
  var setWide = wideState[1];

  useEffect(function () {
    var query = window.matchMedia(QUERY);
    function onChange() {
      setWide(query.matches);
    }
    query.addEventListener("change", onChange);
    return function () {
      query.removeEventListener("change", onChange);
    };
  }, []);

  return wide;
}
