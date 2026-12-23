import { Check, CircleHelp, X } from "lucide-react";
import Button from "@/components/ui/Button.jsx";
import { isOpen } from "@/lib/drives.js";

// The answer to "Can I apply?", with every rule from the mail and whether you meet it.
//   item          with myEligibility: { status, reasons: [{ rule, result, message }] }
//   attachments   names of the files in the mail (the rules are often in there)
//   now

var ICONS = {
  pass: { icon: Check, colour: "bg-mint/15 text-mint-text", word: "Yes: " },
  fail: { icon: X, colour: "bg-rose/15 text-rose-text", word: "No: " },
  unknown: { icon: CircleHelp, colour: "bg-panel-hi text-muted", word: "Not sure: " },
};

export default function CanYouApply(props) {
  var item = props.item;
  var status = item.myEligibility.status;
  var reasons = item.myEligibility.reasons;

  var title;
  var text = "";
  var titleColour = "";
  var button = null;

  if (status === "eligible") {
    title = "Yes, you fit all the rules";
    titleColour = "text-mint-text";
    if (isOpen(item, props.now)) {
      title = "Yes, you can apply";
    }
  } else if (status === "not_eligible") {
    title = "No, not this one";
    titleColour = "text-rose-text";
    text = "The red line below is why.";
  } else if (status === "unknown") {
    title = "We need to know more about you";
    text = "Fill in your profile, and we can check it.";
    button = (
      <Button to="/app/profile" size="sm" className="mt-4">
        Go to my profile
      </Button>
    );
  } else {
    title = "The mail doesn't say who can apply";
    if (props.attachments.length > 0) {
      text = "The rules may be in the file that came with the mail.";
    }
  }

  var lines = [];
  for (var i = 0; i < reasons.length; i++) {
    var look = ICONS[reasons[i].result] || ICONS.unknown;
    var Icon = look.icon;
    lines.push(
      <li key={reasons[i].rule} className="flex items-start gap-3">
        <span className={"mt-px grid size-6 shrink-0 place-items-center rounded-full " + look.colour}>
          <Icon size={14} strokeWidth={2.5} aria-hidden="true" />
        </span>
        <span className="leading-6">
          <span className="sr-only">{look.word}</span>
          {reasons[i].message}
        </span>
      </li>
    );
  }

  var textLine = null;
  if (text !== "") {
    textLine = <p className="mt-1 text-sm text-muted">{text}</p>;
  }

  var list = null;
  if (lines.length > 0) {
    list = <ul className="mt-4 flex flex-col gap-3">{lines}</ul>;
  }

  return (
    <section className="rounded-2xl border border-line bg-panel p-5 sm:p-6">
      <h2 className={"font-display text-lg font-semibold " + titleColour}>{title}</h2>
      {textLine}
      {list}
      {button}
    </section>
  );
}
