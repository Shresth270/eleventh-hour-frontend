import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { api } from "@/lib/api.js";
import { useFeedCache } from "@/context/FeedCacheContext.jsx";
import Button from "@/components/ui/Button.jsx";
import TrackButton from "@/components/ui/TrackButton.jsx";
import FeedMessage from "@/components/feed/FeedMessage.jsx";
import LetterTile from "@/components/feed/LetterTile.jsx";
import WhenBlock from "@/components/feed/WhenBlock.jsx";
import CanYouApply from "@/components/drive/CanYouApply.jsx";
import DriveFacts from "@/components/drive/DriveFacts.jsx";
import SourceMail from "@/components/drive/SourceMail.jsx";
import Timeline from "@/components/drive/Timeline.jsx";
import { closeCard } from "@/lib/cardMorph.js";
import { companyName, isOpen, kindWords, nextMoment, safeLink, siteName, trackWords } from "@/lib/drives.js";
import useNow from "@/lib/useNow.js";
import usePageTitle from "@/lib/usePageTitle.js";
import useTrack from "@/lib/useTrack.js";

// The page of one card. When you come from the feed, the top is there at once (the feed already had it),
// and the card grows into it. The rest comes from the server a moment later.

// The button to the company's form
function ApplyButton(props) {
  var item = props.item;
  var link = safeLink(item.applyLink);
  var open = isOpen(item, props.now);
  var blocked = item.myEligibility && item.myEligibility.status === "not_eligible";

  if (link === "") {
    if (!open) {
      return null;
    }
    return <p className="text-sm text-muted">There is no link in the mail. Read the mail to see how to apply.</p>;
  }

  var text = "Open the link";
  var variant = "outline";
  if (open && !blocked) {
    text = "Apply now";
    variant = "primary";
  } else if (item.kind === "registration") {
    text = "Open the form";
  }

  return (
    <Button href={link} newTab={true} size="lg" variant={variant} className="max-sm:px-4">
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
  var cache = useFeedCache();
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

  var title = "Card";
  if (item) {
    title = companyName(item);
  }
  usePageTitle(title);

  useEffect(
    function () {
      var stopped = false;

      async function load() {
        setStatus("loading");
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
          } else {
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
    [attempt]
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
            <ApplyButton item={item} now={now} />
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
    rest = (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start"
      >
        <div className="flex min-w-0 flex-col gap-5">
          <CanYouApply item={item} attachments={attachments} now={now} />
          <DriveFacts item={item} />
        </div>
        <div className="flex min-w-0 flex-col gap-5">
          <Timeline item={item} related={related} now={now} />
          <SourceMail mail={item.sourceMail} description={item.description} />
        </div>
      </motion.div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div>{back}</div>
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
