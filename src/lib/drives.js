import { DAY, hasNoTime, showDayAndTime, toTime } from "@/lib/dates.js";
import { stepFor } from "@/lib/trackSteps.js";

// Turns one item from the server into the words a card shows.
// An item looks like this (see docs/api.md in the backend):
//   { _id, type, kind, company, role, ctc, stipend, location, deadline, eventDate,
//     eligibility: { minCgpa, maxBacklogs, branches, batches }, applyLink, postedAt,
//     myEligibility: { status, reasons }, myTracking }

var TYPE_WORDS = { internship: "Internship", placement: "Placement", other: "" };
var KIND_WORDS = {
  registration: "registration",
  test: "test",
  interview: "interview",
  shortlist: "shortlist",
  result: "result",
  info: "news",
};

function startWithCapital(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// "Internship registration", "Placement test", "Shortlist"
export function kindWords(item) {
  var kind = KIND_WORDS[item.kind] || "news";
  var type = TYPE_WORDS[item.type] || "";
  if (type === "") {
    return startWithCapital(kind);
  }
  return type + " " + kind;
}

export function companyName(item) {
  return item.company || "Placement office";
}

export function firstLetter(item) {
  return companyName(item).charAt(0).toUpperCase();
}

// ---------- when ----------

// What happens next on this card? Returns null when the mail gave no date at all, otherwise:
//   at        the time (milliseconds)
//   name      what it is: "Last day", "Test", "Interview"
//   prefix    words for a countdown: "closes in", "test in"
//   over      true when it already happened
//   overText  what to say then: "Closed" or "Done"
//   before, after   the start of a line with the date (see momentLine below)
export function nextMoment(item, now) {
  var closes = toTime(item.deadline);
  var event = toTime(item.eventDate);

  var closing = null;
  if (closes > 0) {
    closing = {
      at: closes,
      name: "Last day",
      prefix: "closes in",
      over: closes <= now,
      overText: "Closed",
      before: "Closes",
      after: "Closed",
    };
  }

  var happening = null;
  if (event > 0) {
    // A test day without a time lasts until the end of that day
    var end = event;
    if (hasNoTime(event)) {
      end = event + DAY;
    }
    happening = {
      at: event,
      name: "Date",
      prefix: "starts in",
      over: end <= now,
      overText: "Done",
      before: "On",
      after: "Was on",
    };
    if (item.kind === "test") {
      happening.name = "Test";
      happening.prefix = "test in";
      happening.before = "Test on";
      happening.after = "Test was on";
    }
    if (item.kind === "interview") {
      happening.name = "Interview";
      happening.prefix = "interview in";
      happening.before = "Interview on";
      happening.after = "Interview was on";
    }
  }

  if (!closing) {
    return happening;
  }
  if (!happening) {
    return closing;
  }

  // Both dates: the next one that is still ahead. If both are over, the last date to apply.
  if (closing.over && happening.over) {
    return closing;
  }
  if (closing.over) {
    return happening;
  }
  if (happening.over) {
    return closing;
  }
  if (closing.at <= happening.at) {
    return closing;
  }
  return happening;
}

// "Closes Thu 24 Dec, 11:59 PM", "Test was on Sat 11 Jul, 7:00 PM"
export function momentLine(moment) {
  if (moment.over) {
    return moment.after + " " + showDayAndTime(moment.at);
  }
  return moment.before + " " + showDayAndTime(moment.at);
}

// Can someone still fill in the form?
export function isOpen(item, now) {
  if (item.kind !== "registration") {
    return false;
  }
  var closes = toTime(item.deadline);
  return closes === 0 || closes > now;
}

// ---------- the small grey facts ----------

export function branchWords(branches) {
  if (branches.indexOf("All") !== -1) {
    return "All branches";
  }
  if (branches.length > 3) {
    return branches.length + " branches";
  }
  return branches.join(", ");
}

// Pay, place, branches, CGPA. At most four, so the card stays small.
export function cardFacts(item) {
  var rules = item.eligibility || {};
  var facts = [];
  if (item.ctc) {
    facts.push(item.ctc);
  }
  if (item.stipend) {
    facts.push(item.stipend);
  }
  if (item.location) {
    facts.push(item.location);
  }
  if (rules.branches && rules.branches.length > 0) {
    facts.push(branchWords(rules.branches));
  }
  if (rules.minCgpa) {
    facts.push("CGPA " + rules.minCgpa + "+");
  }
  return facts.slice(0, 4);
}

// ---------- can I apply? ----------

// The first rule you don't meet, in a few words.
// When the mail names no branch or batch, the server looks at who got the mail.
export function failWords(item) {
  var rules = item.eligibility || {};
  var branches = rules.branches || [];
  var batches = rules.batches || [];
  var reasons = item.myEligibility.reasons;
  for (var i = 0; i < reasons.length; i++) {
    if (reasons[i].result !== "fail") {
      continue;
    }
    if (reasons[i].rule === "cgpa") {
      return "Needs CGPA " + rules.minCgpa;
    }
    if (reasons[i].rule === "batch") {
      if (batches.length === 0) {
        return "Not sent to your batch";
      }
      return "Only for the " + batches.join(", ") + " batch";
    }
    if (reasons[i].rule === "branch") {
      if (branches.length === 0) {
        return "Not sent to your branch";
      }
      return "Only for " + branchWords(branches);
    }
    if (rules.maxBacklogs === 0) {
      return "No backlogs allowed";
    }
    return "At most " + rules.maxBacklogs + " backlogs";
  }
  return "Not for you";
}

// What is missing in your profile, in a few words
export function missingWords(item) {
  var names = { cgpa: "CGPA", batch: "batch", branch: "branch", backlogs: "backlogs" };
  var missing = [];
  var reasons = item.myEligibility.reasons;
  for (var i = 0; i < reasons.length; i++) {
    if (reasons[i].result === "unknown") {
      missing.push(names[reasons[i].rule]);
    }
  }
  if (missing.length === 1) {
    return "Add your " + missing[0] + " to check";
  }
  return "Fill in your profile to check";
}

// ---------- the tracker ----------

// "Tracked", or how far you are: "Applied", "Shortlisted", ...
export function trackWords(item) {
  if (!item.myTracking) {
    return "Tracked";
  }
  return stepFor(item.myTracking.status).button;
}

// ---------- the link to apply ----------

// Only real web links. Anything else in a mail (or a trick like "javascript:") is ignored.
export function safeLink(text) {
  if (!text) {
    return "";
  }
  try {
    var url = new URL(text);
    if (url.protocol === "https:" || url.protocol === "http:") {
      return url.href;
    }
  } catch (err) {
    // not a link
  }
  return "";
}

// "https://forms.gle/abc" -> "forms.gle"
export function siteName(link) {
  var host = new URL(link).hostname;
  if (host.indexOf("www.") === 0) {
    return host.slice(4);
  }
  return host;
}
