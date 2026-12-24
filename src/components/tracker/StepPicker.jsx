import { Check } from "lucide-react";
import { STEPS } from "@/lib/trackSteps.js";

// "How far are you?" One button for every step. The one you are at is filled.
//   value          "saved", "applied", ...
//   onPick(value)

export default function StepPicker(props) {
  function makeHandler(value) {
    return function () {
      if (value !== props.value) {
        props.onPick(value);
      }
    };
  }

  var buttons = [];
  for (var i = 0; i < STEPS.length; i++) {
    var step = STEPS[i];
    var active = step.value === props.value;
    var colours = "border-line bg-panel text-muted hover:border-signal-text/50 hover:text-text";
    var icon = null;
    if (active) {
      colours = "border-signal bg-signal text-white";
      icon = <Check size={14} strokeWidth={2.5} aria-hidden="true" />;
      if (step.value === "offered") {
        colours = "border-mint/50 bg-mint/20 text-mint-text";
      }
      if (step.value === "rejected") {
        colours = "border-line bg-panel-hi text-text";
      }
    }
    buttons.push(
      <button
        key={step.value}
        type="button"
        aria-pressed={active}
        onClick={makeHandler(step.value)}
        className={
          "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors duration-150 " +
          colours
        }
      >
        {icon}
        {step.label}
      </button>
    );
  }

  return (
    <div role="group" aria-label="How far are you?" className="flex flex-wrap gap-2">
      {buttons}
    </div>
  );
}
