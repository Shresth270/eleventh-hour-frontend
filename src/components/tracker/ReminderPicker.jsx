import { useState } from "react";
import { BellRing } from "lucide-react";
import Button from "@/components/ui/Button.jsx";
import { nextMoment } from "@/lib/drives.js";
import { DAY, fromIndiaInput, showDayAndTime, toIndiaInput, toTime, tomorrowAt } from "@/lib/dates.js";

// "Remind me": a few ready times, or your own.
//   item            the card (its deadline or test gives the ready times)
//   value           the reminder that is set (a date text from the server), or null
//   onPick(value)   a date text, or null to take the reminder away

var HOUR = DAY / 24;

// The ready times that still make sense for this card
function readyTimes(item, now) {
  var choices = [];
  var moment = null;
  if (item) {
    moment = nextMoment(item, now);
  }
  if (moment && !moment.over) {
    choices.push({ label: "1 day before", at: moment.at - DAY });
    choices.push({ label: "3 hours before", at: moment.at - 3 * HOUR });
    choices.push({ label: "1 hour before", at: moment.at - HOUR });
  }
  choices.push({ label: "Tomorrow, 9 AM", at: tomorrowAt(9, now) });

  var good = [];
  for (var i = 0; i < choices.length; i++) {
    // Not in the past, and not after the thing itself is over
    var tooLate = moment && !moment.over && choices[i].at >= moment.at;
    if (choices[i].at > now + 60 * 1000 && !tooLate) {
      good.push(choices[i]);
    }
  }
  return good;
}

export default function ReminderPicker(props) {
  var now = Date.now();

  var ownState = useState(false); // is the "pick your own time" box open?
  var own = ownState[0];
  var setOwn = ownState[1];

  var textState = useState("");
  var text = textState[0];
  var setText = textState[1];

  var problemState = useState("");
  var problem = problemState[0];
  var setProblem = problemState[1];

  function pick(at) {
    setOwn(false);
    setProblem("");
    props.onPick(new Date(at).toISOString());
  }

  function makePick(at) {
    return function () {
      pick(at);
    };
  }

  function openOwn() {
    var start = tomorrowAt(9, now);
    if (props.value) {
      start = toTime(props.value);
    }
    setText(toIndiaInput(start));
    setProblem("");
    setOwn(true);
  }

  function closeOwn() {
    setOwn(false);
  }

  function saveOwn(event) {
    event.preventDefault();
    var at = fromIndiaInput(text);
    if (at === 0) {
      setProblem("Pick a day and a time.");
      return;
    }
    if (at <= Date.now()) {
      setProblem("That time is already over. Pick a later one.");
      return;
    }
    if (at > Date.now() + 365 * DAY) {
      setProblem("That is too far away. Pick a time within one year.");
      return;
    }
    pick(at);
  }

  function takeAway() {
    props.onPick(null);
  }

  function handleText(event) {
    setText(event.target.value);
    setProblem("");
  }

  if (own) {
    var note = null;
    if (problem) {
      note = (
        <p role="alert" className="mt-2 text-sm text-rose-text">
          {problem}
        </p>
      );
    }
    return (
      <form onSubmit={saveOwn} noValidate>
        <div className="flex flex-wrap gap-2">
          <input
            type="datetime-local"
            value={text}
            min={toIndiaInput(now)}
            onChange={handleText}
            aria-label="Remind me on"
            className="h-10 min-w-0 grow rounded-xl border border-line bg-night px-3 text-base focus:border-signal-text focus:ring-4 focus:ring-signal/20 focus:outline-none sm:text-sm"
          />
          <Button type="submit">Set</Button>
          <Button variant="ghost" onClick={closeOwn}>
            Cancel
          </Button>
        </div>
        {note}
      </form>
    );
  }

  var link = "cursor-pointer text-sm font-medium text-signal-text underline-offset-4 hover:underline";

  if (props.value) {
    var over = toTime(props.value) <= now;
    var words = "We remind you on " + showDayAndTime(toTime(props.value), true);
    if (over) {
      words = "It's time! (" + showDayAndTime(toTime(props.value), true) + ")";
    }
    return (
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="inline-flex items-center gap-2 text-sm font-medium">
          <BellRing size={16} className="shrink-0 text-amber-text" aria-hidden="true" />
          {words}
        </p>
        <button type="button" onClick={openOwn} className={link}>
          Change
        </button>
        <button type="button" onClick={takeAway} className={link}>
          Take it away
        </button>
      </div>
    );
  }

  var pill =
    "inline-flex h-9 cursor-pointer items-center rounded-full border border-line bg-panel px-3.5 text-sm font-medium text-muted transition-colors hover:border-signal-text/50 hover:text-text";
  var buttons = [];
  var ready = readyTimes(props.item, now);
  for (var i = 0; i < ready.length; i++) {
    buttons.push(
      <button key={ready[i].label} type="button" onClick={makePick(ready[i].at)} className={pill}>
        {ready[i].label}
      </button>
    );
  }
  return (
    <div className="flex flex-wrap gap-2">
      {buttons}
      <button type="button" onClick={openOwn} className={pill}>
        Pick a time
      </button>
    </div>
  );
}
