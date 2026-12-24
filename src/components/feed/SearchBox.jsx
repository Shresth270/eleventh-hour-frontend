import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";

// Search as you type. It waits until you pause for a moment, so the server isn't asked for every letter.
// The "/" key jumps into the box from anywhere on the page.
//   value          the search text in use
//   onSearch(text)
//   label          what the empty box says (default "Search a company or job")

var PAUSE_MS = 350;

// Is someone writing somewhere right now, or is a panel open? Then "/" is just a letter.
function isTyping() {
  var element = document.activeElement;
  if (element && (element.tagName === "INPUT" || element.tagName === "TEXTAREA" || element.tagName === "SELECT")) {
    return true;
  }
  return document.querySelector("dialog[open]") !== null;
}

export default function SearchBox(props) {
  var inputRef = useRef(null);

  var textState = useState(props.value);
  var text = textState[0];
  var setText = textState[1];

  // Search when the typing stops
  useEffect(
    function () {
      var wanted = text.trim();
      if (wanted === props.value) {
        return undefined;
      }
      var timer = setTimeout(function () {
        props.onSearch(wanted);
      }, PAUSE_MS);
      return function () {
        clearTimeout(timer);
      };
    },
    [text]
  );

  // The search was changed from outside (for example "Show everything"): follow it
  useEffect(
    function () {
      if (props.value !== text.trim()) {
        setText(props.value);
      }
    },
    [props.value]
  );

  useEffect(function () {
    function onKeyDown(event) {
      if (event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey && !isTyping()) {
        event.preventDefault();
        inputRef.current.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return function () {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  function handleChange(event) {
    setText(event.target.value);
  }

  // Enter searches right away
  function handleSubmit(event) {
    event.preventDefault();
    props.onSearch(text.trim());
  }

  function handleClear() {
    setText("");
    props.onSearch("");
    inputRef.current.focus();
  }

  var label = props.label || "Search a company or job";

  // At the right end: a button to empty the box, or a hint about the "/" key (only where there is a real keyboard)
  var side = (
    <kbd
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded-md border border-line px-1.5 py-1 font-sans text-[0.6875rem] leading-none text-muted sm:pointer-fine:block"
    >
      /
    </kbd>
  );
  if (text !== "") {
    side = (
      <button
        type="button"
        onClick={handleClear}
        aria-label="Clear the search"
        className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-muted transition-colors hover:bg-panel-hi hover:text-text"
      >
        <X size={16} aria-hidden="true" />
      </button>
    );
  }

  return (
    <form role="search" onSubmit={handleSubmit} className="relative w-full sm:max-w-xs">
      <Search size={17} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
      <input
        ref={inputRef}
        type="text"
        enterKeyHint="search"
        value={text}
        onChange={handleChange}
        maxLength={50}
        placeholder={label}
        aria-label={label}
        autoComplete="off"
        spellCheck={false}
        className="h-11 w-full rounded-xl border border-line bg-panel pr-11 pl-10 text-base transition-[border-color,box-shadow] duration-150 placeholder:text-muted focus:border-signal-text focus:ring-4 focus:ring-signal/20 focus:outline-none sm:text-sm"
      />
      {side}
    </form>
  );
}
