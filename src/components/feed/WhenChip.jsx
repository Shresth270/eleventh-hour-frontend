import Chip from "@/components/ui/Chip.jsx";
import Countdown from "@/components/ui/Countdown.jsx";
import { DAY } from "@/lib/dates.js";

// The small countdown on a card: "closes in 2d 4h", "test in 05:12:44", "Closed".
// Shows seconds when less than a day is left.
//   moment   from nextMoment() in lib/drives.js, or null when the mail gave no date
//   now
export default function WhenChip(props) {
  var moment = props.moment;
  if (!moment) {
    return null;
  }
  if (moment.over) {
    return <Chip>{moment.overText}</Chip>;
  }
  // A test today, and the mail did not say at what time
  if (moment.at <= props.now) {
    return <Chip tone="amber">Today</Chip>;
  }
  return (
    <Countdown
      target={moment.at}
      prefix={moment.prefix}
      overText={moment.overText}
      live={moment.at - props.now < DAY}
    />
  );
}
