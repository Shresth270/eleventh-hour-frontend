import { useState } from "react";
import { motion } from "motion/react";
import BoardCard from "./BoardCard.jsx";
import { STEPS, stepFor } from "@/lib/trackSteps.js";

// The tracker on phones: one step at a time, with a row of tabs to switch between them.
//   entries, now, onOpen(entry)   the same as Board

function countIn(entries, status) {
  var count = 0;
  for (var i = 0; i < entries.length; i++) {
    if (entries[i].status === status) {
      count = count + 1;
    }
  }
  return count;
}

// Starts at the first step that has a card in it
function firstStep(entries) {
  for (var i = 0; i < STEPS.length; i++) {
    if (countIn(entries, STEPS[i].value) > 0) {
      return STEPS[i].value;
    }
  }
  return "saved";
}

export default function StepList(props) {
  var stepState = useState(function () {
    return firstStep(props.entries);
  });
  var step = stepState[0];
  var setStep = stepState[1];

  function makeHandler(value) {
    return function () {
      setStep(value);
    };
  }

  var tabs = [];
  for (var i = 0; i < STEPS.length; i++) {
    var value = STEPS[i].value;
    var active = value === step;
    var colour = "border-line bg-panel text-muted";
    if (active) {
      colour = "border-signal bg-signal text-white";
    }
    tabs.push(
      <button
        key={value}
        type="button"
        aria-pressed={active}
        onClick={makeHandler(value)}
        className={"inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors duration-150 " + colour}
      >
        {STEPS[i].label}
        <span className="tabular-nums opacity-80">{countIn(props.entries, value)}</span>
      </button>
    );
  }

  var cards = [];
  for (var e = 0; e < props.entries.length; e++) {
    if (props.entries[e].status === step) {
      cards.push(
        <motion.li key={props.entries[e]._id} layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.18 }}>
          <BoardCard entry={props.entries[e]} now={props.now} onOpen={props.onOpen} />
        </motion.li>
      );
    }
  }

  var list = <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">{cards}</ul>;
  if (cards.length === 0) {
    list = <p className="rounded-2xl border border-dashed border-line px-5 py-10 text-center text-muted">{stepFor(step).empty}</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 py-0.5 [scrollbar-width:none]">{tabs}</div>
      {list}
    </div>
  );
}
