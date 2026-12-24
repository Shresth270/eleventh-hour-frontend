import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import Button from "@/components/ui/Button.jsx";
import Chip from "@/components/ui/Chip.jsx";
import FeedMessage from "@/components/feed/FeedMessage.jsx";
import LetterTile from "@/components/feed/LetterTile.jsx";
import { listWords } from "@/lib/cardForm.js";
import { kindWords } from "@/lib/drives.js";
import { mailCame } from "@/lib/dates.js";
import usePages from "@/lib/usePages.js";
import usePageTitle from "@/lib/usePageTitle.js";

// The cards that wait for a check, the newest mail first. The computer was not sure about them,
// so students can't see them yet.

function Row(props) {
  var item = props.item;

  var name = item.company;
  if (!name) {
    name = "No company name yet";
  }

  var missing = <Chip>Everything is filled in</Chip>;
  if (item.missingFields.length > 0) {
    missing = (
      <Chip tone="rose" className="max-w-full">
        <span className="truncate leading-[1.2]">Still empty: {listWords(item.missingFields)}</span>
      </Chip>
    );
  }

  return (
    <li>
      <Link
        to={"/app/admin/cards/" + item._id}
        className="flex items-center gap-4 rounded-2xl border border-line bg-panel p-4 transition-colors hover:border-signal-text/50 hover:bg-panel-hi"
      >
        <LetterTile item={{ company: item.company || "?" }} />
        <span className="min-w-0 grow">
          <span className="block truncate font-display font-semibold">{name}</span>
          <span className="block truncate text-sm text-muted">{item.mailSubject || kindWords(item)}</span>
          <span className="mt-2.5 flex flex-wrap items-center gap-2">
            {missing}
            <span className="text-sm text-muted empty:hidden">{mailCame(item.postedAt, Date.now())}</span>
          </span>
        </span>
        <ChevronRight size={18} className="shrink-0 text-muted" aria-hidden="true" />
      </Link>
    </li>
  );
}

export default function Queue() {
  usePageTitle("Check cards");
  var pages = usePages("/api/admin/review");

  if (pages.error) {
    return (
      <FeedMessage title="We couldn't load the cards" text={pages.error}>
        <Button onClick={pages.retry}>Try again</Button>
      </FeedMessage>
    );
  }

  if (!pages.items) {
    return (
      <div role="status" className="flex flex-col gap-3">
        <span className="sr-only">Loading the cards</span>
        <div className="skeleton h-28 rounded-2xl" />
        <div className="skeleton h-28 rounded-2xl" />
        <div className="skeleton h-28 rounded-2xl" />
      </div>
    );
  }

  if (pages.items.length === 0) {
    return (
      <FeedMessage title="All done" text="No card waits for you. When a mail is not clear, its card shows up here.">
        <Button to="/app/feed" variant="outline">
          Go to the feed
        </Button>
      </FeedMessage>
    );
  }

  var rows = [];
  for (var i = 0; i < pages.items.length; i++) {
    rows.push(<Row key={pages.items[i]._id} item={pages.items[i]} />);
  }

  var moreButton = null;
  if (pages.hasMore) {
    moreButton = (
      <div className="flex justify-center">
        <Button variant="outline" onClick={pages.more} busy={pages.loadingMore}>
          Show more ({pages.total - pages.items.length} left)
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-muted">The computer was not sure about these. Open one, fix it, and show it to the students.</p>
      <ul className="flex flex-col gap-3">{rows}</ul>
      {moreButton}
    </div>
  );
}
