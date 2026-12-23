import BigCountdown from "./BigCountdown.jsx";
import { showDayAndTime } from "@/lib/dates.js";

// "Closes in", the time that is left in big numbers, and the date.
//   moment   from nextMoment() in lib/drives.js
//   now
export default function WhenBlock(props) {
  var moment = props.moment;

  var above = moment.prefix;
  if (moment.over || moment.at <= props.now) {
    above = moment.name;
  }

  return (
    <>
      <p className="text-sm text-muted first-letter:uppercase">{above}</p>
      <BigCountdown moment={moment} className="mt-1.5 text-4xl sm:text-5xl" />
      <p className="mt-2.5 text-sm text-muted">{showDayAndTime(moment.at)}</p>
    </>
  );
}
