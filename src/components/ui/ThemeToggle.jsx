import { useRef } from "react";
import { flushSync } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/context/ThemeContext.jsx";

// Light / dark switch.
//   withLabel  true = icon plus text (sidebar), otherwise a round icon button
// In browsers that support it, the new theme spreads out from the button as a circle.

export default function ThemeToggle(props) {
  var themeInfo = useTheme();
  var reduce = useReducedMotion();
  var buttonRef = useRef(null);

  var isDark = themeInfo.theme === "dark";
  var next = isDark ? "light" : "dark";
  var label = isDark ? "Light mode" : "Dark mode";

  async function handleClick() {
    if (reduce || !document.startViewTransition || !buttonRef.current) {
      themeInfo.setTheme(next);
      return;
    }

    var rect = buttonRef.current.getBoundingClientRect();
    var x = rect.left + rect.width / 2;
    var y = rect.top + rect.height / 2;
    var radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    var transition = document.startViewTransition(function () {
      flushSync(function () {
        themeInfo.setTheme(next);
      });
    });

    try {
      await transition.ready;
    } catch (err) {
      return;
    }

    document.documentElement.animate(
      {
        clipPath: [
          "circle(0px at " + x + "px " + y + "px)",
          "circle(" + radius + "px at " + x + "px " + y + "px)",
        ],
      },
      {
        duration: 550,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        pseudoElement: "::view-transition-new(root)",
      }
    );
  }

  var icon = (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={isDark ? "moon" : "sun"}
        className="inline-flex"
        initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
        animate={{ rotate: 0, scale: 1, opacity: 1 }}
        exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        {isDark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
      </motion.span>
    </AnimatePresence>
  );

  if (props.withLabel) {
    return (
      <button
        ref={buttonRef}
        type="button"
        onClick={handleClick}
        className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted transition-colors hover:bg-panel hover:text-text"
      >
        {icon}
        {label}
      </button>
    );
  }

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={handleClick}
      aria-label={"Switch to " + next + " mode"}
      title={label}
      className="grid size-9 cursor-pointer place-items-center overflow-hidden rounded-xl text-muted transition-colors hover:bg-panel-hi hover:text-text"
    >
      {icon}
    </button>
  );
}
