import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";

// Search as you type. It waits until you pause for a moment, so the server isn't asked for every letter.
//   value          the search text in use
//   onSearch(text)

var PAUSE_MS = 350;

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

  var clearButton = null;
  if (text !== "") {
    clearButton = (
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
        placeholder="Search a company or job"
        aria-label="Search a company or job"
        autoComplete="off"
        spellCheck={false}
        className="h-11 w-full rounded-xl border border-line bg-panel pr-11 pl-10 text-base transition-[border-color,box-shadow] duration-150 placeholder:text-muted focus:border-signal-text focus:ring-4 focus:ring-signal/20 focus:outline-none sm:text-sm"
      />
      {clearButton}
    </form>
  );
}
