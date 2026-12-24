import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import Button from "@/components/ui/Button.jsx";
import { MAX_SKILLS, MAX_SKILL_LETTERS } from "@/lib/profileForm.js";

// Your skills as small labels. Type one and press Enter (or a comma), press the x to take it away.
//   skills            a list of texts
//   onChange(list)    called with the whole new list

export default function SkillsBox(props) {
  var textState = useState("");
  var text = textState[0];
  var setText = textState[1];

  var problemState = useState("");
  var problem = problemState[0];
  var setProblem = problemState[1];

  // "React, Node.js" adds two at once. One we already have (in any spelling) is skipped.
  function add() {
    var pieces = text.split(",");
    var list = props.skills.slice();
    for (var i = 0; i < pieces.length; i++) {
      var skill = pieces[i].trim().replace(/\s+/g, " ");
      if (skill === "") {
        continue;
      }
      if (skill.length > MAX_SKILL_LETTERS) {
        setProblem("That one is too long. Use at most " + MAX_SKILL_LETTERS + " letters.");
        return;
      }
      if (!has(list, skill)) {
        list.push(skill);
      }
    }
    if (list.length > MAX_SKILLS) {
      setProblem("You can add " + MAX_SKILLS + " skills. Take one away first.");
      return;
    }
    setText("");
    setProblem("");
    if (list.length !== props.skills.length) {
      props.onChange(list);
    }
  }

  function has(list, skill) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].toLowerCase() === skill.toLowerCase()) {
        return true;
      }
    }
    return false;
  }

  function makeRemove(skill) {
    return function () {
      var list = [];
      for (var i = 0; i < props.skills.length; i++) {
        if (props.skills[i] !== skill) {
          list.push(props.skills[i]);
        }
      }
      props.onChange(list);
    };
  }

  function handleChange(event) {
    setText(event.target.value);
    setProblem("");
  }

  function handleKey(event) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      add();
    }
  }

  var labels = [];
  for (var i = 0; i < props.skills.length; i++) {
    labels.push(
      <motion.li
        key={props.skills[i]}
        layout
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
        className="inline-flex h-9 max-w-full items-center gap-1 rounded-full border border-line bg-panel-hi pr-1 pl-3.5 text-sm font-medium"
      >
        <span className="truncate">{props.skills[i]}</span>
        <button
          type="button"
          onClick={makeRemove(props.skills[i])}
          aria-label={"Take away " + props.skills[i]}
          className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-panel hover:text-text"
        >
          <X size={14} aria-hidden="true" />
        </button>
      </motion.li>
    );
  }

  var note = "Press Enter after each one.";
  var noteColour = "text-muted";
  if (problem) {
    note = problem;
    noteColour = "text-rose-text";
  }

  return (
    <div>
      <div className="flex gap-2">
        <input
          type="text"
          value={text}
          onChange={handleChange}
          onKeyDown={handleKey}
          onBlur={add}
          enterKeyHint="enter"
          aria-label="Add a skill"
          placeholder="For example Python"
          autoComplete="off"
          className="h-12 w-full min-w-0 rounded-xl border border-line bg-night px-4 text-base transition-[border-color,box-shadow] duration-150 placeholder:text-muted/75 focus:border-signal-text focus:ring-4 focus:ring-signal/20 focus:outline-none"
        />
        <Button variant="outline" size="lg" onClick={add} className="max-sm:px-4">
          Add
        </Button>
      </div>
      <p className={"mt-1.5 text-sm " + noteColour}>{note}</p>
      <ul className="mt-3 flex flex-wrap gap-2 empty:hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          {labels}
        </AnimatePresence>
      </ul>
    </div>
  );
}
