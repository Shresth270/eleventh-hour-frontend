import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useToast } from "@/context/ToastContext.jsx";
import { useTracker } from "@/context/TrackerContext.jsx";
import Button from "@/components/ui/Button.jsx";
import Sheet from "@/components/ui/Sheet.jsx";
import FeedMessage from "@/components/feed/FeedMessage.jsx";
import LetterTile from "@/components/feed/LetterTile.jsx";
import WhenChip from "@/components/feed/WhenChip.jsx";
import Board from "@/components/tracker/Board.jsx";
import StepList from "@/components/tracker/StepList.jsx";
import TrackingEditor from "@/components/tracker/TrackingEditor.jsx";
import { celebrate } from "@/lib/confetti.js";
import { companyName, kindWords, nextMoment } from "@/lib/drives.js";
import { toTime } from "@/lib/dates.js";
import useNow from "@/lib/useNow.js";
import usePageTitle from "@/lib/usePageTitle.js";
import useWide from "@/lib/useWide.js";

// The tracker: every card you saved, and how far you are with it.
// Wide screens get a board to drag cards on, phones get one step at a time.
// Pressing a card opens a panel with its step, a reminder and your notes.

// What happens soonest comes first. Cards with nothing ahead go to the end, the last changed one first.
function sortEntries(entries, now) {
  function aheadOf(entry) {
    if (!entry.opportunity) {
      return 0;
    }
    var moment = nextMoment(entry.opportunity, now);
    if (!moment || moment.over) {
      return 0;
    }
    return moment.at;
  }

  var sorted = entries.slice();
  sorted.sort(function (a, b) {
    var aheadA = aheadOf(a);
    var aheadB = aheadOf(b);
    if (aheadA && aheadB) {
      return aheadA - aheadB;
    }
    if (aheadA) {
      return -1;
    }
    if (aheadB) {
      return 1;
    }
    return toTime(b.updatedAt) - toTime(a.updatedAt);
  });
  return sorted;
}

// The inside of the panel
function EntryPanel(props) {
  var entry = props.entry;
  var item = entry.opportunity;

  if (!item) {
    return <p className="text-muted">The mail behind this card was taken away, so there is nothing left to show. You can remove it.</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start gap-3">
        <LetterTile item={item} />
        <div className="min-w-0">
          <p className="text-muted">{kindWords(item)}</p>
          <div className="mt-1.5">
            <WhenChip moment={nextMoment(item, props.now)} now={props.now} />
          </div>
        </div>
      </div>
      <Link
        to={"/app/feed/" + item._id}
        className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-signal-text underline-offset-4 hover:underline"
      >
        Open the whole card
        <ArrowRight size={15} aria-hidden="true" />
      </Link>
      <TrackingEditor entry={entry} item={item} onChange={props.onChange} />
    </div>
  );
}

export default function Tracker() {
  usePageTitle("Tracker");

  var tracker = useTracker();
  var showToast = useToast();
  var now = useNow(true, 30 * 1000);
  var wide = useWide();

  // The card in the side panel
  var openIdState = useState("");
  var openId = openIdState[0];
  var setOpenId = openIdState[1];

  // "Remove" asks once before it removes
  var askingState = useState(false);
  var asking = askingState[0];
  var setAsking = askingState[1];

  // Load again on every visit. If we already have the cards, they stay on the screen meanwhile.
  useEffect(function () {
    tracker.load();
  }, []);

  function handleOpen(entry) {
    setAsking(false);
    setOpenId(entry._id);
  }

  function handleClose() {
    setOpenId("");
  }

  async function moveTo(entry, status, place) {
    if (status === "offered") {
      celebrate(place);
      showToast("You got an offer! Well done.");
    }
    return tracker.change(entry, { status: status });
  }

  function handlePanelChange(changes) {
    if (changes.status) {
      return moveTo(opened, changes.status, null);
    }
    return tracker.change(opened, changes);
  }

  async function handleRemove() {
    if (!asking) {
      setAsking(true);
      return;
    }
    var entry = opened;
    setOpenId("");
    setAsking(false);
    await tracker.remove(entry);
  }

  // ---------- what you see ----------

  if (tracker.error && !tracker.entries) {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="font-display text-3xl font-semibold">Your tracker</h1>
        <FeedMessage title="We couldn't load your tracker" text={tracker.error}>
          <Button onClick={tracker.load}>Try again</Button>
        </FeedMessage>
      </div>
    );
  }

  if (!tracker.entries) {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="font-display text-3xl font-semibold">Your tracker</h1>
        <div role="status" className="grid grid-cols-1 gap-3 lg:grid-cols-5">
          <span className="sr-only">Loading your tracker</span>
          <div className="skeleton h-40 rounded-2xl" />
          <div className="skeleton h-40 rounded-2xl" />
          <div className="skeleton hidden h-40 rounded-2xl lg:block" />
          <div className="skeleton hidden h-40 rounded-2xl lg:block" />
          <div className="skeleton hidden h-40 rounded-2xl lg:block" />
        </div>
      </div>
    );
  }

  if (tracker.entries.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="font-display text-3xl font-semibold">Your tracker</h1>
        <FeedMessage title="Nothing here yet" text="See a card you like? Press Track on it, and it shows up here.">
          <Button to="/app/feed">Go to the feed</Button>
        </FeedMessage>
      </div>
    );
  }

  var entries = sortEntries(tracker.entries, now);

  var opened = null;
  for (var i = 0; i < entries.length; i++) {
    if (entries[i]._id === openId) {
      opened = entries[i];
    }
  }

  var help = "Press a card to move it, or to write a note.";
  var view = <StepList entries={entries} now={now} onOpen={handleOpen} />;
  if (wide) {
    help = "Something happened? Drag the card to the next step. Press a card to write a note.";
    view = <Board entries={entries} now={now} onOpen={handleOpen} onMove={moveTo} />;
  }

  var panelTitle = "Card";
  var panel = null;
  if (opened) {
    if (opened.opportunity) {
      panelTitle = companyName(opened.opportunity);
    }
    panel = <EntryPanel key={opened._id} entry={opened} now={now} onChange={handlePanelChange} />;
  }

  var removeText = "Take it out of my tracker";
  if (asking) {
    removeText = "Sure? Your notes go too. Press again.";
  }

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="font-display text-3xl font-semibold">Your tracker</h1>
        <p className="mt-1 text-muted">{help}</p>
      </header>
      {view}
      <Sheet
        open={opened !== null}
        onClose={handleClose}
        title={panelTitle}
        footer={
          <Button variant="outline" onClick={handleRemove} className="w-full">
            {removeText}
          </Button>
        }
      >
        {panel}
      </Sheet>
    </div>
  );
}
