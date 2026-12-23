import Chip from "@/components/ui/Chip.jsx";

// The small grey facts on a card: pay, place, branches, CGPA. Long ones are cut with "...".
//   facts   a list of texts (see cardFacts in lib/drives.js)
export default function FactChips(props) {
  if (props.facts.length === 0) {
    return null;
  }
  var chips = [];
  for (var i = 0; i < props.facts.length; i++) {
    chips.push(
      <Chip key={i} className="max-w-full">
        <span className="max-w-56 truncate leading-[1.2]" title={props.facts[i]}>
          {props.facts[i]}
        </span>
      </Chip>
    );
  }
  return <div className="flex flex-wrap gap-1.5">{chips}</div>;
}
