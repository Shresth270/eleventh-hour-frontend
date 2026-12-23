import { useEffect } from "react";
import { APP_NAME } from "@/config.js";

// Sets the text on the browser tab.
//   usePageTitle("Log in")   ->  "Log in | Eleventh Hour"
//   usePageTitle("")         ->  "Eleventh Hour"
export default function usePageTitle(title) {
  useEffect(
    function () {
      if (title) {
        document.title = title + " | " + APP_NAME;
      } else {
        document.title = APP_NAME;
      }
    },
    [title]
  );
}
