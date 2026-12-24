import { useEffect, useState } from "react";
import { INSTALL_EVENT, canInstall } from "@/lib/phoneApp.js";

// true while the browser lets us install the site as an app
export default function useInstall() {
  var readyState = useState(canInstall);
  var ready = readyState[0];
  var setReady = readyState[1];

  useEffect(function () {
    function onChange() {
      setReady(canInstall());
    }
    onChange();
    window.addEventListener(INSTALL_EVENT, onChange);
    return function () {
      window.removeEventListener(INSTALL_EVENT, onChange);
    };
  }, []);

  return ready;
}
