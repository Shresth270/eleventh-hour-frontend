import DriveCard from "./DriveCard.jsx";
import { daysFromToday, toTime } from "@/lib/dates.js";

// The cards of the feed, under headings that say how soon:
//   Coming up:  Today, Tomorrow, Next 7 days, Later
//   Newest:     Today, Yesterday, Last 7 days, Older
//   items       from the server, already in the right order
//   view        "upcoming" or "latest" (the server says which one it sent)
//   now, onOpen, onTrack

function headingFor(item, view, now) {
  var days;
  if (view === "upcoming") {
    days = daysFromToday(toTime(item.nextDate), now);
    if (days <= 0) {
      return "Today";
    }
    if (days === 1) {
      return "Tomorrow";
    }
    if (days <= 7) {
      return "Next 7 days";
    }
    return "Later";
  }

  days = -daysFromToday(toTime(item.postedAt), now);
  if (days <= 0) {
    return "Today";
  }
  if (days === 1) {
    return "Yesterday";
  }
  if (days <= 7) {
    return "Last 7 days";
  }
  return "Older";
}

export default function CardGroups(props) {
  // Put cards with the same heading together
  var groups = [];
  for (var i = 0; i < props.items.length; i++) {
    var heading = headingFor(props.items[i], props.view, props.now);
    var last = groups[groups.length - 1];
    if (!last || last.heading !== heading) {
      last = { heading: heading, items: [] };
      groups.push(last);
    }
    last.items.push(props.items[i]);
  }

  var sections = [];
  for (var g = 0; g < groups.length; g++) {
    var cards = [];
    for (var c = 0; c < groups[g].items.length; c++) {
      cards.push(
        <DriveCard
          key={groups[g].items[c]._id}
          item={groups[g].items[c]}
          now={props.now}
          showMailDate={props.view === "latest"}
          onOpen={props.onOpen}
          onTrack={props.onTrack}
        />
      );
    }
    sections.push(
      <section key={groups[g].heading} aria-label={groups[g].heading}>
        <h2 className="font-display text-lg font-semibold">{groups[g].heading}</h2>
        <div className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-2">{cards}</div>
      </section>
    );
  }

  return <div className="flex flex-col gap-9">{sections}</div>;
}
