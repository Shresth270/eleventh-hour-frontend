import RollingText from "@/components/ui/RollingText.jsx";
import { formatTimeLeft } from "@/components/ui/Countdown.jsx";
import useNow from "@/lib/useNow.js";
import { DAY } from "@/lib/dates.js";

// The time that is left, in big rolling numbers: "2d 04:13:07".
// Turns amber when less than 3 days are left.
//   moment      from nextMoment() in lib/drives.js
//   className   text size
export default function BigCountdown(props) {
  var moment = props.moment;
  var now = useNow(!moment.over);
  var left = moment.at - now;

  var colour = "";
  if (!moment.over && left < 3 * DAY) {
    colour = "text-amber-text ";
  }

  var text;
  if (moment.over) {
    text = moment.overText;
  } else if (left <= 0) {
    text = "Today";
  } else {
    text = formatTimeLeft(left, true);
  }

  // Words don't roll, numbers do
  if (moment.over || left <= 0) {
    return <p className={"font-display leading-none font-semibold " + colour + props.className}>{text}</p>;
  }
  return (
    <p className={"font-display leading-none font-semibold tracking-tight " + colour + props.className}>
      <span className="sr-only">{text}</span>
      <RollingText text={text} />
    </p>
  );
}
