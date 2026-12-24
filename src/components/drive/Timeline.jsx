import { Link } from "react-router-dom";
import { kindWords, momentLine, nextMoment } from "@/lib/drives.js";
import { showDay, toTime } from "@/lib/dates.js";

// Every mail from this company, oldest first: registration, then test, then shortlist, then result.
//   item      the card you are looking at
//   related   the other cards from the same company
//   now

function byMailDate(a, b) {
  return toTime(a.postedAt) - toTime(b.postedAt);
}

function Step(props) {
  var step = props.step;
  var moment = nextMoment(step, props.now);

  var dot = "border-line bg-panel-hi";
  if (props.here) {
    dot = "border-signal bg-signal ring-4 ring-signal/20";
  }

  // The line that connects the dots stops at the last one
  var line = null;
  if (!props.last) {
    line = <span aria-hidden="true" className="absolute top-5 bottom-[-0.35rem] left-[0.4375rem] w-px bg-line" />;
  }

  var when = null;
  if (moment) {
    when = <p className="text-sm text-muted">{momentLine(moment)}</p>;
  }

  // Not known when the mail was deleted
  var mailDay = null;
  if (step.postedAt) {
    mailDay = <p className="text-sm text-muted">Mail from {showDay(toTime(step.postedAt))}</p>;
  }

  var title = <span className="font-medium">{kindWords(step)}</span>;
  if (!props.here) {
    title = (
      <Link
        to={"/app/feed/" + step._id}
        className="font-medium text-signal-text underline-offset-4 hover:underline"
      >
        {kindWords(step)}
      </Link>
    );
  }

  var hereNote = null;
  if (props.here) {
    hereNote = <span className="ml-2 text-sm text-muted">(you are here)</span>;
  }

  return (
    <li className="relative pb-5 pl-7 last:pb-0" aria-current={props.here ? "step" : undefined}>
      {line}
      <span aria-hidden="true" className={"absolute top-1.5 left-0 size-3.5 rounded-full border-2 " + dot} />
      <p>
        {title}
        {hereNote}
      </p>
      {when}
      {mailDay}
    </li>
  );
}

export default function Timeline(props) {
  var steps = props.related.concat([props.item]);
  steps.sort(byMailDate);

  var note = null;
  if (steps.length === 1) {
    note = <p className="mt-4 text-sm text-muted">When this company sends another mail, it shows up here.</p>;
  }

  var elements = [];
  for (var i = 0; i < steps.length; i++) {
    elements.push(
      <Step
        key={steps[i]._id}
        step={steps[i]}
        here={steps[i]._id === props.item._id}
        last={i === steps.length - 1}
        now={props.now}
      />
    );
  }

  return (
    <section className="rounded-2xl border border-line bg-panel p-5 sm:p-6">
      <h2 className="font-display text-lg font-semibold">The story so far</h2>
      <ol className="mt-4">{elements}</ol>
      {note}
    </section>
  );
}
