import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { Search } from "lucide-react";
import Chip from "@/components/ui/Chip.jsx";
import Countdown from "@/components/ui/Countdown.jsx";
import { SHOW_AI_ON_LANDING } from "@/config.js";
import { SAMPLE_REMINDER_AT } from "./sampleData.js";

// "What you get": four rows separated by thin lines. Each row has one small live detail,
// which only moves while it is on screen.

function EligibilityDemo() {
  return (
    <div className="flex flex-wrap gap-2">
      <Chip tone="mint">Eligible for you</Chip>
      <Chip tone="rose">Needs 8.0 CGPA</Chip>
    </div>
  );
}

// A highlight moves through the statuses, the way a drive moves through your tracker
var STATUSES = ["Saved", "Applied", "Shortlisted", "Interviewing", "Offered"];

function TrackerDemo() {
  var ref = useRef(null);
  var inView = useInView(ref, { amount: 0.6 });
  var reduce = useReducedMotion();

  var indexState = useState(2);
  var index = indexState[0];
  var setIndex = indexState[1];

  useEffect(
    function () {
      if (!inView || reduce) {
        return undefined;
      }
      var id = setInterval(function () {
        setIndex(function (old) {
          return (old + 1) % STATUSES.length;
        });
      }, 1400);
      return function () {
        clearInterval(id);
      };
    },
    [inView, reduce]
  );

  var items = [];
  for (var i = 0; i < STATUSES.length; i++) {
    var active = i === index;
    var offered = STATUSES[i] === "Offered";
    var pill = null;
    if (active) {
      pill = (
        <motion.span
          layoutId="tracker-demo-pill"
          className={
            "absolute -inset-px rounded-full border " +
            (offered ? "border-mint/40 bg-mint/15" : "border-signal/40 bg-signal/15")
          }
          transition={{ type: "spring", stiffness: 380, damping: 30 }}
        />
      );
    }
    items.push(
      <span
        key={STATUSES[i]}
        className="relative inline-flex items-center rounded-full border border-line px-2.5 py-1 text-xs leading-none font-medium"
      >
        {pill}
        <span
          className={
            "relative transition-colors duration-200 " +
            (active ? (offered ? "text-mint-text" : "text-signal-text") : "text-muted")
          }
        >
          {STATUSES[i]}
        </span>
      </span>
    );
  }

  return (
    <div ref={ref} className="flex flex-wrap items-center gap-2">
      {items}
    </div>
  );
}

function ReminderDemo() {
  return <Countdown target={SAMPLE_REMINDER_AT} live={true} prefix="Meridian Systems closes in" />;
}

// The question types itself, waits, clears, and the next one starts
var QUESTIONS = [
  "Which internships close this week?",
  "Am I eligible for Halden Robotics?",
  "Remind me a day before the Meridian test",
];

function AskDemo() {
  var ref = useRef(null);
  var inView = useInView(ref, { amount: 0.6 });
  var reduce = useReducedMotion();

  var questionState = useState(0);
  var questionIndex = questionState[0];
  var setQuestionIndex = questionState[1];

  var countState = useState(0);
  var count = countState[0];
  var setCount = countState[1];

  var typingState = useState(true);
  var typing = typingState[0];
  var setTyping = typingState[1];

  useEffect(
    function () {
      if (!inView || reduce) {
        return undefined;
      }
      var full = QUESTIONS[questionIndex];
      var timer;
      if (typing) {
        if (count < full.length) {
          timer = setTimeout(function () {
            setCount(count + 1);
          }, 45);
        } else {
          timer = setTimeout(function () {
            setTyping(false);
          }, 1800);
        }
      } else if (count > 0) {
        timer = setTimeout(function () {
          setCount(count - 1);
        }, 18);
      } else {
        timer = setTimeout(function () {
          setQuestionIndex((questionIndex + 1) % QUESTIONS.length);
          setTyping(true);
        }, 250);
      }
      return function () {
        clearTimeout(timer);
      };
    },
    [inView, reduce, typing, count, questionIndex]
  );

  var shown = reduce ? QUESTIONS[0] : QUESTIONS[questionIndex].slice(0, count);

  return (
    <div
      ref={ref}
      className="inline-flex min-h-10 w-[19rem] max-w-full items-center gap-2 rounded-xl border border-line bg-panel px-3 py-2 text-sm text-muted"
    >
      <Search size={14} className="shrink-0" aria-hidden="true" />
      <span className="sr-only">Example question: {QUESTIONS[0]}</span>
      <span aria-hidden="true" className="truncate text-text">
        {shown}
      </span>
      <span aria-hidden="true" className="-ml-1.5 h-4 w-px shrink-0 animate-blink bg-signal-text" />
    </div>
  );
}

var ROWS = [
  {
    title: "Eligibility, checked for you",
    text: "Add your register number and CGPA once. Every drive shows whether you meet the CGPA, backlog, branch and batch rules, and tells you which rule you miss.",
    demo: EligibilityDemo,
    copilot: false,
  },
  {
    title: "A tracker for every application",
    text: "Save a drive, then move it from applied to shortlisted to offered. Keep notes for yourself on each one.",
    demo: TrackerDemo,
    copilot: false,
  },
  {
    title: "Reminders before it's too late",
    text: "Pick a time for any drive. Deadlines and test dates that are coming up show in your bell as they get close.",
    demo: ReminderDemo,
    copilot: false,
  },
  {
    title: "Ask instead of scrolling",
    text: "Press Ctrl+K and ask in plain words. You get matching drives back, with your eligibility, and can save them from the chat.",
    demo: AskDemo,
    copilot: true,
  },
];

export default function Features() {
  var rows = [];
  for (var i = 0; i < ROWS.length; i++) {
    var row = ROWS[i];
    if (row.copilot && !SHOW_AI_ON_LANDING) {
      continue;
    }
    var Demo = row.demo;
    rows.push(
      <div
        key={row.title}
        className="grid gap-4 border-t border-line py-8 first:border-t-0 first:pt-0 last:pb-0 lg:grid-cols-[1fr_1.1fr_0.9fr] lg:items-center lg:gap-10"
      >
        <h3 className="font-display text-xl font-semibold sm:text-2xl">{row.title}</h3>
        <p className="max-w-md leading-relaxed text-muted">{row.text}</p>
        <div className="lg:justify-self-end">
          <Demo />
        </div>
      </div>
    );
  }

  return (
    <section id="features" className="mx-auto max-w-6xl px-5 py-24">
      <h2 className="max-w-xl font-display text-3xl font-semibold sm:text-4xl">
        Once it's sorted, it works for you
      </h2>
      <div className="mt-12 rounded-3xl border border-line bg-deep px-6 py-8 shadow-card sm:px-10 sm:py-10">{rows}</div>
    </section>
  );
}
