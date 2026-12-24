import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useAnimationControls } from "motion/react";
import { Bell as BellIcon } from "lucide-react";
import { useTracker } from "@/context/TrackerContext.jsx";
import Button from "@/components/ui/Button.jsx";
import Sheet from "@/components/ui/Sheet.jsx";
import LetterTile from "@/components/feed/LetterTile.jsx";
import WhenChip from "@/components/feed/WhenChip.jsx";
import { companyName, nextMoment } from "@/lib/drives.js";
import { showDayAndTime, toTime } from "@/lib/dates.js";
import { listNews } from "@/lib/lists.js";
import useNow from "@/lib/useNow.js";

// The bell: what needs you now. The server works it out (GET /api/tracking/reminders):
//   due        reminders you set, whose time has come. "Done" takes them away.
//   alerts     for the next 48 hours, by themselves: a saved card that closes, a test that is near
//   upcoming   your reminders for the next 7 days
//   selected   lists of selected students with you on them
//   called     tests and interviews that are still ahead, and new shortlists, with you on the list
// The number on the bell counts what you have not looked at yet.

// Which alerts you already saw is remembered on this device only
var STORAGE_KEY = "pt_seen_alerts";

function readSeen() {
  try {
    var saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) {
      return saved;
    }
  } catch (err) {
    // nothing saved
  }
  return [];
}

function writeSeen(keys) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(keys));
  } catch (err) {
    // not remembered, no problem
  }
}

function keyOf(alert) {
  return alert.type + "-" + alert.opportunity._id + "-" + alert.date;
}

function wordsFor(alert) {
  if (alert.type === "deadline") {
    return "You saved it, but you did not apply yet.";
  }
  if (alert.type === "related_event") {
    if (alert.opportunity.kind === "interview") {
      return "You applied there, and now there is an interview.";
    }
    if (alert.opportunity.kind === "info") {
      return "You applied there, and they have a talk soon.";
    }
    return "You applied there, and now there is a test.";
  }
  return "You follow this one.";
}

// The keys of everything that comes by itself. The number on the bell counts the ones you did not look at yet.
function allKeys(reminders) {
  var keys = [];
  for (var i = 0; i < reminders.alerts.length; i++) {
    keys.push(keyOf(reminders.alerts[i]));
  }
  var lists = (reminders.selected || []).concat(reminders.called || []);
  for (var j = 0; j < lists.length; j++) {
    keys.push("list-" + lists[j].opportunity._id);
  }
  return keys;
}

// One line in the list. Pressing it opens the card.
function Row(props) {
  var item = props.item;
  return (
    <li className="relative flex items-start gap-3 rounded-2xl border border-line bg-panel p-3.5 transition-colors hover:border-signal-text/50">
      <LetterTile item={item} small={true} />
      <div className="min-w-0 grow">
        <Link
          to={"/app/feed/" + item._id}
          onClick={props.onOpen}
          className="font-medium after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-signal-text"
        >
          {companyName(item)}
        </Link>
        <p className="mt-0.5 text-sm break-words text-muted">{props.text}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2 empty:hidden">{props.children}</div>
      </div>
    </li>
  );
}

function Group(props) {
  if (props.rows.length === 0) {
    return null;
  }
  return (
    <section>
      <h3 className="mb-2.5 text-sm font-medium text-muted">{props.title}</h3>
      <ul className="flex flex-col gap-2.5">{props.rows}</ul>
    </section>
  );
}

