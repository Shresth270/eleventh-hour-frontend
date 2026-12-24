import { isBranch } from "@/lib/branches.js";
import { fromIndiaInput, toIndiaInput, toTime } from "@/lib/dates.js";
import { hasList } from "@/lib/lists.js";

// The admin's form for one card: what goes into the boxes, the rules, and what is sent to the server.
// The rules are the same as in the backend (utils/reviewInput.js).

export var KIND_OPTIONS = [
  { value: "registration", label: "Registration" },
  { value: "test", label: "Test" },
  { value: "interview", label: "Interview" },
  { value: "shortlist", label: "Shortlist" },
  { value: "result", label: "Result" },
  { value: "info", label: "News" },
];

export var TYPE_OPTIONS = [
  { value: "internship", label: "Internship" },
  { value: "placement", label: "Full-time job" },
  { value: "other", label: "Not clear" },
];

// Names of the fields, for messages like "Still empty: the last day"
export var FIELD_WORDS = {
  company: "the company",
  deadline: "the last day",
  eventDate: "the date",
  applyLink: "the link to apply",
};

// What a card must have before students can see it
export function neededFields(kind) {
  if (kind === "registration") {
    return ["company", "deadline", "applyLink"];
  }
  if (kind === "test" || kind === "interview") {
    return ["company", "eventDate"];
  }
  return ["company"];
}

function textOf(value) {
  if (value === null || value === undefined) {
    return "";
  }
  return String(value);
}

function dateOf(value) {
  var time = toTime(value);
  if (time === 0) {
    return "";
  }
  return toIndiaInput(time);
}

// An old card can still have a branch that is not on the list any more.
// The server refuses those when you save, so the buttons leave them out.
function knownBranches(list) {
  var known = [];
  for (var i = 0; i < list.length; i++) {
    if (list[i] === "All" || isBranch(list[i])) {
      known.push(list[i]);
    }
  }
  return known;
}

// The name of the date box
export function dayLabel(kind) {
  if (kind === "interview") {
    return "Day of the interview";
  }
  if (kind === "info") {
    return "When is it";
  }
  return "Day of the test";
}

// The students on the list, one on every line: "Asha Rao, 24BIT0123"
function namesOf(card) {
  var people = card.people || [];
  var lines = [];
  for (var i = 0; i < people.length; i++) {
    var parts = [];
    if (people[i].name) {
      parts.push(people[i].name);
    }
    if (people[i].regNo) {
      parts.push(people[i].regNo);
    }
    lines.push(parts.join(", "));
  }
  return lines.join("\n");
}

// "3 students", for the line under that box
export function countNames(text) {
  var lines = text.split("\n");
  var count = 0;
  for (var i = 0; i < lines.length; i++) {
    if (lines[i].trim() !== "") {
      count = count + 1;
    }
  }
  return count;
}

// The card from the server -> what the boxes show
export function toCardForm(card) {
  var rules = card.eligibility || {};
  return {
    kind: card.kind,
    type: card.type,
    company: textOf(card.company),
    role: textOf(card.role),
    deadline: dateOf(card.deadline),
    eventDate: dateOf(card.eventDate),
    applyLink: textOf(card.applyLink),
    ctc: textOf(card.ctc),
    stipend: textOf(card.stipend),
    location: textOf(card.location),
    mapLink: textOf(card.mapLink),
    names: namesOf(card),
    branches: knownBranches(rules.branches || []),
    batches: rules.batches || [],
    minCgpa: textOf(rules.minCgpa),
    maxBacklogs: textOf(rules.maxBacklogs),
    relatedKey: textOf(card.relatedKey),
  };
}

function sameList(a, b) {
  return a.slice().sort().join("|") === b.slice().sort().join("|");
}

// Compares the boxes with the saved card.
// Returns { problems, changes }: one message per wrong box, and only the fields that changed, ready for PATCH.
export function readCardForm(form, card) {
  var before = toCardForm(card);
  var problems = {};
  var changes = {};
  var rules = {};

  if (form.kind !== before.kind) {
    changes.kind = form.kind;
  }
  if (form.type !== before.type) {
    changes.type = form.type;
  }

  var company = form.company.trim();
  if (company !== before.company) {
    if (company === "") {
      problems.company = "A card needs a company name.";
    }
    changes.company = company;
  }

  var texts = ["role", "ctc", "stipend", "location", "relatedKey"];
  for (var i = 0; i < texts.length; i++) {
    var text = form[texts[i]].trim();
    if (text !== before[texts[i]]) {
      changes[texts[i]] = text;
    }
  }

  var link = form.applyLink.trim();
  if (link !== before.applyLink) {
    if (link !== "" && !/^https?:\/\/\S+$/i.test(link)) {
      problems.applyLink = "A link starts with https://";
    }
    changes.applyLink = link;
  }

  var map = form.mapLink.trim();
  if (map !== before.mapLink) {
    if (map !== "" && !/^https?:\/\/\S+$/i.test(map)) {
      problems.mapLink = "A link starts with https://";
    }
    changes.mapLink = map;
  }

  if (hasList(form) && form.names.trim() !== before.names) {
    changes.names = form.names.trim();
  }

  var dates = ["deadline", "eventDate"];
  for (var d = 0; d < dates.length; d++) {
    var name = dates[d];
    if (form[name] === before[name]) {
      continue;
    }
    if (form[name] === "") {
      changes[name] = null;
      continue;
    }
    var time = fromIndiaInput(form[name]);
    if (time === 0) {
      problems[name] = "Pick a day and a time.";
    } else {
      changes[name] = new Date(time).toISOString();
    }
  }

  if (!sameList(form.branches, before.branches)) {
    rules.branches = form.branches;
  }
  if (!sameList(form.batches, before.batches)) {
    rules.batches = form.batches;
  }

  var cgpa = form.minCgpa.trim().replace(",", ".");
  if (cgpa !== before.minCgpa) {
    var cgpaNumber = Number(cgpa);
    if (cgpa === "") {
      rules.minCgpa = null;
    } else if (isNaN(cgpaNumber) || cgpaNumber < 0 || cgpaNumber > 10) {
      problems.minCgpa = "Between 0 and 10, for example 7.5";
    } else {
      rules.minCgpa = cgpaNumber;
    }
  }

  var backlogs = form.maxBacklogs.trim();
  if (backlogs !== before.maxBacklogs) {
    var backlogNumber = Number(backlogs);
    if (backlogs === "") {
      rules.maxBacklogs = null;
    } else if (isNaN(backlogNumber) || Math.floor(backlogNumber) !== backlogNumber || backlogNumber < 0 || backlogNumber > 10) {
      problems.maxBacklogs = "A whole number, for example 0";
    } else {
      rules.maxBacklogs = backlogNumber;
    }
  }

  if (Object.keys(rules).length > 0) {
    changes.eligibility = rules;
  }
  return { problems: problems, changes: changes };
}

// ["deadline", "applyLink"] -> "the last day and the link to apply"
export function listWords(fields) {
  var words = [];
  for (var i = 0; i < fields.length; i++) {
    words.push(FIELD_WORDS[fields[i]] || fields[i]);
  }
  if (words.length <= 1) {
    return words.join("");
  }
  return words.slice(0, -1).join(", ") + " and " + words[words.length - 1];
}
