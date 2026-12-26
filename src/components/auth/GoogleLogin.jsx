import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { askClientId, goToGoogle, savedClientId } from "@/lib/google.js";
import MiniClock from "@/components/ui/MiniClock.jsx";

// The "Continue with Google" button. One press, choose your account, and you are logged in: no code and no password.
//   title   a line above the button (optional)
//   next    a line below it that leads over to the form, like "or with a password" (optional)
//   from    the page they wanted to see (optional, the login page gets it from the router)
// It shows nothing when Google login is switched off on the server. The form on the page always works.

// Google's own picture of its logo
var LOGO = "https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg";

export default function GoogleLogin(props) {
  var location = useLocation();

  // The Client ID, or "" while we don't know it yet
  var idState = useState(savedClientId);
  var clientId = idState[0];
  var setClientId = idState[1];

  var offState = useState(false);
  var off = offState[0];
  var setOff = offState[1];

  // true after the press, until Google's page is there
  var leavingState = useState(false);
  var leaving = leavingState[0];
  var setLeaving = leavingState[1];

  useEffect(function () {
    var stopped = false;

    async function ask() {
      var id = await askClientId();
      if (!stopped) {
        setClientId(id);
        setOff(id === "");
      }
    }

    ask();
    return function () {
      stopped = true;
    };
  }, []);

  // Somebody pressed "back" on Google's page: the browser shows this page again as it was
  useEffect(function () {
    function handleShow() {
      setLeaving(false);
    }
    window.addEventListener("pageshow", handleShow);
    return function () {
      window.removeEventListener("pageshow", handleShow);
    };
  }, []);

  function handleClick() {
    var from = props.from || "";
    if (location.state && location.state.from) {
      from = location.state.from;
    }
    setLeaving(true);
    goToGoogle(clientId, from);
  }

  if (off) {
    return null;
  }

  var title = null;
  if (props.title) {
    title = <p className="mb-3 text-sm text-muted">{props.title}</p>;
  }

  var button;
  if (clientId === "") {
    // A grey shape until the server has told us the Client ID (only on the first visit)
    button = <div className="h-11 rounded-full bg-panel-hi motion-safe:animate-pulse" />;
  } else {
    var picture = <img src={LOGO} alt="" width="18" height="18" className="absolute left-4" />;
    var text = "Continue with Google";
    if (leaving) {
      picture = <MiniClock />;
      text = "Opening Google...";
    }
    button = (
      <button
        type="button"
        onClick={handleClick}
        disabled={leaving}
        className="relative flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#dadce0] bg-white text-sm font-medium text-[#1f1f1f] transition-colors duration-150 hover:bg-[#f1f5fe] disabled:pointer-events-none dark:border-[#8e918f] dark:bg-[#131314] dark:text-[#e3e3e3] dark:hover:bg-[#26272b]"
      >
        {picture}
        {text}
      </button>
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
      {button}
      <p className="mt-2 text-center text-xs text-balance text-muted">We only get your name and your VIT email. We can't read your mails.</p>
      {next}
    </div>
  );
}
