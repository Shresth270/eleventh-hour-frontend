import { isBranch } from "@/lib/branches.js";

// Everything the profile page needs to know about the fields: the rules, and what is still missing.
// The rules are the same as in the backend (utils/profileInput.js).

export var FIRST_BATCH = 2024;
export var LAST_BATCH = 2032;
export var MAX_SKILLS = 30;
export var MAX_SKILL_LETTERS = 40;

// The user from the server -> texts for the boxes
export function toForm(user) {
  // A branch that is not on the list any more has to be picked again
  var branch = "";
  if (isBranch(user.branch)) {
    branch = user.branch;
  }
  return {
    name: user.name,
    regNo: user.regNo,
    branch: branch,
    batch: textOf(user.batch),
    cgpa: textOf(user.cgpa),
    activeBacklogs: textOf(user.activeBacklogs),
    tenthPercent: textOf(user.tenthPercent),
    twelfthPercent: textOf(user.twelfthPercent),
  };
}

function textOf(number) {
  if (number === null || number === undefined) {
    return "";
  }
  return String(number);
}

// "8,4" is what some keyboards type for 8.4
function readNumber(text) {
  return Number(text.trim().replace(",", "."));
}

// Checks one box. Returns { problem, value }: "problem" is a message or "", "value" is what the server gets.
// An empty box is fine: it clears the field (null).
export function checkField(name, text) {
  var clean = text.trim();

  if (name === "name") {
    var fullName = clean.replace(/\s+/g, " ");
    if (fullName.length < 2 || fullName.length > 60) {
      return { problem: "Tell us your name.", value: null };
    }
    return { problem: "", value: fullName };
  }

  if (clean === "") {
    // Backlogs can't be empty: no backlogs is 0
    if (name === "activeBacklogs") {
      return { problem: "", value: 0 };
    }
    return { problem: "", value: null };
  }

  if (name === "regNo") {
    var regNo = clean.toUpperCase();
    if (!/^[0-9]{2}[A-Z]{3}[0-9]{4}$/.test(regNo)) {
      return { problem: "It looks like this: 24BIT0123", value: null };
    }
    return { problem: "", value: regNo };
  }

  if (name === "branch") {
    return { problem: "", value: clean };
  }

  var number = readNumber(clean);
  if (name === "batch") {
    return { problem: "", value: number };
  }
  if (name === "cgpa") {
    if (isNaN(number) || number < 0 || number > 10) {
      return { problem: "A CGPA is between 0 and 10, for example 8.4", value: null };
    }
    return { problem: "", value: number };
  }
  if (name === "activeBacklogs") {
    if (isNaN(number) || Math.floor(number) !== number || number < 0 || number > 20) {
      return { problem: "Type a whole number, for example 0", value: null };
    }
    return { problem: "", value: number };
  }
  // tenthPercent and twelfthPercent
  if (isNaN(number) || number < 0 || number > 100) {
    return { problem: "Marks are between 0 and 100, for example 91.5", value: null };
  }
  return { problem: "", value: number };
}

// How full is the profile? The most useful things come first, so "next" is always the best thing to add.
//   part    0 to 1
//   next    what to add next, or "" when nothing is missing
//   needed  true when the cards need that thing to say "You can apply"
// Backlogs are not counted: the server says 0 for everyone who never filled it in.
export function howFull(user) {
  var things = [
    { name: "your CGPA", filled: user.cgpa !== null, needed: true },
    { name: "your branch", filled: isBranch(user.branch), needed: true },
    { name: "your batch", filled: user.batch !== null, needed: true },
    { name: "your register number", filled: user.regNo !== "", needed: false },
    { name: "your 12th marks", filled: user.twelfthPercent !== null, needed: false },
    { name: "your 10th marks", filled: user.tenthPercent !== null, needed: false },
    { name: "a skill", filled: user.skills.length > 0, needed: false },
  ];
  var done = 0;
  var next = "";
  var needed = false;
  for (var i = 0; i < things.length; i++) {
    if (things[i].filled) {
      done = done + 1;
    } else if (next === "") {
      next = things[i].name;
      needed = things[i].needed;
    }
  }
  return { part: done / things.length, next: next, needed: needed };
}
