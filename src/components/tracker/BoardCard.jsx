import { BellRing, NotebookPen } from "lucide-react";
import LetterTile from "@/components/feed/LetterTile.jsx";
import WhenChip from "@/components/feed/WhenChip.jsx";
import { companyName, kindWords, nextMoment } from "@/lib/drives.js";
import { showDayAndTime, toTime } from "@/lib/dates.js";

// One card on the tracker board. Pressing it opens the side panel.
//   entry           from the tracker (see TrackerContext)
//   now
//   lifted          true = the copy that follows the mouse while you drag
//   onOpen(entry)

export default function BoardCard(props) {
  var entry = props.entry;
  var item = entry.opportunity;

  function handleOpen() {
    props.onOpen(entry);
  }

  var look = "border-line shadow-none hover:border-signal-text/50";
  if (props.lifted) {
    look = "rotate-2 cursor-grabbing border-signal-text/60 shadow-card";
  }

  // The admin deleted this card
  if (!item) {
    return (
      <div className={"relative rounded-xl border bg-panel p-3 " + look}>
        <button type="button" onClick={handleOpen} className="cursor-pointer text-left text-sm font-medium after:absolute after:inset-0">
          This card is gone
        </button>
        <p className="mt-1 text-sm text-muted">Its mail was taken away.</p>
      </div>
    );
  }

  var small = [];
  if (!entry.available) {
    small.push(
      <p key="gone" className="text-xs text-muted">
        Not in the feed any more
      </p>
    );
  }
  if (entry.reminderAt) {
    small.push(
      <p key="bell" className="flex items-center gap-1.5 text-xs text-muted">
        <BellRing size={13} className="shrink-0 text-amber-text" aria-hidden="true" />
        <span className="sr-only">Reminder: </span>
        {showDayAndTime(toTime(entry.reminderAt), true)}
      </p>
    );
  }
  if (entry.notes) {
    small.push(
      <p key="notes" className="flex w-full min-w-0 items-center gap-1.5 text-xs text-muted">
        <NotebookPen size={13} className="shrink-0" aria-hidden="true" />
        <span className="sr-only">Notes: </span>
        <span className="truncate">{entry.notes}</span>
      </p>
    );
  }

  return (
    <div className={"relative flex flex-col gap-2.5 rounded-xl border bg-panel p-3 transition-colors duration-150 " + look}>
      <div className="flex min-w-0 items-start gap-2.5">
        <LetterTile item={item} small={true} />
        <div className="min-w-0">
          <button
            type="button"
            onClick={handleOpen}
            className="line-clamp-2 cursor-pointer text-left font-display text-[0.9375rem] leading-tight font-semibold after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-signal-text"
          >
            {companyName(item)}
          </button>
          <p className="mt-0.5 text-xs text-muted">{kindWords(item)}</p>
        </div>
      </div>
      <div className="flex min-w-0 flex-col items-start gap-2 empty:hidden">
        <WhenChip moment={nextMoment(item, props.now)} now={props.now} />
        {small}
      </div>
    </div>
  );
}
