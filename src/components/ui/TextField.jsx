import { useId } from "react";

// A text box with its label, a small hint, and an error message.
//   label, value, onChange(text)
//   hint        small text under the box
//   error       red text under the box (replaces the hint)
//   labelSide   something at the right end of the label row (for example a "Forgot?" link)
//   boxSide     something inside the box, at the right end (for example the show/hide button)
//   the rest (type, name, autoComplete, placeholder, autoFocus, onBlur, inputRef, inputMode, maxLength)
//   goes to the input
export default function TextField(props) {
  var id = useId();
  var noteId = id + "-note";

  var note = null;
  if (props.error) {
    note = (
      <p id={noteId} className="mt-1.5 text-sm text-rose-text">
        {props.error}
      </p>
    );
  } else if (props.hint) {
    note = (
      <p id={noteId} className="mt-1.5 text-sm text-muted">
        {props.hint}
      </p>
    );
  }

  var describedBy;
  if (note) {
    describedBy = noteId;
  }

  var colours = "border-line focus:border-signal-text focus:ring-signal/20";
  if (props.error) {
    colours = "border-rose focus:border-rose focus:ring-rose/20";
  }

  var space = "px-4";
  if (props.boxSide) {
    space = "pr-13 pl-4";
  }

  function handleChange(event) {
    props.onChange(event.target.value);
  }

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium">
          {props.label}
        </label>
        {props.labelSide}
      </div>
      <div className="relative mt-1.5">
        <input
          id={id}
          ref={props.inputRef}
          type={props.type || "text"}
          name={props.name}
          value={props.value}
          onChange={handleChange}
          onBlur={props.onBlur}
          placeholder={props.placeholder}
          autoComplete={props.autoComplete}
          autoCapitalize={props.autoCapitalize}
          inputMode={props.inputMode}
          autoFocus={props.autoFocus}
          maxLength={props.maxLength}
          spellCheck={false}
          aria-invalid={Boolean(props.error)}
          aria-describedby={describedBy}
          className={
            "h-12 w-full rounded-xl border bg-night text-base transition-[border-color,box-shadow] duration-150 " +
            "placeholder:text-muted/75 focus:ring-4 focus:outline-none " +
            colours +
            " " +
            space
          }
        />
        {props.boxSide}
      </div>
      {note}
    </div>
  );
}
