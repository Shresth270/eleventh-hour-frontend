import { useEffect } from "react";
import { APP_NAME } from "@/config.js";

// Sets the text on the browser tab, and tells screen readers that this is a new page.
//   usePageTitle("Log in")   ->  "Log in | Eleventh Hour"
//   usePageTitle("")         ->  "Eleventh Hour"

var isFirstPage = true; // the browser itself reads out the first one

export default function usePageTitle(title) {
  useEffect(
    function () {
      if (title) {
        document.title = title + " | " + APP_NAME;
      } else {
        document.title = APP_NAME;
      }

      var spoken = document.getElementById("page-name");
      if (spoken && !isFirstPage) {
        spoken.textContent = title || APP_NAME;
      }
      isFirstPage = false;
    },
    [title]
  );
}
