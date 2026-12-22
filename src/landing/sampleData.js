// Made-up examples for the landing page. None of these are real companies or mails.
// Every date is worked out from today, so the examples never look old.

var MINUTE = 60 * 1000;
var HOUR = 60 * MINUTE;

var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// 11:59 PM, some days from today. The backend does the same for mails that give a date but no time.
function endOfDay(daysFromToday) {
  var date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  date.setHours(23, 59, 0, 0);
  return date;
}

function twoDigits(number) {
  if (number < 10) {
    return "0" + number;
  }
  return String(number);
}

var MERIDIAN_CLOSES = endOfDay(2);

export var SAMPLE_MAIL = {
  subject: "Re: Kind Attention!! Meridian Systems - Summer Internship Registration - 2028 Batch",
  from: "Placement office",
  time: "9:42 AM",
  // the way the mails write it, for example 25-12-2026
  lastDate:
    twoDigits(MERIDIAN_CLOSES.getDate()) +
    "-" +
    twoDigits(MERIDIAN_CLOSES.getMonth() + 1) +
    "-" +
    MERIDIAN_CLOSES.getFullYear(),
  // the way the app writes it, for example 25 Dec, 11:59 PM
  deadlineText: MERIDIAN_CLOSES.getDate() + " " + MONTHS[MERIDIAN_CLOSES.getMonth()] + ", 11:59 PM",
};

export var SAMPLE_CARDS = [
  {
    company: "Meridian Systems",
    initial: "M",
    kind: "Internship",
    closesAt: MERIDIAN_CLOSES.getTime(),
    live: true,
    chips: ["₹40,000 / month", "CSE, IT", "CGPA 7.5+", "No backlogs"],
    eligible: true,
  },
  {
    company: "Halden Robotics",
    initial: "H",
    kind: "Placement",
    closesAt: endOfDay(5).getTime(),
    live: false,
    chips: ["12 LPA", "CSE, IT, ECE", "CGPA 7.0+"],
    eligible: true,
  },
  {
    company: "Quillbase",
    initial: "Q",
    kind: "Placement",
    closesAt: endOfDay(9).getTime(),
    live: false,
    chips: ["18 LPA", "CSE", "CGPA 8.0+"],
    eligible: false,
    reason: "Needs 8.0 CGPA",
  },
];

// For the reminder example in "What you get"
export var SAMPLE_REMINDER_AT = Date.now() + 4 * HOUR + 59 * MINUTE + 42000;
