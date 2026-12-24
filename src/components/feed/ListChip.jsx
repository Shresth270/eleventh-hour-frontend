import { Check, UserRoundSearch } from "lucide-react";
import Chip from "@/components/ui/Chip.jsx";
import { studentCount } from "@/lib/lists.js";

// For tests, interviews, shortlists and results: are you on the list?
//   item   with myList: { total, you }
export default function ListChip(props) {
  var item = props.item;
  var list = item.myList || { total: 0, you: "" };

  if (list.you === "yes") {
    var text = "You are on the list";
    if (item.kind === "result") {
      text = "You got selected";
    }
    return (
      <Chip tone="mint">
        <Check size={12} strokeWidth={2.5} aria-hidden="true" />
        {text}
      </Chip>
    );
  }

  if (list.you === "maybe") {
    return (
      <Chip tone="blue">
        <UserRoundSearch size={12} strokeWidth={2.5} aria-hidden="true" />
        Is this you?
      </Chip>
    );
  }

  if (list.total > 0) {
    return <Chip>{studentCount(list.total)}</Chip>;
  }
  return <span />;
}
