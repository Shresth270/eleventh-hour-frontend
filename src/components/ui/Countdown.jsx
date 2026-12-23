import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import Chip from "./Chip.jsx";
import RollingText from "./RollingText.jsx";

// A chip that counts down to a time, for example "closes in 2d 04:13:07".
//   target    the time it counts to (milliseconds, like Date.getTime())
//   prefix    words before the time (default "closes in")
//   overText  what to show when the time has passed (default "Closed")
//   live      true = show seconds and tick every second; false = "5d 2h", updates every 30 s
//   urgentMs  under this much time left the chip turns amber with a pulsing dot (default 3 days)

var MINUTE = 60 * 1000;
var HOUR = 60 * MINUTE;
var DAY = 24 * HOUR;

function twoDigits(number) {
  if (number < 10) {
    return "0" + number;
  }
  return String(number);
}

export function formatTimeLeft(ms, live) {
  var days = Math.floor(ms / DAY);
  var hours = Math.floor((ms % DAY) / HOUR);
  var minutes = Math.floor((ms % HOUR) / MINUTE);
  var seconds = Math.floor((ms % MINUTE) / 1000);

  if (live) {
    var clock = twoDigits(hours) + ":" + twoDigits(minutes) + ":" + twoDigits(seconds);
    if (days > 0) {
      return days + "d " + clock;
    }
    return clock;
  }

  if (days > 0) {
    return days + "d " + hours + "h";
  }
  if (hours > 0) {
    return hours + "h " + minutes + "m";
  }
  return Math.max(minutes, 1) + "m";
}

export default function Countdown(props) {
  var prefix = props.prefix === undefined ? "closes in" : props.prefix;
  var urgentMs = props.urgentMs || 3 * DAY;

  var nowState = useState(Date.now());
  var now = nowState[0];
  var setNow = nowState[1];

  useEffect(
    function () {
      var id = setInterval(
        function () {
          setNow(Date.now());
        },
        props.live ? 1000 : 30000
      );
      return function () {
        clearInterval(id);
      };
    },
    [props.live]
  );

  var left = props.target - now;
  if (left <= 0) {
    return <Chip className={props.className}>{props.overText || "Closed"}</Chip>;
  }

  var urgent = left < urgentMs;
  var text = formatTimeLeft(left, props.live);

  var marker;
  if (urgent) {
    marker = (
      <span className="relative flex size-2" aria-hidden="true">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-amber opacity-60" />
        <span className="relative inline-flex size-2 rounded-full bg-amber" />
      </span>
    );
  } else {
    marker = <Clock size={12} aria-hidden="true" />;
  }

  return (
    <Chip tone={urgent ? "amber" : "plain"} className={props.className}>
      {marker}
      <span className="sr-only">{prefix + " " + text}</span>
      <span aria-hidden="true" className="inline-flex items-center">
        {prefix ? prefix + " " : ""}
        <RollingText text={text} />
      </span>
    </Chip>
  );
}
