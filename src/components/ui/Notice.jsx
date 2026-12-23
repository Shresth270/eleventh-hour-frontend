import { CircleAlert, Info } from "lucide-react";

// A message box inside a page or form.
//   tone "error"  something went wrong (red)
//   tone "info"   something to know (blue, the default)
export default function Notice(props) {
  var colours = "border-signal/30 bg-signal-soft";
  var iconColour = "text-signal-text";
  var Icon = Info;
  var role = "status";

  if (props.tone === "error") {
    colours = "border-rose/35 bg-rose-soft";
    iconColour = "text-rose-text";
    Icon = CircleAlert;
    role = "alert";
  }

  return (
    <div role={role} className={"flex gap-3 rounded-xl border px-4 py-3 text-sm leading-relaxed " + colours + " " + (props.className || "")}>
      <Icon size={18} className={"mt-0.5 shrink-0 " + iconColour} aria-hidden="true" />
      <div className="min-w-0">{props.children}</div>
    </div>
  );
}
