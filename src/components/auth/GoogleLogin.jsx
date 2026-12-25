import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api.js";
import { useAuth } from "@/context/AuthContext.jsx";
import { useTheme } from "@/context/ThemeContext.jsx";
import { forgetCode } from "@/lib/codes.js";
import { askClientId, drawGoogleButton, loadGoogle, savedClientId } from "@/lib/google.js";
import MiniClock from "@/components/ui/MiniClock.jsx";
import Notice from "@/components/ui/Notice.jsx";
import SlowNote from "./SlowNote.jsx";

// The "Continue with Google" button. One press, and you are logged in: no code and no password.
//   title   a line above the button (optional)
//   next    a line below it that leads over to the form, like "or with a password" (optional)
// It shows nothing when Google login is switched off on the server, or when the browser blocks
// Google's script (some ad blockers do). The form on the page always works.

export default function GoogleLogin(props) {
  var auth = useAuth();
  var themeInfo = useTheme();
  var boxRef = useRef(null);

  // The Client ID, or "" while we don't know it yet
  var idState = useState(savedClientId);
  var clientId = idState[0];
  var setClientId = idState[1];

  // "waiting", "ready" or "off"
  var statusState = useState("waiting");
  var status = statusState[0];
  var setStatus = statusState[1];

  var busyState = useState(false);
  var busy = busyState[0];
  var setBusy = busyState[1];

  var errorState = useState("");
  var error = errorState[0];
  var setError = errorState[1];

  useEffect(function () {
    var stopped = false;

    async function ask() {
      var id = await askClientId();
      if (stopped) {
        return;
      }
      setClientId(id);
      if (id === "") {
        setStatus("off");
      }
    }

    ask();
    return function () {
      stopped = true;
    };
  }, []);

  // Draws the button, and again when the colours or the width of the page change
  useEffect(
    function () {
      if (clientId === "") {
        return undefined;
      }
      var stopped = false;
      var width = 0;

      async function handleToken(token) {
        setError("");
        setBusy(true);
        try {
          var data = await api.postPublic("/api/auth/google", { credential: token });
          forgetCode(); // a sign-up that waited for its code is finished now
          auth.saveLogin(data.token, data.user);
          return;
        } catch (err) {
          setError(err.message);
        }
        setBusy(false);
      }

      async function draw() {
        var newStatus = "ready";
        try {
          await loadGoogle();
          if (stopped) {
            return;
          }
          width = boxRef.current.clientWidth;
          drawGoogleButton(boxRef.current, clientId, themeInfo.theme, handleToken);
        } catch (err) {
          newStatus = "off";
        }
        if (!stopped) {
          setStatus(newStatus);
        }
      }

      function handleResize() {
        if (boxRef.current.clientWidth !== width) {
          draw();
        }
      }

      draw();
      window.addEventListener("resize", handleResize);
      return function () {
        stopped = true;
        window.removeEventListener("resize", handleResize);
      };
    },
    [clientId, themeInfo.theme]
  );

  if (status === "off") {
    return null;
  }

  var title = null;
  if (props.title) {
    title = <p className="mb-3 text-sm text-muted">{props.title}</p>;
  }

  // Lies on top of the button: a grey shape until Google has drawn it, and the clock while we log you in
  var cover = null;
  if (busy) {
    cover = (
      <div className="absolute inset-0 flex items-center justify-center gap-2 rounded-full bg-panel-hi text-sm font-medium">
        <MiniClock />
        Logging in...
      </div>
    );
  } else if (status === "waiting") {
    cover = <div className="absolute inset-0 rounded-full bg-panel-hi motion-safe:animate-pulse" />;
  }

  var message = null;
  if (error) {
    message = (
      <Notice tone="error" className="mt-3">
        {error}
      </Notice>
    );
  }

  var next = null;
  if (props.next) {
    next = (
      <div className="mt-5 flex items-center gap-3 text-sm text-muted">
        <span className="h-px grow bg-line" />
        {props.next}
        <span className="h-px grow bg-line" />
      </div>
    );
  }

  return (
    <div className={props.className}>
      {title}
      <div className="relative">
        {/* colorScheme: without it, browsers paint a white box behind Google's button on the dark page */}
        <div ref={boxRef} style={{ colorScheme: "light" }} className="flex h-11 items-center justify-center" />
        {cover}
      </div>
      <p className="mt-2 text-center text-xs text-balance text-muted">We only get your name and your VIT email. We can't read your mails.</p>
      {message}
      <SlowNote busy={busy} />
      {next}
    </div>
  );
}
