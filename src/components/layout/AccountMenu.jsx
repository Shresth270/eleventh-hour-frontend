import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ChevronsUpDown, Download, LogOut, MonitorSmartphone } from "lucide-react";
import { useAuth } from "@/context/AuthContext.jsx";
import { useToast } from "@/context/ToastContext.jsx";
import MiniClock from "@/components/ui/MiniClock.jsx";
import { installApp } from "@/lib/phoneApp.js";
import useInstall from "@/lib/useInstall.js";

// Your name, with a small menu: install the app (when the browser can do that), and log out here or everywhere.
//   wide   true = shows your name and opens upward (the sidebar), otherwise only your first letter
//          and it opens downward (the top bar on phones)

var ITEM =
  "flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-text transition-colors " +
  "hover:bg-panel-hi disabled:pointer-events-none disabled:opacity-60";

export default function AccountMenu(props) {
  var auth = useAuth();
  var navigate = useNavigate();
  var showToast = useToast();
  var canInstall = useInstall();
  var boxRef = useRef(null);
  var buttonRef = useRef(null);

  var openState = useState(false);
  var open = openState[0];
  var setOpen = openState[1];

  var busyState = useState(false);
  var busy = busyState[0];
  var setBusy = busyState[1];

  // Closes when you click somewhere else or press Escape
  useEffect(
    function () {
      if (!open) {
        return undefined;
      }
      function onPointerDown(event) {
        if (boxRef.current && !boxRef.current.contains(event.target)) {
          setOpen(false);
        }
      }
      function onKeyDown(event) {
        if (event.key === "Escape") {
          setOpen(false);
          buttonRef.current.focus();
        }
      }
      document.addEventListener("pointerdown", onPointerDown);
      document.addEventListener("keydown", onKeyDown);
      return function () {
        document.removeEventListener("pointerdown", onPointerDown);
        document.removeEventListener("keydown", onKeyDown);
      };
    },
    [open]
  );

  var name = "Preview";
  var email = "";
  if (auth.user) {
    name = auth.user.name;
    email = auth.user.email;
  }
  var letter = name.charAt(0).toUpperCase();

  function toggle() {
    setOpen(!open);
  }

  function handleInstall() {
    setOpen(false);
    installApp();
  }

  function handleLogout() {
    auth.logout();
    navigate("/", { replace: true });
  }

  async function handleLogoutEverywhere() {
    setBusy(true);
    try {
      await auth.logoutEverywhere();
      navigate("/", { replace: true });
      showToast("You are logged out on all your devices.");
    } catch (err) {
      // Nothing was logged out, so say so
      setBusy(false);
      if (err.status !== 401) {
        showToast("That didn't work. You are still logged in everywhere. Try again.");
      }
    }
  }

  var everywhereIcon = <MonitorSmartphone size={18} className="shrink-0 text-muted" aria-hidden="true" />;
  if (busy) {
    everywhereIcon = <MiniClock size={18} />;
  }

  var installButton = null;
  if (canInstall) {
    installButton = (
      <button type="button" onClick={handleInstall} className={ITEM}>
        <Download size={18} className="shrink-0 text-muted" aria-hidden="true" />
        Install the app
      </button>
    );
  }

  var place = "top-full right-0 mt-2 w-64 origin-top-right";
  if (props.wide) {
    place = "bottom-full left-0 mb-2 w-full min-w-60 origin-bottom-left";
  }

  var panel = null;
  if (open) {
    panel = (
      <motion.div
        id="account-menu"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.14, ease: "easeOut" }}
        className={"absolute z-40 rounded-2xl border border-line bg-panel p-2 shadow-card " + place}
      >
        <div className="px-3 pt-1.5 pb-2.5">
          <p className="truncate text-sm font-medium">{name}</p>
          <p className="truncate text-xs text-muted">{email}</p>
        </div>
        <div className="border-t border-line pt-2">
          {installButton}
          <button type="button" onClick={handleLogout} className={ITEM}>
            <LogOut size={18} className="shrink-0 text-muted" aria-hidden="true" />
            Log out
          </button>
          <button type="button" onClick={handleLogoutEverywhere} disabled={busy} className={ITEM}>
            {everywhereIcon}
            Log out on all devices
          </button>
        </div>
      </motion.div>
    );
  }

  var picture = (
    <span
      aria-hidden="true"
      className="grid size-9 shrink-0 place-items-center rounded-full bg-signal font-display text-sm font-semibold text-white"
    >
      {letter}
    </span>
  );

  var button;
  if (props.wide) {
    button = (
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls="account-menu"
        className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-panel"
      >
        {picture}
        <span className="min-w-0 flex-1 truncate text-sm font-medium">{name}</span>
        <ChevronsUpDown size={16} className="shrink-0 text-muted" aria-hidden="true" />
      </button>
    );
  } else {
    button = (
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls="account-menu"
        aria-label={"Your account, " + name}
        className="cursor-pointer rounded-full"
      >
        {picture}
      </button>
    );
  }

  return (
    <div ref={boxRef} className="relative">
      {button}
      <AnimatePresence>{panel}</AnimatePresence>
    </div>
  );
}
