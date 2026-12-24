import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api.js";
import { useToast } from "@/context/ToastContext.jsx";

// Loads a list from the server page by page (used by the admin lists).
//   var pages = usePages("/api/admin/mails?status=failed");
//   pages.items         everything loaded so far, or null at the start
//   pages.total         how many there are in all
//   pages.loading, pages.error, pages.retry()
//   pages.hasMore, pages.more(), pages.loadingMore
//   pages.change(id, changes)   changes one item on the screen

function join(address, page) {
  var sign = "?";
  if (address.indexOf("?") !== -1) {
    sign = "&";
  }
  return address + sign + "limit=20&page=" + page;
}

export default function usePages(address) {
  var showToast = useToast();

  var listState = useState(null); // { items, total, page, totalPages }
  var list = listState[0];
  var setList = listState[1];

  var loadingState = useState(true);
  var loading = loadingState[0];
  var setLoading = loadingState[1];

  var moreState = useState(false);
  var loadingMore = moreState[0];
  var setLoadingMore = moreState[1];

  var errorState = useState("");
  var error = errorState[0];
  var setError = errorState[1];

  var attemptState = useState(0);
  var attempt = attemptState[0];
  var setAttempt = attemptState[1];

  // An answer for an older address is thrown away
  var addressRef = useRef(address);
  addressRef.current = address;

  useEffect(
    function () {
      var stopped = false;
      async function load() {
        setLoading(true);
        setError("");
        try {
          var data = await api.get(join(address, 1));
          if (!stopped) {
            setList(data);
          }
        } catch (err) {
          if (!stopped) {
            setError(err.message);
          }
        }
        if (!stopped) {
          setLoading(false);
        }
      }
      load();
      return function () {
        stopped = true;
      };
    },
    [address, attempt]
  );

  async function more() {
    if (loadingMore || !list) {
      return;
    }
    setLoadingMore(true);
    try {
      var data = await api.get(join(address, list.page + 1));
      if (addressRef.current === address) {
        setList(function (current) {
          return Object.assign({}, data, { items: current.items.concat(data.items) });
        });
      }
    } catch (err) {
      showToast(err.message);
    }
    setLoadingMore(false);
  }

  function retry() {
    setAttempt(attempt + 1);
  }

  function change(id, changes) {
    setList(function (current) {
      var items = [];
      for (var i = 0; i < current.items.length; i++) {
        if (current.items[i]._id === id) {
          items.push(Object.assign({}, current.items[i], changes));
        } else {
          items.push(current.items[i]);
        }
      }
      return Object.assign({}, current, { items: items });
    });
  }

  var items = null;
  var total = 0;
  var hasMore = false;
  if (list) {
    items = list.items;
    total = list.total;
    hasMore = list.page < list.totalPages;
  }

  return {
    items: items,
    total: total,
    loading: loading,
    error: error,
    retry: retry,
    hasMore: hasMore,
    more: more,
    loadingMore: loadingMore,
    change: change,
  };
}
