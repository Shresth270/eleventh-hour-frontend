import { createContext, useContext, useState } from "react";

// Remembers the feed lists that were already loaded, for as long as you are logged in.
// This is why going back from a card to the feed is instant, and why you land exactly where you were.
//   var cache = useFeedCache();
//   cache.readList(query)              a saved list, or null
//   cache.saveList(query, list)
//   cache.findCard(id)                 one card out of any saved list, or null
//   cache.changeCard(id, changes)      changes one card in every saved list (for example after "Track")
//   cache.leaveFeed(query, id)         notes how far down you were and which card you opened
//   cache.returnToFeed(query)          gives that note back: { scrollY, openedId }, or null
//   cache.clear()                      forgets every list, for example after your CGPA changed
//   cache.version                      goes up by one with every clear(), so open pages know they must load again
// It lives inside AppShell, so logging out throws all of it away.

var KEEP_FOR_MS = 5 * 60 * 1000;

// Returns a copy of the list with one card changed. The rest stays the same.
export function changeInList(list, id, changes) {
  if (!list) {
    return list;
  }
  var items = [];
  for (var i = 0; i < list.items.length; i++) {
    if (list.items[i]._id === id) {
      items.push(Object.assign({}, list.items[i], changes));
    } else {
      items.push(list.items[i]);
    }
  }
  return Object.assign({}, list, { items: items });
}

function makeCache() {
  var lists = {};
  var note = null;

  function readList(query) {
    var list = lists[query];
    if (list && Date.now() - list.savedAt < KEEP_FOR_MS) {
      return list;
    }
    return null;
  }

  function saveList(query, list) {
    lists[query] = list;
  }

  function findCard(id) {
    for (var query in lists) {
      var items = lists[query].items;
      for (var i = 0; i < items.length; i++) {
        if (items[i]._id === id) {
          return items[i];
        }
      }
    }
    return null;
  }

  function changeCard(id, changes) {
    for (var query in lists) {
      lists[query] = changeInList(lists[query], id, changes);
    }
  }

  function leaveFeed(query, id) {
    note = { query: query, scrollY: window.scrollY, openedId: id };
  }

  function returnToFeed(query) {
    if (note && note.query === query) {
      return note;
    }
    return null;
  }

  function forgetNote() {
    note = null;
  }

  function forgetLists() {
    lists = {};
    note = null;
  }

  return {
    readList: readList,
    saveList: saveList,
    findCard: findCard,
    changeCard: changeCard,
    leaveFeed: leaveFeed,
    returnToFeed: returnToFeed,
    forgetNote: forgetNote,
    forgetLists: forgetLists,
  };
}

var FeedCacheContext = createContext(null);

export function FeedCacheProvider(props) {
  // makeCache runs once. The same cache is used until you log out.
  var cacheState = useState(makeCache);
  var cache = cacheState[0];

  var versionState = useState(0);
  var version = versionState[0];
  var setVersion = versionState[1];

  function clear() {
    cache.forgetLists();
    setVersion(function (current) {
      return current + 1;
    });
  }

  var value = Object.assign({}, cache, { version: version, clear: clear });
  return <FeedCacheContext.Provider value={value}>{props.children}</FeedCacheContext.Provider>;
}

export function useFeedCache() {
  return useContext(FeedCacheContext);
}
