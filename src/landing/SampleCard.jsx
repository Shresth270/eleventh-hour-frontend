import { useState } from "react";
import { Check } from "lucide-react";
import Chip from "@/components/ui/Chip.jsx";
import Countdown from "@/components/ui/Countdown.jsx";
import InteractiveCard from "@/components/ui/InteractiveCard.jsx";
import TrackButton from "@/components/ui/TrackButton.jsx";

// What one opportunity looks like in the feed.
//   card     one object from SAMPLE_CARDS
//   compact  true = a shorter version without the Track button
//   still    true = no tilt (for cards that sit behind others)
export default function SampleCard(props) {
  var card = props.card;
  var compact = props.compact;

  var trackedState = useState(false);
  var tracked = trackedState[0];
  var setTracked = trackedState[1];

  var chips = card.chips;
  if (compact) {
    chips = chips.slice(0, 2);
  }

  var chipElements = [];
  for (var i = 0; i < chips.length; i++) {
    chipElements.push(<Chip key={chips[i]}>{chips[i]}</Chip>);
  }

  var eligibility;
  if (card.eligible) {
    eligibility = (
      <Chip tone="mint">
        <Check size={12} aria-hidden="true" />
        Eligible for you
      </Chip>
    );
  } else {
    eligibility = <Chip tone="rose">{card.reason}</Chip>;
  }

  function toggleTracked() {
    setTracked(!tracked);
  }

  return (
    <InteractiveCard still={props.still} className="p-4 sm:p-5">
      <div className="flex flex-wrap items-start gap-x-3 gap-y-2.5">
        <div className="flex min-w-0 grow basis-40 items-start gap-3">
          <div
            className="grid size-10 shrink-0 place-items-center rounded-xl bg-panel-hi font-display text-lg font-semibold text-signal-text"
            aria-hidden="true"
          >
            {card.initial}
          </div>
          <div className="min-w-0">
            <p className="font-display text-base leading-tight font-semibold">{card.company}</p>
            <p className="mt-0.5 text-sm text-muted">{compact ? card.kind : card.kind + " registration"}</p>
          </div>
        </div>
        <Countdown target={card.closesAt} live={card.live} />
      </div>

      <div className="mt-3.5 flex flex-wrap gap-1.5">{chipElements}</div>

      <div className="mt-4 flex items-center justify-between gap-3">
        {eligibility}
        {compact ? null : <TrackButton tracked={tracked} onClick={toggleTracked} />}
      </div>
    </InteractiveCard>
  );
}
