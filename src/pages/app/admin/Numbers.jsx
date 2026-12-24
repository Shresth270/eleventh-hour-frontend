import { Link, useOutletContext } from "react-router-dom";
import { motion } from "motion/react";
import Button from "@/components/ui/Button.jsx";
import FeedMessage from "@/components/feed/FeedMessage.jsx";
import CountUp from "@/landing/CountUp.jsx";
import usePageTitle from "@/lib/usePageTitle.js";

// The admin's first page: what waits for you, a few numbers, and what happened to the mails.

// One number with its name. On phones the number stands at the right, so three of them fit on the screen.
function Tile(props) {
  return (
    <div className="flex flex-row-reverse items-center justify-between gap-4 rounded-2xl border border-line bg-panel p-5 sm:block">
      <p className="font-display text-4xl leading-none font-semibold">
        <CountUp value={props.value} />
      </p>
      <div className="sm:mt-3">
        <p className="font-medium">{props.label}</p>
        <p className="mt-0.5 text-sm text-muted">{props.text}</p>
      </div>
    </div>
  );
}

// What the backend calls a mail, in simple words
var MAIL_STATES = [
  { value: "extracted", label: "Became a card", text: "Or was added to one we had." },
  { value: "ignored", label: "Not about jobs", text: "Workshops, holidays and so on." },
  { value: "needs_review", label: "Waiting for you", text: "Something was not clear." },
  { value: "failed", label: "Could not be read", text: "Something went wrong with these." },
  { value: "new", label: "Not read yet", text: "Their turn comes within 15 minutes." },
];

// One bar per state, the longest first. Pressing a row shows those mails.
function MailBars(props) {
  var mails = props.mails;

  var states = MAIL_STATES.slice();
  states.sort(function (a, b) {
    return mails[b.value] - mails[a.value];
  });
  var longest = Math.max(1, mails[states[0].value]);

  var rows = [];
  for (var i = 0; i < states.length; i++) {
    var state = states[i];
    var count = mails[state.value];
    var share = 0;
    if (mails.total > 0) {
      share = Math.round((count / mails.total) * 100); // for the little text when the mouse rests on a line
    }
    rows.push(
      <li key={state.value}>
        <Link
          to={"/app/admin/mails?status=" + state.value}
          title={count + " of " + mails.total + " mails (" + share + "%)"}
          className="group grid grid-cols-1 items-center gap-x-5 gap-y-2 rounded-xl px-3 py-3 transition-colors hover:bg-panel-hi sm:grid-cols-[15rem_minmax(0,1fr)]"
        >
          <span>
            <span className="block text-sm font-medium">{state.label}</span>
            <span className="block text-sm text-muted">{state.text}</span>
          </span>
          <span className="flex items-center gap-3">
            <span aria-hidden="true" className="flex h-3 min-w-0 grow">
              <motion.span
                className="block h-3 rounded-r bg-signal transition-colors group-hover:bg-signal-hi"
                initial={{ width: "0%" }}
                animate={{ width: (count / longest) * 100 + "%" }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.05 * i }}
              />
            </span>
            <span className="w-14 shrink-0 text-right text-sm font-semibold tabular-nums">{count}</span>
          </span>
        </Link>
      </li>
    );
  }

  return (
    <section className="rounded-2xl border border-line bg-panel p-5 sm:p-6">
      <h2 className="font-display text-lg font-semibold">What happened to the mails</h2>
      <p className="mt-1 text-sm text-muted">Number of mails. Press a line to see them.</p>
      <ul className="-mx-3 mt-3 flex flex-col">{rows}</ul>
    </section>
  );
}

export default function Numbers() {
  usePageTitle("Admin");
  var admin = useOutletContext();
  var stats = admin.stats;

  if (admin.error) {
    return (
      <FeedMessage title="We couldn't load the numbers" text={admin.error}>
        <Button onClick={admin.reload}>Try again</Button>
      </FeedMessage>
    );
  }

  if (!stats) {
    return (
      <div role="status" className="flex flex-col gap-5">
        <span className="sr-only">Loading the numbers</span>
        <div className="skeleton h-32 rounded-3xl" />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div className="skeleton h-32 rounded-2xl" />
          <div className="skeleton h-32 rounded-2xl" />
          <div className="skeleton h-32 rounded-2xl" />
        </div>
      </div>
    );
  }

  var waiting = stats.opportunities.review;
  var title = "Nothing waits for you";
  var text = "Every new card was clear enough to go straight into the feed.";
  var button = null;
  if (waiting > 0) {
    title = waiting + " cards wait for you";
    if (waiting === 1) {
      title = "1 card waits for you";
    }
    text = "Students can't see them until you have checked them.";
    button = (
      <Button to="/app/admin/cards" size="lg" className="shrink-0 self-start sm:self-auto">
        Check them
      </Button>
    );
  }

  var hidden = "You have not hidden any.";
  if (stats.opportunities.rejected > 0) {
    hidden = "And " + stats.opportunities.rejected + " that you hid.";
  }

  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col gap-5 rounded-3xl border border-line bg-panel p-6 shadow-card sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">{title}</h2>
          <p className="mt-2 text-muted">{text}</p>
        </div>
        {button}
      </section>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <Tile label="Cards in the feed" value={stats.opportunities.published} text={hidden} />
        <Tile label="Students" value={stats.users.student} text="People who made an account." />
        <Tile label="Mails" value={stats.mails.total} text="Everything we got from the mailing list." />
      </div>

      <MailBars mails={stats.mails} />
    </div>
  );
}
