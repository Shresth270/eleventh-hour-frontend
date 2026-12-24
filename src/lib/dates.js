// Dates in simple words.
// Every date in the mails is India time, so we always show India time,
// even on a laptop that is set to another country.

var MINUTE = 60 * 1000;
var HOUR = 60 * MINUTE;
export var DAY = 24 * HOUR;
var INDIA_AHEAD = 330 * MINUTE; // India is 5 hours 30 minutes ahead of UTC

var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// "2026-12-24T18:29:00.000Z" -> milliseconds. No date, or a broken one -> 0.
export function toTime(value) {
  if (!value) {
    return 0;
  }
  var time = new Date(value).getTime();
  if (isNaN(time)) {
    return 0;
  }
  return time;
}

// A date moved to India's clock. Read it only with the getUTC... functions.
function onIndiaClock(time) {
  return new Date(time + INDIA_AHEAD);
}

// Some mails give a day but no time. The backend saves those as midnight.
export function hasNoTime(time) {
  return (time + INDIA_AHEAD) % DAY === 0;
}

// "Thu 24 Dec". Dates more than half a year away also get the year.
export function showDay(time) {
  var date = onIndiaClock(time);
  var text = DAYS[date.getUTCDay()] + " " + date.getUTCDate() + " " + MONTHS[date.getUTCMonth()];
  if (Math.abs(time - Date.now()) > 180 * DAY) {
    text = text + " " + date.getUTCFullYear();
  }
  return text;
}

// "11:59 PM"
export function showTime(time) {
  var date = onIndiaClock(time);
  var hours = date.getUTCHours();
  var minutes = date.getUTCMinutes();
  var half = "AM";
  if (hours >= 12) {
    half = "PM";
  }
  hours = hours % 12;
  if (hours === 0) {
    hours = 12;
  }
  if (minutes < 10) {
    minutes = "0" + minutes;
  }
  return hours + ":" + minutes + " " + half;
}

// "Thu 24 Dec, 11:59 PM", or only the day when the mail gave no time.
//   exact   true = always show the time (for times you picked yourself, midnight is a real time)
export function showDayAndTime(time, exact) {
  if (hasNoTime(time) && !exact) {
    return showDay(time);
  }
  return showDay(time) + ", " + showTime(time);
}

// 0 = today, 1 = tomorrow, -1 = yesterday
export function daysFromToday(time, now) {
  var that = Math.floor((time + INDIA_AHEAD) / DAY);
  var today = Math.floor((now + INDIA_AHEAD) / DAY);
  return that - today;
}

// "today", "yesterday", "5 days ago", "Thu 12 Nov"
export function showAgo(time, now) {
  var days = -daysFromToday(time, now);
  if (days <= 0) {
    return "today";
  }
  if (days === 1) {
    return "yesterday";
  }
  if (days <= 13) {
    return days + " days ago";
  }
  return "on " + showDay(time);
}

// "Mail came yesterday". Empty when we don't know (the mail was deleted).
export function mailCame(value, now) {
  var time = toTime(value);
  if (time === 0) {
    return "";
  }
  return "Mail came " + showAgo(time, now);
}

// ---------- times you pick yourself ----------

function twoDigits(number) {
  if (number < 10) {
    return "0" + number;
  }
  return String(number);
}

// For <input type="datetime-local">, which wants "2026-12-24T09:00"
export function toIndiaInput(time) {
  var date = onIndiaClock(time);
  return (
    date.getUTCFullYear() +
    "-" +
    twoDigits(date.getUTCMonth() + 1) +
    "-" +
    twoDigits(date.getUTCDate()) +
    "T" +
    twoDigits(date.getUTCHours()) +
    ":" +
    twoDigits(date.getUTCMinutes())
  );
}

// And back: "2026-12-24T09:00" on an Indian clock -> milliseconds. Empty or broken -> 0.
export function fromIndiaInput(text) {
  if (!text) {
    return 0;
  }
  return toTime(text.slice(0, 16) + ":00+05:30");
}

// Tomorrow at 9 in the morning: tomorrowAt(9, now)
export function tomorrowAt(hour, now) {
  var today = Math.floor((now + INDIA_AHEAD) / DAY);
  return (today + 1) * DAY + hour * HOUR - INDIA_AHEAD;
}
