import { useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

// Starts every new page at the top.
// Going back ("POP") is left alone, because then you want to be where you were.
export default function ScrollToTop() {
  var location = useLocation();
  var navigationType = useNavigationType();

  useLayoutEffect(
    function () {
      if (navigationType !== "POP") {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    },
    [location.pathname]
  );

  return null;
}
