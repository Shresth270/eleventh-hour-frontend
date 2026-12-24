import { useEffect, useRef, useState } from "react";

// Your own notes on a card. They save by themselves when you stop typing, and when you leave the box.
//   value           the saved notes
//   onSave(text)    async, gives back true when it worked

var PAUSE_MS = 900;
var MAX = 1000;

export default function NotesBox(props) {
  var textState = useState(props.value || "");
  var text = textState[0];
  var setText = textState[1];

  // "" (nothing to say), "typing", "saving", "saved" or "failed"
  var statusState = useState("");
  var status = statusState[0];
  var setStatus = statusState[1];

  // What the server has, and what is in the box right now. The page may close while we wait, so keep both at hand.
  var savedRef = useRef(props.value || "");
  var textRef = useRef(text);
  textRef.current = text;
  var onSaveRef = useRef(props.onSave);
  onSaveRef.current = props.onSave;

  async function save() {
    var wanted = textRef.current.trim();
    if (wanted === savedRef.current) {
      return;
    }
    var before = savedRef.current;
    savedRef.current = wanted;
    setStatus("saving");
    var ok = await onSaveRef.current(wanted);
    if (ok) {
      setStatus("saved");
    } else {
      savedRef.current = before;
      setStatus("failed");
    }
  }

  // Save when the typing stops
  useEffect(
    function () {
      if (text.trim() === savedRef.current) {
        if (status === "typing") {
          setStatus("");
        }
        return undefined;
      }
      setStatus("typing");
      var timer = setTimeout(save, PAUSE_MS);
      return function () {
        clearTimeout(timer);
      };
    },
    [text]
  );

  // Save what is left when the box goes away
  useEffect(function () {
    return function () {
      if (textRef.current.trim() !== savedRef.current) {
        onSaveRef.current(textRef.current.trim());
      }
    };
  }, []);

  function handleChange(event) {
    setText(event.target.value);
  }

  var words = "";
  if (status === "saving" || status === "typing") {
    words = "Saving...";
  } else if (status === "saved") {
    words = "Saved";
  } else if (status === "failed") {
    words = "Not saved yet. Check your internet.";
  }
  if (text.length > MAX - 100) {
    words = words + " " + (MAX - text.length) + " letters left";
  }

  return (
    <div>
      <textarea
        value={text}
        onChange={handleChange}
        onBlur={save}
        maxLength={MAX}
        rows={4}
        aria-label="Your notes"
        placeholder="For example: who to call, what they asked, what to learn"
        className="block w-full resize-y rounded-xl border border-line bg-night px-4 py-3 text-base leading-relaxed placeholder:text-muted/75 focus:border-signal-text focus:ring-4 focus:ring-signal/20 focus:outline-none sm:text-sm"
      />
      <p role="status" className="mt-1.5 min-h-5 text-sm text-muted">
        {words}
      </p>
    </div>
  );
}
