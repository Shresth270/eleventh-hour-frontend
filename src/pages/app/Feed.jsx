import { useLayoutEffect } from "react";
import { useNavigate, useNavigationType, useSearchParams } from "react-router-dom";
import { useAuth } from "@/context/AuthContext.jsx";
import { useFeedCache } from "@/context/FeedCacheContext.jsx";
import Button from "@/components/ui/Button.jsx";
import CardGroups from "@/components/feed/CardGroups.jsx";
import CardSkeletons from "@/components/feed/CardSkeletons.jsx";
import FeedFilters from "@/components/feed/FeedFilters.jsx";
import FeedMessage from "@/components/feed/FeedMessage.jsx";
import NextUpCard from "@/components/feed/NextUpCard.jsx";
import { MAIL_DAYS } from "@/config.js";
import { isBranch } from "@/lib/branches.js";
import { anyFilter, readFilters, toAddress, toServerQuery } from "@/lib/feedFilters.js";
import { openCard } from "@/lib/cardMorph.js";
import { hasList } from "@/lib/lists.js";
import useFeed from "@/lib/useFeed.js";
import useNow from "@/lib/useNow.js";
import usePageTitle from "@/lib/usePageTitle.js";
import useTrack from "@/lib/useTrack.js";

// Is this card for you? A registration when you fit the rules, a test or an interview when you are on the list.
// When we don't know, it could be for you.
function couldBeForMe(item) {
  if (hasList(item)) {
    return !item.myList || item.myList.you !== "no";
  }
  return !item.myEligibility || item.myEligibility.status !== "not_eligible";
}

// The feed: every card, with what closes first on top.
// The filters live in the address bar (lib/feedFilters.js) and the cards come from useFeed.

function countWords(list, filtered) {
  if (list.total === 0) {
    return "";
  }
  if (filtered) {
    if (list.total === 1) {
      return "1 card matches.";
    }
    return list.total + " cards match.";
  }
  if (list.view === "upcoming") {
    if (list.total === 1) {
      return "1 card is coming up.";
    }
    return list.total + " cards are coming up. What closes first is on top.";
  }
  return list.total + " cards. The newest is on top.";
}

export default function Feed() {
  usePageTitle("Feed");

  var auth = useAuth();
  var cache = useFeedCache();
  var navigate = useNavigate();
  var navigationType = useNavigationType();
  var now = useNow(true, 30 * 1000);

  var searchState = useSearchParams();
  var params = searchState[0];
  var setParams = searchState[1];

  var filters = readFilters(params);
  var filtered = anyFilter(filters);
  var query = toServerQuery(filters);

  var feed = useFeed(query);
  var list = feed.list;
  var toggleTrack = useTrack(feed.changeCard);

  // Coming back from a card: go to the same place, and to the same card for keyboard users
  useLayoutEffect(function () {
    var note = cache.returnToFeed(query);
    cache.forgetNote();
    if (!note || navigationType !== "POP") {
      return;
    }
    window.scrollTo({ top: note.scrollY, behavior: "instant" });
    var link = document.querySelector("#card-" + note.openedId + " a");
    if (link) {
      link.focus({ preventScroll: true });
    }
  }, []);

  function changeFilters(changes) {
    setParams(toAddress(Object.assign({}, filters, changes)), { replace: true });
  }

  function clearFilters() {
    setParams(toAddress({ tab: filters.tab }), { replace: true });
  }

  function showNewest() {
    changeFilters({ tab: "new" });
  }

  function handleOpen(item) {
    cache.leaveFeed(query, item._id);
    openCard(document.getElementById("card-" + item._id), navigate, "/app/feed/" + item._id);
  }

  // ---------- the top ----------

  var hello = "Hi there";
  if (auth.user) {
    hello = "Hi " + auth.user.name.split(" ")[0];
  }

  // Without a CGPA and a branch we can't say what someone can apply to
  var profileNote = null;
  if (auth.user && (auth.user.cgpa === null || !isBranch(auth.user.branch))) {
    profileNote = (
      <div className="flex flex-col gap-3 rounded-2xl border border-signal/30 bg-signal-soft p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <p className="text-sm leading-relaxed">
          Tell us your CGPA and branch. Then every card can say if you can apply.
        </p>
        <Button to="/app/profile" size="sm" className="shrink-0 self-start sm:self-auto">
          Add them
        </Button>
      </div>
    );
  }

  // ---------- the cards ----------

  var summary = "";
  var body;

  if (feed.error) {
    body = (
      <FeedMessage title="We couldn't load the cards" text={feed.error}>
        <Button onClick={feed.retry}>Try again</Button>
      </FeedMessage>
    );
  } else if (!list) {
    body = <CardSkeletons />;
  } else if (list.items.length === 0 && !feed.loading) {
    if (filtered) {
      body = (
        <FeedMessage title="Nothing matches" text="Try another word, or take a filter away.">
          <Button onClick={clearFilters}>Show everything</Button>
        </FeedMessage>
      );
    } else if (list.view === "upcoming") {
      body = (
        <FeedMessage title="Nothing is coming up" text="No card closes soon, and no test is near. You can look at the older ones.">
          <Button onClick={showNewest}>Show the newest cards</Button>
        </FeedMessage>
      );
    } else {
      body = <FeedMessage title="No cards yet" text="When a new placement mail comes in, it shows up here by itself." />;
    }
  } else {
    summary = countWords(list, filtered);

    // The next thing that is for you gets the big card. The others follow below.
    var nextUp = null;
    var others = [];
    for (var i = 0; i < list.items.length; i++) {
      var item = list.items[i];
      if (!nextUp && list.view === "upcoming" && !filters.q && couldBeForMe(item)) {
        nextUp = item;
      } else {
        others.push(item);
      }
    }

    var big = null;
    if (nextUp) {
      big = (
        <section aria-label="Next for you">
          <h2 className="mb-3 font-display text-lg font-semibold">Next for you</h2>
          <NextUpCard item={nextUp} now={now} onOpen={handleOpen} onTrack={toggleTrack} />
        </section>
      );
    }

    var moreButton = null;
    var hidden = list.total - list.items.length;
    if (list.page < list.totalPages && hidden > 0) {
      moreButton = (
        <div className="flex justify-center">
          <Button variant="outline" onClick={feed.more} busy={feed.loadingMore}>
            Show more ({hidden} left)
          </Button>
        </div>
      );
    }

    // While other filters load, the old cards stay and fade a little
    var fade = "";
    if (feed.loading) {
      fade = " pointer-events-none opacity-45";
    }

    body = (
      <div className={"flex flex-col gap-9 transition-opacity duration-200" + fade} aria-busy={feed.loading}>
        {big}
        <CardGroups items={others} view={list.view} now={now} onOpen={handleOpen} onTrack={toggleTrack} />
        {moreButton}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="font-display text-3xl font-semibold">{hello}</h1>
        <p role="status" className="mt-1 min-h-6 text-muted">
          {summary}
        </p>
        <p className="mt-1 text-sm text-muted">
          New cards come from the placement mails of the last {MAIL_DAYS} days. Older cards stay here too.
        </p>
      </header>
      {profileNote}
      <FeedFilters filters={filters} onChange={changeFilters} onClear={clearFilters} />
      <div className="mt-2">{body}</div>
    </div>
  );
}
