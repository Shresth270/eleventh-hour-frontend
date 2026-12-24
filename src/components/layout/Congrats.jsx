import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/context/AuthContext.jsx";
import { useTracker } from "@/context/TrackerContext.jsx";
import PassClock from "@/components/auth/PassClock.jsx";
import Button from "@/components/ui/Button.jsx";
import LetterTile from "@/components/feed/LetterTile.jsx";
import { celebrate } from "@/lib/confetti.js";
import { companyName } from "@/lib/drives.js";
import { congratsOff, congratsShown, listFrom, newCongrats } from "@/lib/lists.js";
import { APP_NAME } from "@/config.js";

// "Congratulations, you got selected!" It comes up when you open the site and your register number and your
// name are on a list of selected students. The server compares them (GET /api/tracking/reminders, "selected").
// It is a real <dialog>, so the keyboard stays inside and Escape closes it. How it looks: .popup in index.css.

// "Asha Rao" -> "Asha"
function firstName(user) {
  return user.name.split(" ")[0];
}

function jobWords(item) {
  if (item.type === "placement") {
    return "Full-time job";
  }
  if (item.type === "internship") {
    return "Internship";
  }
  return "Selected";
}

export default function Congrats() {
  var auth = useAuth();
  var tracker = useTracker();
  var navigate = useNavigate();
  var dialogRef = useRef(null);
  var canvasRef = useRef(null);
  var reminders = tracker.reminders;

  // What the pop-up talks about right now: [{ opportunity, you }]
  var newsState = useState([]);
  var news = newsState[0];
  var setNews = newsState[1];

  // The clock starts at eleven and goes to twelve
  var struckState = useState(false);
  var struck = struckState[0];
  var setStruck = struckState[1];

  // Is there something that this person did not see since the site was opened?
  useEffect(
    function () {
      if (!auth.user || !reminders || !reminders.selected || dialogRef.current.open) {
        return;
      }
      var fresh = newCongrats(auth.user, reminders.selected);
      if (fresh.length > 0) {
        congratsShown(auth.user, fresh);
        setNews(fresh);
      }
    },
    [reminders]
  );

  useEffect(
    function () {
      if (news.length === 0) {
        return undefined;
      }
      dialogRef.current.showModal();
      var sure = news[0].you === "yes";
      var timer = setTimeout(function () {
        setStruck(true);
      }, 300);
      var party = setTimeout(function () {
        if (sure) {
          celebrate(null, canvasRef.current);
        }
      }, 1200);
      return function () {
        clearTimeout(timer);
        clearTimeout(party);
      };
    },
    [news]
  );

  function close() {
    dialogRef.current.close();
  }

  // Also after Escape
  function handleClosed() {
    setNews([]);
    setStruck(false);
  }

  function handleOff() {
    congratsOff(auth.user, news);
    close();
  }

  function handleSee() {
    var id = news[0].opportunity._id;
    close();
    navigate("/app/feed/" + id);
  }

  var inside = null;
  if (news.length > 0 && auth.user) {
    var first = news[0];
    var item = first.opportunity;
    var sure = first.you === "yes";

    var title = "Congratulations, " + firstName(auth.user) + "!";
    var text = "You got selected at " + companyName(item) + ".";
    var why = "Your name and your register number are on " + listFrom(item) + ".";
    var offWords = "Don't show this again";
    if (!sure) {
      title = "Is this you?";
      text = "Your name is on the list of students who got selected at " + companyName(item) + ".";
      why = "We couldn't compare the register number, so please check the list yourself.";
      offWords = "It's not me";
    }

    // More than one? The others stand below.
    var others = [];
    for (var i = 1; i < news.length; i++) {
      others.push(
        <li key={news[i].opportunity._id}>
          <Link
            to={"/app/feed/" + news[i].opportunity._id}
            onClick={close}
            className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5 transition-colors hover:border-signal-text/50"
          >
            <LetterTile item={news[i].opportunity} small={true} />
            <span className="min-w-0 truncate font-medium">{companyName(news[i].opportunity)}</span>
            <ArrowRight size={16} className="ml-auto shrink-0 text-muted" aria-hidden="true" />
          </Link>
        </li>
      );
    }
    var otherList = null;
    if (others.length > 0) {
      otherList = (
        <div className="mt-5">
          <p className="text-sm text-muted">You are on these lists too:</p>
          <ul className="mt-2 flex flex-col gap-2">{others}</ul>
        </div>
      );
    }

    var passed = 0;
    if (struck) {
      passed = 1;
    }
    inside = (
      <>
        <div aria-hidden="true" className="pass-card flex items-center justify-between gap-4 px-6 py-6 text-white sm:px-7 sm:py-7">
          <div className="min-w-0">
            <p className="font-display text-sm font-bold tracking-tight">{APP_NAME}</p>
            <p className="mt-5 font-display text-2xl leading-tight font-semibold tracking-tight break-words sm:text-3xl">
              {companyName(item)}
            </p>
            <p className="mt-1 text-sm text-white/85">{jobWords(item)}</p>
          </div>
          <PassClock passed={passed} className="size-24 sm:size-28" />
        </div>
        <div className="px-6 pt-6 pb-5 sm:px-7">
          <h2 id="congrats-title" className="font-display text-2xl leading-tight font-semibold sm:text-3xl">
            {title}
          </h2>
          <p className="mt-2 text-lg leading-snug">{text}</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">{why}</p>
          {otherList}
          <div className="mt-6 flex flex-wrap gap-2.5">
            <Button size="lg" onClick={handleSee}>
              See the list
            </Button>
            <Button size="lg" variant="outline" onClick={close}>
              Close
            </Button>
          </div>
          <button
            type="button"
            onClick={handleOff}
            className="mt-3 -ml-2 h-9 cursor-pointer rounded-lg px-2 text-sm text-muted underline-offset-4 transition-colors hover:text-text hover:underline"
          >
            {offWords}
          </button>
        </div>
      </>
    );
  }

  return (
    <dialog ref={dialogRef} className="popup" aria-labelledby="congrats-title" onClose={handleClosed}>
      <div className="popup-box">{inside}</div>
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 h-full w-full" />
    </dialog>
  );
}
