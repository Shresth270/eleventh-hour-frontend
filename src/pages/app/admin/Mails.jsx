import { useState } from "react";
import { Link, useLocation, useOutletContext, useSearchParams } from "react-router-dom";
import { api } from "@/lib/api.js";
import { useFeedCache } from "@/context/FeedCacheContext.jsx";
import { useToast } from "@/context/ToastContext.jsx";
import Button from "@/components/ui/Button.jsx";
import Chip from "@/components/ui/Chip.jsx";
import FeedMessage from "@/components/feed/FeedMessage.jsx";
import SearchBox from "@/components/feed/SearchBox.jsx";
import { showDayAndTime, toTime } from "@/lib/dates.js";
import usePages from "@/lib/usePages.js";
import usePageTitle from "@/lib/usePageTitle.js";

// Every mail we got (private ones, like passwords, are never listed). If a mail about a job was skipped
// by mistake, the admin can have it read again.

var STATES = [
  { value: "", label: "All" },
  { value: "ignored", label: "Not about jobs" },
  { value: "failed", label: "Could not be read" },
  { value: "needs_review", label: "Waiting for you" },
  { value: "extracted", label: "Became a card" },
  { value: "new", label: "Not read yet" },
];

var CATEGORIES = [
  { value: "internship", label: "Internship" },
  { value: "placement", label: "Placement" },
  { value: "test", label: "Test" },
  { value: "interview", label: "Interview" },
  { value: "shortlist", label: "Shortlist" },
  { value: "result", label: "Result" },
];

function wordsFor(state) {
  for (var i = 0; i < STATES.length; i++) {
    if (STATES[i].value === state) {
      return STATES[i].label;
    }
  }
  return state;
}

function MailRow(props) {
  var mail = props.mail;
  var showToast = useToast();
  var location = useLocation();

  var openState = useState(false); // are the "read it again as" buttons open?
  var open = openState[0];
  var setOpen = openState[1];

  var busyState = useState("");
  var busy = busyState[0];
  var setBusy = busyState[1];

  function makeRead(category) {
    return async function () {
      setBusy(category);
      try {
        var data = await api.post("/api/admin/mails/" + mail._id + "/requeue", { category: category });
        props.onChange(mail._id, data.mail);
        setOpen(false);
        if (data.mail.extractionStatus === "extracted") {
          showToast("Done. It is a card in the feed now.");
        } else if (data.mail.extractionStatus === "needs_review") {
          showToast("Done. It became a card, and it waits for your check.");
        } else if (data.mail.extractionStatus === "failed") {
          showToast("It still could not be read.");
        } else {
          showToast("It will be read in a few minutes.");
        }
      } catch (err) {
        // It already belongs to a card: show the link to that card
        if (err.status === 409 && err.data && err.data.opportunityId) {
          props.onChange(mail._id, { opportunity: err.data.opportunityId });
          showToast("This mail already has a card. You can open it here.");
        } else {
          showToast(err.message);
        }
      }
      setBusy("");
    };
  }

  function toggle() {
    setOpen(!open);
  }

  var from = "";
  if (mail.from) {
    from = (mail.from.name || mail.from.address || "") + ", ";
  }

  var tone = "plain";
  if (mail.extractionStatus === "failed") {
    tone = "rose";
  } else if (mail.extractionStatus === "needs_review") {
    tone = "blue";
  }

  var reason = null;
  if (mail.extractionError) {
    reason = <p className="mt-2 text-sm break-words text-muted">What went wrong: {mail.extractionError}</p>;
  }

  var canRead = (mail.extractionStatus === "ignored" || mail.extractionStatus === "failed") && !mail.opportunity;
  var action = null;
  if (mail.opportunity) {
    action = (
      <Link
        to={"/app/admin/cards/" + mail.opportunity}
        state={{ backTo: location.pathname + location.search, backWords: "Back to the mails" }}
        className="shrink-0 text-sm font-medium text-signal-text underline-offset-4 hover:underline"
      >
        Open its card
      </Link>
    );
  } else if (canRead) {
    action = (
      <Button variant="outline" size="sm" onClick={toggle} className="shrink-0">
        Read it again
      </Button>
    );
  }

  var choices = null;
  if (open && canRead) {
    var buttons = [];
    for (var i = 0; i < CATEGORIES.length; i++) {
      buttons.push(
        <Button
          key={CATEGORIES[i].value}
          variant="outline"
          size="sm"
          onClick={makeRead(CATEGORIES[i].value)}
          busy={busy === CATEGORIES[i].value}
          disabled={busy !== ""}
        >
          {CATEGORIES[i].label}
        </Button>
      );
    }
    choices = (
      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
        <span className="mr-1 text-sm text-muted">What is it about?</span>
        {buttons}
      </div>
    );
  }

  return (
    <li className="rounded-2xl border border-line bg-panel p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="font-medium break-words">{mail.subject || "(No subject)"}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
            <Chip tone={tone}>{wordsFor(mail.extractionStatus)}</Chip>
            <span className="text-sm text-muted">
              {from}
              {showDayAndTime(toTime(mail.date), true)}
            </span>
          </div>
          {reason}
        </div>
        {action}
      </div>
      {choices}
    </li>
  );
}

