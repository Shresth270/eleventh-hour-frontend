import { firstLetter } from "@/lib/drives.js";

// The square with the company's first letter.
//   item
//   big    true = the larger one on a card's own page
//   small  true = the smaller one on the tracker board
export default function LetterTile(props) {
  var size = "size-10 rounded-xl text-lg";
  if (props.big) {
    size = "size-14 rounded-2xl text-2xl sm:size-16 sm:text-3xl";
  }
  if (props.small) {
    size = "size-8 rounded-lg text-sm";
  }
  return (
    <div
      data-morph="letter"
      aria-hidden="true"
      className={"grid shrink-0 place-items-center bg-panel-hi font-display font-semibold text-signal-text " + size}
    >
      {firstLetter(props.item)}
    </div>
  );
}
