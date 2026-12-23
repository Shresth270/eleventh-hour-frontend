import InteractiveCard from "@/components/ui/InteractiveCard.jsx";
import TrackButton from "@/components/ui/TrackButton.jsx";
import CardLink from "./CardLink.jsx";
import EligibilityChip from "./EligibilityChip.jsx";
import FactChips from "./FactChips.jsx";
import LetterTile from "./LetterTile.jsx";
import WhenChip from "./WhenChip.jsx";
import { cardFacts, companyName, kindWords, momentLine, nextMoment, trackWords } from "@/lib/drives.js";
import { showAgo, toTime } from "@/lib/dates.js";

// One card in the feed.
//   item             from the server
//   now              the time right now
//   showMailDate     true = also say when the mail came (the "Newest" list)
//   onOpen(item)     the card was pressed
//   onTrack(item)    the Track button was pressed
export default function DriveCard(props) {
  var item = props.item;
  var moment = nextMoment(item, props.now);

  // "Closes Thu 24 Dec, 11:59 PM" and "Mail came yesterday"
  var lines = [];
  if (moment) {
    lines.push(
      <p key="when" className="text-sm text-muted">
        {momentLine(moment)}
      </p>
    );
  }
  if (props.showMailDate) {
    lines.push(
      <p key="mail" className="text-sm text-muted">
        Mail came {showAgo(toTime(item.postedAt), props.now)}
      </p>
    );
  }

  var role = null;
  if (item.role) {
    role = <p className="truncate text-sm">{item.role}</p>;
  }

  function handleTrack() {
    props.onTrack(item);
  }

  return (
    <article id={"card-" + item._id} className="h-full">
      <InteractiveCard morph="box" tilt={3} className="h-full p-4 sm:p-5">
        <div className="flex h-full flex-col gap-3">
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2.5">
            <div className="flex min-w-0 grow basis-44 items-start gap-3">
              <LetterTile item={item} />
              <div className="min-w-0">
                <CardLink item={item} onOpen={props.onOpen} className="text-base" />
                <p className="mt-0.5 text-sm text-muted">{kindWords(item)}</p>
              </div>
            </div>
            <WhenChip moment={moment} now={props.now} />
          </div>

          <div className="flex flex-col gap-0.5">
            {role}
            {lines}
          </div>

          <FactChips facts={cardFacts(item)} />

          <div className="mt-auto flex items-center justify-between gap-3 pt-1">
            <EligibilityChip item={item} now={props.now} />
            {/* z-10 keeps the button above the link that covers the card */}
            <div className="relative z-10 shrink-0">
              <TrackButton
                tracked={Boolean(item.myTracking)}
                words={trackWords(item)}
                ask={true}
                onClick={handleTrack}
                name={companyName(item)}
              />
            </div>
          </div>
        </div>
      </InteractiveCard>
    </article>
  );
}
