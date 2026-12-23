import { useState } from "react";
import { motion } from "motion/react";

// Six boxes for the 6-digit code.
// The boxes are only a drawing. On top of them sits one real, invisible text box, so pasting, deleting,
// screen readers, and the phone's "fill in the code" button all work by themselves.
//   value            the digits typed so far
//   onChange(value)  called on every change
//   onFull(value)    called once when the sixth digit is in
//   look             "" (normal), "wrong" (red, shakes) or "right" (green)
//   locked           true while the code is being checked
//   inputRef, autoFocus, describedBy

var LENGTH = 6;

export default function CodeInput(props) {
  var focusState = useState(false);
  var focused = focusState[0];
  var setFocused = focusState[1];

  // Keeps only the digits, so "123 456" works too
  function take(text) {
    var digits = text.replace(/[^0-9]/g, "").slice(0, LENGTH);
    props.onChange(digits);
    if (digits.length === LENGTH && digits !== props.value && props.onFull) {
      props.onFull(digits);
    }
  }

  function handleChange(event) {
    take(event.target.value);
  }

  // Pasting replaces whatever was there
  function handlePaste(event) {
    event.preventDefault();
    if (!props.locked) {
      take(event.clipboardData.getData("text"));
    }
  }

  // The cursor always stays after the last digit
  function handleSelect(event) {
    var end = event.target.value.length;
    if (event.target.selectionStart !== end) {
      event.target.setSelectionRange(end, end);
    }
  }

  var next = Math.min(props.value.length, LENGTH - 1);
  var boxes = [];
  for (var i = 0; i < LENGTH; i++) {
    var digit = props.value.charAt(i);
    var isNext = focused && i === next && !props.locked;

    var colours = "border-line bg-night";
    if (props.look === "wrong") {
      colours = "border-rose bg-rose/10";
    } else if (props.look === "right") {
      colours = "border-mint bg-mint/15 text-mint-text";
    } else if (isNext) {
      colours = "border-signal-text bg-night ring-4 ring-signal/20";
    } else if (digit) {
      colours = "border-signal/70 bg-night";
    }

    var inside = null;
    if (digit) {
      inside = (
        <motion.span
          key={digit}
          initial={{ opacity: 0, y: 8, scale: 0.7 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 520, damping: 26 }}
        >
          {digit}
        </motion.span>
      );
    } else if (isNext) {
      inside = <span className="h-6 w-0.5 animate-blink rounded-full bg-signal-text" />;
    }

    boxes.push(
      <span
        key={i}
        className={
          "grid h-14 min-w-0 flex-1 place-items-center rounded-xl border font-display text-2xl font-semibold " +
          "transition-[border-color,background-color,box-shadow] duration-150 " +
          colours
        }
        style={{ transitionDelay: props.look === "right" ? i * 40 + "ms" : "0ms" }}
      >
        {inside}
      </span>
    );
  }

  var shake = { x: 0 };
  if (props.look === "wrong") {
    shake = { x: [0, -9, 8, -6, 4, 0] };
  }

  return (
    <motion.div className="relative" animate={shake} transition={{ duration: 0.36, ease: "easeOut" }}>
      <div className="flex gap-2 sm:gap-2.5" aria-hidden="true">
        {boxes}
      </div>
      <input
        ref={props.inputRef}
        type="text"
        name="code"
        value={props.value}
        onChange={handleChange}
        onPaste={handlePaste}
        onSelect={handleSelect}
        onFocus={function () {
          setFocused(true);
        }}
        onBlur={function () {
          setFocused(false);
        }}
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete="one-time-code"
        autoFocus={props.autoFocus}
        readOnly={props.locked}
        aria-label="6-digit code"
        aria-invalid={props.look === "wrong"}
        aria-describedby={props.describedBy}
        data-1p-ignore="true"
        data-lpignore="true"
        className="absolute inset-0 size-full cursor-text text-base opacity-0"
      />
    </motion.div>
  );
}
