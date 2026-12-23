import { Link } from "react-router-dom";
import { companyName } from "@/lib/drives.js";

// The company name as a link that covers the whole card, so you can press anywhere on it.
// Ctrl+click and the middle mouse button still open a new tab, like any link.
//   item
//   onOpen(item)   opens the card with the "grows into a page" effect
//   className      text size
export default function CardLink(props) {
  var item = props.item;

  function handleClick(event) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    props.onOpen(item);
  }

  return (
    <h3
      data-morph="company"
      className={"line-clamp-2 w-fit max-w-full font-display leading-tight font-semibold " + (props.className || "")}
    >
      <Link
        to={"/app/feed/" + item._id}
        onClick={handleClick}
        className="after:absolute after:-inset-4 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-signal-text sm:after:-inset-5"
      >
        {companyName(item)}
      </Link>
    </h3>
  );
}