export default function Bell() {
  var tracker = useTracker();
  var reminders = tracker.reminders;
  var ring = useAnimationControls();

  var openState = useState(false);
  var open = openState[0];
  var setOpen = openState[1];

  var seenState = useState(readSeen);
  var seen = seenState[0];
  var setSeen = seenState[1];

  var now = useNow(open, 30 * 1000);

  // ---------- the number ----------

  var count = 0;
  if (reminders) {
    count = reminders.due.length;
    var current = allKeys(reminders);
    for (var i = 0; i < current.length; i++) {
      if (seen.indexOf(current[i]) === -1) {
        count = count + 1;
      }
    }
  }

  // The bell swings when there is something new
  var countRef = useRef(0);
  useEffect(
    function () {
      if (count > countRef.current) {
        ring.start({ rotate: [0, -16, 13, -9, 6, 0], transition: { duration: 0.7, ease: "easeInOut" } });
      }
      countRef.current = count;
    },
    [count]
  );

  function handleOpen() {
    setOpen(true);
    if (reminders) {
      var keys = allKeys(reminders);
      setSeen(keys);
      writeSeen(keys);
    }
  }

  function handleClose() {
    setOpen(false);
  }

  function makeDone(reminder) {
    return function () {
      tracker.change({ _id: reminder.trackingId, reminderAt: reminder.reminderAt }, { reminderAt: null });
    };
  }

  // ---------- the list ----------

  // Lists with you on them
  function makeListRows(news) {
    var rows = [];
    for (var n = 0; n < news.length; n++) {
      var card = news[n].opportunity;
      rows.push(
        <Row key={card._id} item={card} text={listNews(card, news[n].you)} onOpen={handleClose}>
          <WhenChip moment={nextMoment(card, now)} now={now} />
        </Row>
      );
    }
    return rows;
  }

  var selectedRows = [];
  var calledRows = [];
  var dueRows = [];
  var alertRows = [];
  var laterRows = [];

  if (reminders) {
    selectedRows = makeListRows(reminders.selected || []);
    calledRows = makeListRows(reminders.called || []);
    for (var d = 0; d < reminders.due.length; d++) {
      var due = reminders.due[d];
      if (!due.opportunity) {
        continue;
      }
      dueRows.push(
        <Row key={due.trackingId} item={due.opportunity} text={due.notes || "You asked us to remind you."} onOpen={handleClose}>
          <WhenChip moment={nextMoment(due.opportunity, now)} now={now} />
          <Button size="sm" variant="outline" onClick={makeDone(due)} className="relative z-10">
            Done
          </Button>
        </Row>
      );
    }
    for (var a = 0; a < reminders.alerts.length; a++) {
      var alert = reminders.alerts[a];
      alertRows.push(
        <Row key={keyOf(alert)} item={alert.opportunity} text={wordsFor(alert)} onOpen={handleClose}>
          <WhenChip moment={nextMoment(alert.opportunity, now)} now={now} />
        </Row>
      );
    }
    for (var u = 0; u < reminders.upcoming.length; u++) {
      var later = reminders.upcoming[u];
      if (!later.opportunity) {
        continue;
      }
      laterRows.push(
        <Row
          key={later.trackingId}
          item={later.opportunity}
          text={"We remind you on " + showDayAndTime(toTime(later.reminderAt), true)}
          onOpen={handleClose}
        />
      );
    }
  }

  var body = (
    <div className="flex flex-col gap-7">
      <Group title="Good news" rows={selectedRows} />
      <Group title="You are on the list" rows={calledRows} />
      <Group title="It's time" rows={dueRows} />
      <Group title="In the next 2 days" rows={alertRows} />
      <Group title="Your reminders for later" rows={laterRows} />
    </div>
  );
  if (selectedRows.length + calledRows.length + dueRows.length + alertRows.length + laterRows.length === 0) {
    body = (
      <div className="py-10 text-center">
        <p className="font-display text-lg font-semibold">All quiet</p>
        <p className="mx-auto mt-1.5 max-w-xs text-muted">
          When a card you saved closes soon, or a test is near, you see it here.
        </p>
      </div>
    );
  }

  var badge = null;
  var label = "Reminders";
  if (count > 0) {
    label = "Reminders, " + count + " new";
    badge = (
      <span
        aria-hidden="true"
        className="absolute -top-0.5 -right-0.5 grid h-[1.125rem] min-w-[1.125rem] place-items-center rounded-full bg-amber px-1 text-[0.6875rem] leading-none font-bold text-[#16225e] tabular-nums"
      >
        {count}
      </span>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        aria-label={label}
        title="Reminders"
        className="relative grid size-9 cursor-pointer place-items-center rounded-xl text-muted transition-colors hover:bg-panel-hi hover:text-text"
      >
        <motion.span animate={ring} className="inline-flex origin-top">
          <BellIcon size={18} aria-hidden="true" />
        </motion.span>
        {badge}
      </button>
      <Sheet open={open} onClose={handleClose} title="Reminders">
        {body}
      </Sheet>
    </>
  );
}
