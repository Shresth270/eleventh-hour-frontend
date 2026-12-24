import { Link } from "react-router-dom";
import EligibilityChip from "@/components/feed/EligibilityChip.jsx";
import LetterTile from "@/components/feed/LetterTile.jsx";
import WhenChip from "@/components/feed/WhenChip.jsx";
import { companyName, kindWords, nextMoment } from "@/lib/drives.js";
import { toBlocks } from "@/lib/chatFormat.js";

// One message in the chat. Questions sit on the right in blue, answers on the left with their cards below.
//   message       { role, text, cards }
//   now
//   onOpenCard()  a card was pressed (the chat closes)

function SmallCard(props) {
  var item = props.item;
  return (
    <li className="relative flex items-start gap-3 rounded-2xl border border-line bg-panel p-3 transition-colors hover:border-signal-text/50">
      <LetterTile item={item} small={true} />
      <div className="min-w-0 grow">
        <Link
          to={"/app/feed/" + item._id}
          onClick={props.onOpen}
          className="font-medium after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-signal-text"
        >
          {companyName(item)}
        </Link>
        <p className="text-xs text-muted">{kindWords(item)}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <WhenChip moment={nextMoment(item, props.now)} now={props.now} />
          <EligibilityChip item={item} now={props.now} />
        </div>
      </div>
    </li>
  );
}

export default function ChatMessage(props) {
  var message = props.message;

  if (message.role === "user") {
    return (
      <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-signal px-4 py-2.5 break-words whitespace-pre-wrap text-white">
        <span className="sr-only">You asked: </span>
        {message.text}
      </div>
    );
  }

  var blocks = toBlocks(message.text);
  var parts = [];
  for (var i = 0; i < blocks.length; i++) {
    if (blocks[i].kind === "text") {
      parts.push(<p key={i}>{blocks[i].text}</p>);
      continue;
    }
    var lines = [];
    for (var j = 0; j < blocks[i].items.length; j++) {
      lines.push(<li key={j}>{blocks[i].items[j]}</li>);
    }
    parts.push(
      <ul key={i} className="flex list-disc flex-col gap-1 pl-5 marker:text-muted">
        {lines}
      </ul>
    );
  }

  var cards = null;
  if (message.cards && message.cards.length > 0) {
    var small = [];
    for (var c = 0; c < message.cards.length; c++) {
      small.push(<SmallCard key={message.cards[c]._id} item={message.cards[c]} now={props.now} onOpen={props.onOpenCard} />);
    }
    cards = <ul className="mt-3 flex flex-col gap-2">{small}</ul>;
  }

  return (
    <div>
      <div className="flex max-w-[92%] flex-col gap-2 leading-relaxed [overflow-wrap:anywhere]">
        <span className="sr-only">Answer: </span>
        {parts}
      </div>
      {cards}
    </div>
  );
}