export default function Mails() {
  usePageTitle("Mails");
  var admin = useOutletContext();
  var cache = useFeedCache();

  var searchState = useSearchParams();
  var params = searchState[0];
  var setParams = searchState[1];

  var state = "";
  for (var i = 0; i < STATES.length; i++) {
    if (STATES[i].value === params.get("status")) {
      state = STATES[i].value;
    }
  }
  var q = (params.get("q") || "").slice(0, 50);

  // For the server
  var query = new URLSearchParams();
  if (state) {
    query.set("status", state);
  }
  if (q) {
    query.set("q", q);
  }
  var address = "/api/admin/mails";
  if (query.toString() !== "") {
    address = address + "?" + query.toString();
  }
  var pages = usePages(address);

  function change(nextState, nextQ) {
    var next = new URLSearchParams();
    if (nextState) {
      next.set("status", nextState);
    }
    if (nextQ) {
      next.set("q", nextQ);
    }
    setParams(next, { replace: true });
  }

  function makePick(value) {
    return function () {
      change(value, q);
    };
  }

  function handleSearch(text) {
    change(state, text);
  }

  function showAll() {
    change("", "");
  }

  function handleMailChange(id, changes) {
    pages.change(id, changes);
    cache.clear();
    admin.reload();
  }

  var tabs = [];
  for (var t = 0; t < STATES.length; t++) {
    var active = STATES[t].value === state;
    var colours = "border-line bg-panel text-muted hover:border-signal-text/50 hover:text-text";
    if (active) {
      colours = "border-signal/50 bg-signal/15 text-text";
    }
    tabs.push(
      <button
        key={STATES[t].value}
        type="button"
        aria-pressed={active}
        onClick={makePick(STATES[t].value)}
        className={"h-9 shrink-0 cursor-pointer rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors " + colours}
      >
        {STATES[t].label}
      </button>
    );
  }

  var body;
  if (pages.error) {
    body = (
      <FeedMessage title="We couldn't load the mails" text={pages.error}>
        <Button onClick={pages.retry}>Try again</Button>
      </FeedMessage>
    );
  } else if (!pages.items) {
    body = (
      <div role="status" className="flex flex-col gap-3">
        <span className="sr-only">Loading the mails</span>
        <div className="skeleton h-24 rounded-2xl" />
        <div className="skeleton h-24 rounded-2xl" />
        <div className="skeleton h-24 rounded-2xl" />
      </div>
    );
  } else if (pages.items.length === 0 && !pages.loading) {
    body = (
      <FeedMessage title="No mails here" text="Nothing matches this filter.">
        <Button onClick={showAll}>Show all mails</Button>
      </FeedMessage>
    );
  } else {
    var rows = [];
    for (var m = 0; m < pages.items.length; m++) {
      rows.push(<MailRow key={pages.items[m]._id} mail={pages.items[m]} onChange={handleMailChange} />);
    }
    var moreButton = null;
    if (pages.hasMore) {
      moreButton = (
        <div className="mt-4 flex justify-center">
          <Button variant="outline" onClick={pages.more} busy={pages.loadingMore}>
            Show more ({pages.total - pages.items.length} left)
          </Button>
        </div>
      );
    }
    var fade = "";
    if (pages.loading) {
      fade = " pointer-events-none opacity-45";
    }
    body = (
      <div className={"transition-opacity duration-200" + fade} aria-busy={pages.loading}>
        <ul className="flex flex-col gap-3">{rows}</ul>
        {moreButton}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="max-w-3xl text-muted">
        Was a mail about a job skipped by mistake? Press "Read it again" on it. Private mails, like login codes, are never shown here.
      </p>
      <div className="flex flex-col gap-3">
        <SearchBox value={q} onSearch={handleSearch} label="Search the subjects" />
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 py-0.5 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">{tabs}</div>
      </div>
      {body}
    </div>
  );
}
