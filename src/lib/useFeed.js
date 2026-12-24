import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api.js";
import { changeInList, useFeedCache } from "@/context/FeedCacheContext.jsx";
import { useToast } from "@/context/ToastContext.jsx";

// Loads one feed list from the server and keeps it up to date.
//   var feed = useFeed("upcoming=true&type=internship");
//   feed.list          { view, items, total, page, totalPages }, or null when nothing is loaded yet
//   feed.loading       true while the list for these filters is on its way
//   feed.error         a message, or ""
//   feed.retry()       try again after an error
//   feed.more()        load the next page and add it to the end
//   feed.loadingMore   true while that happens
//   feed.changeCard(id, changes)

var PAGE_SIZE = 20;

function addressFor(query, page) {
  var address = "/api/opportunities?page=" + page + "&limit=" + PAGE_SIZE;
  if (query !== "") {
    address = address + "&" + query;
  }
  return address;
}

function makeList(data) {
  return {
    view: data.view, // "upcoming" or "latest"
    items: data.items,
    total: data.total,
    page: data.page,
    totalPages: data.totalPages,
    savedAt: Date.now(),
  };
}

// Adds the next page. If a new mail arrived in the meantime, everything moved down by one,
// so a card can come twice: those are skipped.
function joinPages(list, data) {
  var seen = {};
  var items = [];
  for (var i = 0; i < list.items.length; i++) {
    seen[list.items[i]._id] = true;
    items.push(list.items[i]);
  }
  for (var j = 0; j < data.items.length; j++) {
    if (!seen[data.items[j]._id]) {
      items.push(data.items[j]);
    }
  }
  return Object.assign({}, list, { items: items, page: data.page, total: data.total, totalPages: data.totalPages });
}

export default function useFeed(query) {
  var cache = useFeedCache();
  var showToast = useToast();

  var listState = useState(function () {
    return cache.readList(query);
  });
  var list = listState[0];
  var setList = listState[1];

  var loadingState = useState(list === null);
  var loading = loadingState[0];
  var setLoading = loadingState[1];

  var errorState = useState("");
  var error = errorState[0];
  var setError = errorState[1];

  var moreState = useState(false);
  var loadingMore = moreState[0];
  var setLoadingMore = moreState[1];

  // Goes up by one when "Try again" is pressed
  var attemptState = useState(0);
  var attempt = attemptState[0];
  var setAttempt = attemptState[1];

  // The filters and the list as they are right now. While we wait for the server both can change:
  // an answer for older filters is thrown away, and a card may have been tracked.
  var queryRef = useRef(query);
  queryRef.current = query;
  var listRef = useRef(list);
  listRef.current = list;

  useEffect(
    function () {
      var stopped = false;

      async function load() {
        setError("");
        var saved = cache.readList(query);
        if (saved) {
          setList(saved);
          setLoading(false);
          return;
        }

        setLoading(true);
        try {
          var data = await api.get(addressFor(query, 1));
          if (stopped) {
            return;
          }
          var fresh = makeList(data);
          cache.saveList(query, fresh);
          setList(fresh);
        } catch (err) {
          if (stopped) {
            return;
          }
          setError(err.message);
        }
        setLoading(false);
      }

      load();
      return function () {
        stopped = true;
      };
    },
    [query, attempt, cache.version]
  );

  function retry() {
    setAttempt(attempt + 1);
  }

  async function more() {
    if (loadingMore || !list || list.page >= list.totalPages) {
      return;
    }
    setLoadingMore(true);
    try {
      var data = await api.get(addressFor(query, list.page + 1));
      if (queryRef.current === query) {
        var longer = joinPages(listRef.current, data);
        cache.saveList(query, longer);
        setList(longer);
      }
    } catch (err) {
      showToast(err.message);
    }
    setLoadingMore(false);
  }

  function changeCard(id, changes) {
    cache.changeCard(id, changes);
    setList(function (current) {
      return changeInList(current, id, changes);
    });
  }

  return {
    list: list,
    loading: loading,
    error: error,
    retry: retry,
    more: more,
    loadingMore: loadingMore,
    changeCard: changeCard,
  };
}
