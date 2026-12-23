import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import TextField from "./TextField.jsx";

// A password box with a button that shows or hides what you typed.
// Takes the same props as TextField. autoComplete should be "current-password" or "new-password".
export default function PasswordField(props) {
  var visibleState = useState(false);
  var visible = visibleState[0];
  var setVisible = visibleState[1];

  function toggle() {
    setVisible(!visible);
  }

  var type = "password";
  var label = "Show password";
  var icon = <Eye size={18} aria-hidden="true" />;
  if (visible) {
    type = "text";
    label = "Hide password";
    icon = <EyeOff size={18} aria-hidden="true" />;
  }

  var button = (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="absolute top-1/2 right-1.5 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-muted transition-colors hover:bg-panel-hi hover:text-text"
    >
      {icon}
    </button>
  );

  return (
    <TextField
      label={props.label}
      labelSide={props.labelSide}
      type={type}
      name={props.name || "password"}
      value={props.value}
      onChange={props.onChange}
      autoComplete={props.autoComplete}
      autoCapitalize="none"
      autoFocus={props.autoFocus}
      inputRef={props.inputRef}
      hint={props.hint}
      error={props.error}
      boxSide={button}
    />
  );
}
