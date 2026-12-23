import InteractiveCard from "@/components/ui/InteractiveCard.jsx";
import TrackButton from "@/components/ui/TrackButton.jsx";
import CardLink from "./CardLink.jsx";
import EligibilityChip from "./EligibilityChip.jsx";
import FactChips from "./FactChips.jsx";
import LetterTile from "./LetterTile.jsx";
import WhenBlock from "./WhenBlock.jsx";
import { cardFacts, companyName, kindWords, nextMoment, trackWords } from "@/lib/drives.js";

// The first card of the feed, drawn large: the next thing that closes, with the time ticking down.
//   item, now, onOpen(item), onTrack(item)   the same as DriveCard
export default function NextUpCard(props) {
  var item = props.item;
  var moment = nextMoment(item, props.now);

  function handleTrack() {
    props.onTrack(item);
  }

  var role = null;
  if (item.role) {
    role = <p className="mt-4 line-clamp-2">{item.role}</p>;
  }

  // On phones the time comes first, on wide screens it stands on the right
  var when = null;
  if (moment) {
    when = (
      <div className="order-first border-b border-line pb-5 md:order-none md:border-b-0 md:border-l md:pb-0 md:pl-8">
        <WhenBlock moment={moment} now={props.now} />
      </div>
    );
  }

  return (
    <article id={"card-" + item._id}>
      <InteractiveCard morph="box" tilt={2} className="p-4 sm:p-5 md:p-7">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-8">
          <div className="min-w-0">
            <div className="flex items-start gap-3">
              <LetterTile item={item} />
              <div className="min-w-0">
                <CardLink item={item} onOpen={props.onOpen} className="text-xl sm:text-2xl" />
                <p className="mt-0.5 text-sm text-muted">{kindWords(item)}</p>
              </div>
            </div>
            {role}
            <div className="mt-3">
              <FactChips facts={cardFacts(item)} />
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div className="relative z-10">
                <TrackButton
                  tracked={Boolean(item.myTracking)}
                  words={trackWords(item)}
                  ask={true}
                  onClick={handleTrack}
                  name={companyName(item)}
                />
              </div>
              <EligibilityChip item={item} now={props.now} />
            </div>
          </div>
          {when}
        </div>
      </InteractiveCard>
    </article>
  );
}
