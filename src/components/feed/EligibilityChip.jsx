import { Check, X } from "lucide-react";
import Chip from "@/components/ui/Chip.jsx";
import { failWords, isOpen, missingWords } from "@/lib/drives.js";

// Can I apply? Green = yes, red = no (with the reason), grey = we can't tell.
//   item, now
export default function EligibilityChip(props) {
  var item = props.item;
  if (!item.myEligibility) {
    return <span />;
  }
  var status = item.myEligibility.status;

  if (status === "eligible") {
    // Only an open registration can be applied to. For tests and results it means: you fit the rules.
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
