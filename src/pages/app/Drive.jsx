import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowLeft, ArrowUpRight, Pencil } from "lucide-react";
import { api } from "@/lib/api.js";
import { useAuth } from "@/context/AuthContext.jsx";
import { useFeedCache } from "@/context/FeedCacheContext.jsx";
import { useToast } from "@/context/ToastContext.jsx";
import { useTracker } from "@/context/TrackerContext.jsx";
import Button from "@/components/ui/Button.jsx";
import Notice from "@/components/ui/Notice.jsx";
import TrackButton from "@/components/ui/TrackButton.jsx";
import FeedMessage from "@/components/feed/FeedMessage.jsx";
import LetterTile from "@/components/feed/LetterTile.jsx";
import WhenBlock from "@/components/feed/WhenBlock.jsx";
import CanYouApply from "@/components/drive/CanYouApply.jsx";
import DriveFacts from "@/components/drive/DriveFacts.jsx";
import SourceMail from "@/components/drive/SourceMail.jsx";
import Timeline from "@/components/drive/Timeline.jsx";
import WhoIsOnIt from "@/components/drive/WhoIsOnIt.jsx";
import TrackingEditor from "@/components/tracker/TrackingEditor.jsx";
import { closeCard } from "@/lib/cardMorph.js";
import { celebrate } from "@/lib/confetti.js";
import { companyName, isOpen, kindWords, nextMoment, safeLink, siteName, trackWords } from "@/lib/drives.js";
import { hasList } from "@/lib/lists.js";
import { saveTracking } from "@/lib/tracking.js";
import useNow from "@/lib/useNow.js";
import usePageTitle from "@/lib/usePageTitle.js";
import useTrack from "@/lib/useTrack.js";

// The page of one card. When you come from the feed, the top is there at once (the feed already had it),
// and the card grows into it. The rest comes from the server a moment later.

// The button to the company's form
//   item, now
//   onApply()   the form of an open card was opened
function ApplyButton(props) {
  var item = props.item;
  var link = safeLink(item.applyLink);
  var open = isOpen(item, props.now);
  var blocked = item.myEligibility && item.myEligibility.status === "not_eligible";
  var applied = item.myTracking && item.myTracking.status !== "saved";

  if (link === "") {
    if (!open) {
      return null;
    }
    return <p className="text-sm text-muted">There is no link in the mail. Read the mail to see how to apply.</p>;
  }

  var text = "Open the link";
  var variant = "outline";
  if (open && !blocked && !applied) {
    text = "Apply now";
    variant = "primary";
  } else if (item.kind === "registration") {
    text = "Open the form";
  }

  function handleClick() {
    if (open) {
      props.onApply();
    }
  }

  return (
    <Button href={link} newTab={true} onClick={handleClick} size="lg" variant={variant} className="max-sm:px-4">
      {text}
      <ArrowUpRight size={18} aria-hidden="true" />
    </Button>
  );
}

function LinkNote(props) {
  var link = safeLink(props.item.applyLink);
  if (link === "") {
    return null;
  }
  var text = "Opens " + siteName(link) + " in a new tab.";
  if (props.item.kind === "registration" && !isOpen(props.item, props.now)) {
    text = "The last day is over, so the form may be closed.";
  }
  return <p className="text-sm text-muted">{text}</p>;
}

function LoadingBoxes() {
  return (
    <div role="status" className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <span className="sr-only">Loading</span>
      <div className="skeleton h-56 rounded-2xl" />
      <div className="skeleton h-56 rounded-2xl" />
    </div>
  );
}

