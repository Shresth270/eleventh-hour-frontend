import { Link } from "react-router-dom";

// One button for the whole app.
//   variant: "primary" (blue), "outline", "ghost"
//   size:    "sm", "md" (default) or "lg"
// Give it "to" to render a link, or "href" for an in-page anchor, otherwise it is a <button>.

var BASE =
  "inline-flex items-center justify-center gap-2 rounded-xl font-medium whitespace-nowrap " +
  "transition-colors duration-150 disabled:opacity-50 disabled:pointer-events-none cursor-pointer";

var VARIANTS = {
  primary: "bg-signal text-white hover:bg-signal-hi",
  outline: "border border-line text-text hover:bg-panel-hi hover:border-signal-text/50",
  ghost: "text-muted hover:text-text hover:bg-panel",
};

var SIZES = {
  sm: "h-9 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-base",
};

export default function Button(props) {
  var variant = props.variant || "primary";
  var size = props.size || "md";
  var className = BASE + " " + VARIANTS[variant] + " " + SIZES[size] + " " + (props.className || "");

  if (props.to) {
    return (
      <Link to={props.to} className={className}>
        {props.children}
      </Link>
    );
  }

  if (props.href) {
    return (
      <a href={props.href} className={className}>
        {props.children}
      </a>
    );
  }

  return (
    <button
      type={props.type || "button"}
      onClick={props.onClick}
      disabled={props.disabled}
      className={className}
    >
      {props.children}
    </button>
  );
}
