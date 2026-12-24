import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  pointerWithin,
  rectIntersection,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import BoardCard from "./BoardCard.jsx";
import { stepFor } from "@/lib/trackSteps.js";

// The tracker board for wide screens: one column per step, and you drag cards between them.
// The dragging is done by dnd-kit. It tells us which card was dropped on which column.
// Without a mouse: press a card (or Tab to it and press Enter) and pick the step in the panel.
//   entries                       sorted, from the tracker page
//   now
//   onOpen(entry)
//   onMove(entry, status, place)  "place" is where the column is on the screen (for the confetti)

// Offered and Not picked are both the end, so they share the last column
var COLUMNS = [["saved"], ["applied"], ["shortlisted"], ["interviewing"], ["offered", "rejected"]];

// The column under the mouse. If the mouse is just outside, the column the card touches most.
function findColumn(details) {
  var under = pointerWithin(details);
  if (under.length > 0) {
    return under;
  }
  return rectIntersection(details);
}

function DraggableCard(props) {
  var drag = useDraggable({ id: props.entry._id });

  // While you drag, the card itself stays behind as a pale copy
  var look = "touch-manipulation";
  if (drag.isDragging) {
    look = look + " opacity-35";
  }

  return (
    // {...drag.listeners} hands dnd-kit the mouse and touch events of this card
    <motion.li ref={drag.setNodeRef} layout="position" transition={{ duration: 0.2, ease: "easeOut" }} className={look} {...drag.listeners}>
      <BoardCard entry={props.entry} now={props.now} onOpen={props.onOpen} />
    </motion.li>
  );
}

function Step(props) {
  var step = stepFor(props.status);
  var drop = useDroppable({ id: props.status });

  var cards = [];
  for (var i = 0; i < props.entries.length; i++) {
    cards.push(<DraggableCard key={props.entries[i]._id} entry={props.entries[i]} now={props.now} onOpen={props.onOpen} />);
  }

  var look = "border-line bg-deep";
  if (drop.isOver) {
    look = "border-signal-text bg-signal-soft";
    if (props.status === "offered") {
      look = "border-mint bg-mint/15";
    }
  }

  var empty = null;
  if (cards.length === 0) {
    empty = <p className="px-1 py-2 text-sm leading-snug text-muted">{step.empty}</p>;
  }

  return (
    <section
      ref={drop.setNodeRef}
      aria-label={step.label}
      className={"flex min-h-36 grow flex-col rounded-2xl border p-2.5 transition-colors duration-150 " + look}
    >
      <h2 className="flex items-baseline justify-between gap-2 px-1 pt-0.5 pb-2.5 font-sans text-sm font-medium tracking-normal">
        {step.label}
        <span className="text-muted tabular-nums">{cards.length}</span>
      </h2>
      <ul className="flex flex-col gap-2.5">{cards}</ul>
      {empty}
    </section>
  );
}

export default function Board(props) {
  var reduce = useReducedMotion();

  // The card you are dragging right now
  var movingState = useState(null);
  var moving = movingState[0];
  var setMoving = movingState[1];

  // With a mouse, dragging starts after 6 pixels, so a normal click still opens the card.
  // With a finger, hold the card for a moment first, so you can still scroll.
  var sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } })
  );

  function findEntry(id) {
    for (var i = 0; i < props.entries.length; i++) {
      if (props.entries[i]._id === id) {
        return props.entries[i];
      }
    }
    return null;
  }

  function handleStart(event) {
    setMoving(findEntry(event.active.id));
  }

  function handleEnd(event) {
    setMoving(null);
    var entry = findEntry(event.active.id);
    if (!entry || !event.over || event.over.id === entry.status) {
      return;
    }
    props.onMove(entry, event.over.id, event.over.rect);
  }

  function handleCancel() {
    setMoving(null);
  }

  var columns = [];
  for (var c = 0; c < COLUMNS.length; c++) {
    var steps = [];
    for (var s = 0; s < COLUMNS[c].length; s++) {
      var status = COLUMNS[c][s];
      var inside = [];
      for (var e = 0; e < props.entries.length; e++) {
        if (props.entries[e].status === status) {
          inside.push(props.entries[e]);
        }
      }
      steps.push(<Step key={status} status={status} entries={inside} now={props.now} onOpen={props.onOpen} />);
    }
    columns.push(
      <div key={COLUMNS[c][0]} className="flex min-w-0 flex-col gap-3">
        {steps}
      </div>
    );
  }

  var copy = null;
  if (moving) {
    copy = <BoardCard entry={moving} now={props.now} lifted={true} onOpen={props.onOpen} />;
  }

  var landing = { duration: 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };
  if (reduce) {
    landing = null;
  }

  // What screen readers hear
  function sayDrop(event) {
    if (!event.over) {
      return "The card went back.";
    }
    return "The card is now in " + stepFor(event.over.id).label + ".";
  }
  var announcements = {
    onDragStart: function () {
      return "You picked up a card.";
    },
    onDragOver: function (event) {
      if (event.over) {
        return "Over " + stepFor(event.over.id).label + ".";
      }
      return undefined;
    },
    onDragEnd: sayDrop,
    onDragCancel: function () {
      return "The card went back.";
    },
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={findColumn}
      onDragStart={handleStart}
      onDragEnd={handleEnd}
      onDragCancel={handleCancel}
      accessibility={{ announcements: announcements }}
    >
      <div className="grid min-h-[60vh] grid-cols-[repeat(5,minmax(0,1fr))] gap-3">{columns}</div>
      <DragOverlay dropAnimation={landing}>{copy}</DragOverlay>
    </DndContext>
  );
}
