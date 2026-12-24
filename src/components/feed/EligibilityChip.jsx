import { Check, X } from "lucide-react";
import Chip from "@/components/ui/Chip.jsx";
import ListChip from "./ListChip.jsx";
import { failWords, isOpen, missingWords } from "@/lib/drives.js";
import { hasList } from "@/lib/lists.js";

// Can I apply? Green = yes, red = no (with the reason), grey = we can't tell.
// Only registrations have an answer to that. Tests, interviews and results are for a list of students (ListChip).
//   item, now
export default function EligibilityChip(props) {
  var item = props.item;
  if (hasList(item)) {
    return <ListChip item={item} />;
  }
  if (!item.myEligibility || item.kind !== "registration") {
    return <span />;
  }
  var status = item.myEligibility.status;

  if (status === "eligible") {
    // When the last day is over, nobody can apply any more
    var text = "You fit the rules";
    if (isOpen(item, props.now)) {
      text = "You can apply";
    }
    return (
      <Chip tone="mint">
        <Check size={12} strokeWidth={2.5} aria-hidden="true" />
        {text}
      </Chip>
    );
  }

  if (status === "not_eligible") {
    return (
      <Chip tone="rose" className="min-w-0">
        <X size={12} strokeWidth={2.5} className="shrink-0" aria-hidden="true" />
        <span className="truncate leading-[1.2]">{failWords(item)}</span>
      </Chip>
    );
  }

  if (status === "unknown") {
    return (
      <Chip className="min-w-0">
        <span className="truncate leading-[1.2]">{missingWords(item)}</span>
      </Chip>
    );
  }

  return <Chip>No rules in the mail</Chip>;
}