function DrivePage(props) {
  var id = props.id;
  var auth = useAuth();
  var cache = useFeedCache();
  var tracker = useTracker();
  var showToast = useToast();
  var navigate = useNavigate();
  var location = useLocation();
  var now = useNow(true, 30 * 1000);
  var titleRef = useRef(null);

  var itemState = useState(function () {
    return cache.findCard(id);
  });
  var item = itemState[0];
  var setItem = itemState[1];

  var relatedState = useState([]);
  var related = relatedState[0];
  var setRelated = relatedState[1];

  // "loading", "ready", "missing" or "error"
  var statusState = useState("loading");
  var status = statusState[0];
  var setStatus = statusState[1];

  var errorState = useState("");
  var error = errorState[0];
  var setError = errorState[1];

  var attemptState = useState(0);
  var attempt = attemptState[0];
  var setAttempt = attemptState[1];

  // True once "Track" was pressed here, so a slow answer from the server can't undo it on the screen
  var touchedRef = useRef(false);

  // After opening the form we ask: did you fill it in?
  var askState = useState(false);
  var askApplied = askState[0];
  var setAskApplied = askState[1];

  var title = "Card";
  if (item) {
    title = companyName(item);
  }
  usePageTitle(title);

  useEffect(
    function () {
      var stopped = false;
      var quiet = status === "ready"; // the card is on the screen already, so load it again without a word

      async function load() {
        if (!quiet) {
          setStatus("loading");
        }
        try {
          var data = await api.get("/api/opportunities/" + id);
          if (stopped) {
            return;
          }
          setItem(function (current) {
            if (touchedRef.current && current) {
              return Object.assign({}, data.opportunity, { myTracking: current.myTracking });
            }
            return data.opportunity;
          });
          setRelated(data.related);
          setStatus("ready");
        } catch (err) {
          if (stopped) {
            return;
          }
          if (err.status === 404 || err.status === 400) {
            setStatus("missing");
          } else if (!quiet) {
            setError(err.message);
            setStatus("error");
          }
        }
      }

      load();
      return function () {
        stopped = true;
      };
    },
    [attempt, cache.version]
  );

  // Moves the keyboard and screen readers to the new page's title
  useEffect(function () {
    if (titleRef.current) {
      titleRef.current.focus({ preventScroll: true });
    }
  }, []);

  function changeCard(cardId, changes) {
    touchedRef.current = true;
    cache.changeCard(cardId, changes);
    setItem(function (current) {
      return Object.assign({}, current, changes);
    });
  }
  var toggleTrack = useTrack(changeCard);

  function handleTrack() {
    toggleTrack(item);
  }

  // Changes the step, the reminder or the notes of this card. Gives back true when it was saved.
  async function changeTracking(changes) {
    var before = item.myTracking;
    touchedRef.current = true;
    setTracking(changes);
    if (changes.status === "offered") {
      celebrate(null);
      showToast("You got an offer! Well done.");
    }
    var ok = await tracker.change(Object.assign({ opportunityId: id }, before), changes);
    if (!ok) {
      setTracking(before);
    }
    return ok;
  }

  function setTracking(changes) {
    setItem(function (current) {
      return Object.assign({}, current, { myTracking: Object.assign({}, current.myTracking, changes) });
    });
  }

  function handleApply() {
    if (!item.myTracking || item.myTracking.status === "saved") {
      setAskApplied(true);
    }
  }

  // "Yes, I did": the card moves to Applied, and is tracked first if it was not yet
  async function handleApplied() {
    setAskApplied(false);
    var ok = true;
    if (item.myTracking) {
      ok = await changeTracking({ status: "applied" });
    } else {
      try {
        var saved = await saveTracking(id, "applied");
        changeCard(id, { myTracking: saved });
        tracker.touch();
      } catch (err) {
        ok = false;
        showToast(err.message);
      }
    }
    if (ok) {
      showToast("Good! It is in your tracker, under Applied.");
    }
  }

  function handleNotYet() {
    setAskApplied(false);
  }

  function handleBack() {
    if (location.state && location.state.fromFeed) {
      closeCard(document.getElementById("drive-top"), navigate, id);
    } else {
      navigate("/app/feed");
    }
  }

  function retry() {
    setAttempt(attempt + 1);
  }

  var back = (
    <button
      type="button"
      onClick={handleBack}
      className="-ml-2 inline-flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-muted transition-colors hover:text-text"
    >
      <ArrowLeft size={17} aria-hidden="true" />
      Back to the feed
    </button>
  );

  // Admins can fix a card right from here
  var fixButton = null;
  if (item && auth.user && auth.user.role === "admin") {
    fixButton = (
      <Button
        to={"/app/admin/cards/" + id}
        state={{ backTo: "/app/feed/" + id, backWords: "Back to the card" }}
        variant="outline"
        size="sm"
      >
        <Pencil size={15} aria-hidden="true" />
        Fix this card
      </Button>
    );
  }

  if (status === "missing") {
    return (
      <div className="flex flex-col gap-5">
        <div>{back}</div>
        <FeedMessage title="This card is not here" text="It may have been taken away, or the link is not complete.">
          <Button to="/app/feed">Go to the feed</Button>
        </FeedMessage>
      </div>
    );
  }

  // ---------- the top ----------

  var top;
  if (item) {
    var moment = nextMoment(item, now);
    var when = null;
    if (moment) {
      when = (
        <div className="border-t border-line pt-5 md:border-t-0 md:border-l md:pt-0 md:pl-8">
          <WhenBlock moment={moment} now={now} />
        </div>
      );
    }

    var role = null;
    if (item.role) {
      role = <p className="mt-2 max-w-xl leading-relaxed">{item.role}</p>;
    }

    var question = null;
    if (askApplied) {
      question = (
        <Notice className="mt-5">
          <p className="font-medium">Did you fill in the form?</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <Button size="sm" onClick={handleApplied}>
              Yes, I applied
            </Button>
            <Button size="sm" variant="ghost" onClick={handleNotYet}>
              Not yet
            </Button>
          </div>
        </Notice>
      );
    }

    top = (
      <div id="drive-top">
        <section data-morph="box" className="rounded-3xl border border-line bg-panel p-5 shadow-card sm:p-7">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-8">
            <div className="flex min-w-0 items-start gap-4">
              <LetterTile item={item} big={true} />
              <div className="min-w-0">
                <h1
                  ref={titleRef}
                  tabIndex={-1}
                  data-morph="company"
                  className="w-fit max-w-full font-display text-2xl leading-tight font-semibold break-words focus:outline-none sm:text-3xl"
                >
                  {companyName(item)}
                </h1>
                <p className="mt-1 text-muted">{kindWords(item)}</p>
                {role}
              </div>
            </div>
            {when}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <ApplyButton item={item} now={now} onApply={handleApply} />
            <TrackButton
              big={true}
              ask={true}
              tracked={Boolean(item.myTracking)}
              words={trackWords(item)}
              onClick={handleTrack}
              name={companyName(item)}
            />
            <LinkNote item={item} now={now} />
          </div>
          {question}
        </section>
      </div>
    );
  } else if (status === "loading") {
    top = <div className="skeleton h-56 rounded-3xl" />;
  }

  // ---------- the rest ----------

  var rest;
  if (status === "error") {
    rest = (
      <FeedMessage title="We couldn't load this card" text={error}>
        <Button onClick={retry}>Try again</Button>
      </FeedMessage>
    );
  } else if (status === "loading") {
    rest = <LoadingBoxes />;
  } else {
    var attachments = [];
    if (item.sourceMail && item.sourceMail.attachments) {
      attachments = item.sourceMail.attachments;
    }

    // A registration: can I apply? A test, an interview or a result: who is on the list? News: neither.
    var who = null;
    var files = [];
    if (hasList(item)) {
      who = <WhoIsOnIt item={item} attachments={attachments} />;
      if (item.list) {
        files = item.list.files;
      }
    } else if (item.kind === "registration") {
      who = <CanYouApply item={item} attachments={attachments} now={now} />;
    }

    // For a test or an interview, the place comes first. For the others, the list or the rules come first.
    var facts = <DriveFacts item={item} />;
    var factsAbove = null;
    if (item.kind === "test" || item.kind === "interview") {
      factsAbove = facts;
      facts = null;
    }

    // Only for cards in your tracker (and once the server gave us the entry's id)
    var mine = null;
    if (item.myTracking && item.myTracking._id !== "") {
      mine = (
        <section className="rounded-2xl border border-line bg-panel p-5 sm:p-6">
          <h2 className="mb-5 font-display text-lg font-semibold">In your tracker</h2>
          <TrackingEditor entry={item.myTracking} item={item} onChange={changeTracking} />
        </section>
      );
    }
    rest = (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start"
      >
        <div className="flex min-w-0 flex-col gap-5">
          {factsAbove}
          {who}
          {mine}
          {facts}
        </div>
        <div className="flex min-w-0 flex-col gap-5">
          <Timeline item={item} related={related} now={now} />
          <SourceMail mail={item.sourceMail} description={item.description} kind={item.kind} files={files} />
        </div>
      </motion.div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex min-h-9 items-center justify-between gap-3">
        {back}
        {fixButton}
      </div>
      {top}
      {rest}
    </div>
  );
}

// The key makes React start over when you go from one card straight to another (in "The story so far")
export default function Drive() {
  var params = useParams();
  return <DrivePage key={params.id} id={params.id} />;
}
