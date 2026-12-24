import { Suspense, useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { motion } from "motion/react";
import { MessageCircleQuestion, Newspaper, KanbanSquare, UserRound, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api.js";
import { useAuth } from "@/context/AuthContext.jsx";
import { FeedCacheProvider } from "@/context/FeedCacheContext.jsx";
import { TrackerProvider } from "@/context/TrackerContext.jsx";
import Logo from "@/components/ui/Logo.jsx";
import ThemeToggle from "@/components/ui/ThemeToggle.jsx";
import LiveBackground from "@/components/ui/LiveBackground.jsx";
import AccountMenu from "./AccountMenu.jsx";
import Bell from "./Bell.jsx";
import Congrats from "./Congrats.jsx";
import ErrorCatcher from "./ErrorCatcher.jsx";
import SavedNote from "./SavedNote.jsx";
import SkipLink from "./SkipLink.jsx";
import { LIVE_BACKGROUND_IN_APP } from "@/config.js";
import { adminPages, chatPanel, loadEarly, profilePage, trackerPage } from "@/lib/latePages.js";
import { startOfflineHelper } from "@/lib/phoneApp.js";

// The frame around every logged-in page:
// a sidebar on desktop, a top and a bottom bar on phones, and the page itself in the middle.

var NAV_ITEMS = [
  { to: "/app/feed", label: "Feed", icon: Newspaper, adminOnly: false },
  { to: "/app/tracker", label: "Tracker", icon: KanbanSquare, adminOnly: false },
  { to: "/app/profile", label: "Profile", icon: UserRound, adminOnly: false },
  { to: "/app/admin", label: "Admin", icon: ShieldCheck, adminOnly: true },
];

function visibleItems(user) {
  var items = [];
  for (var i = 0; i < NAV_ITEMS.length; i++) {
    var item = NAV_ITEMS[i];
    if (item.adminOnly && !(user && user.role === "admin")) {
      continue;
    }
    items.push(item);
  }
  return items;
}

// "/app/feed/123" -> "/app/feed". Pages of the same section share one name,
// so moving from the feed to a card keeps the frame still (the card itself does the moving).
function sectionOf(pathname) {
  var parts = pathname.split("/");
  return "/" + parts[1] + "/" + parts[2];
}

function SidebarLink(props) {
  var Icon = props.item.icon;
  return (
    <NavLink
      to={props.item.to}
      className={function (state) {
        return (
          "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors " +
          (state.isActive
            ? "bg-signal/15 text-text"
            : "text-muted hover:bg-panel hover:text-text")
        );
      }}
    >
      <Icon size={18} aria-hidden="true" />
      {props.item.label}
    </NavLink>
  );
}

function BottomLink(props) {
  var Icon = props.item.icon;
  return (
    <NavLink
      to={props.item.to}
      className={function (state) {
        return (
          "flex flex-1 flex-col items-center gap-1 py-2.5 text-xs font-medium transition-colors " +
          (state.isActive ? "text-signal-text" : "text-muted")
        );
      }}
    >
      <Icon size={20} aria-hidden="true" />
      {props.item.label}
    </NavLink>
  );
}

// Shown for the moment a page still has to be loaded
function PageShapes() {
  return (
    <div role="status" className="show-late flex flex-col gap-6">
      <span className="sr-only">Loading the page</span>
      <div className="skeleton h-9 w-52 rounded-xl" />
      <div className="skeleton h-64 rounded-3xl" />
    </div>
  );
}

// Mac keyboards have the Command key where others have Ctrl
function shortcutName() {
  if (navigator.platform && navigator.platform.indexOf("Mac") === 0) {
    return "\u2318 K";
  }
  return "Ctrl K";
}

export default function AppShell() {
  var auth = useAuth();
  var location = useLocation();
  var items = visibleItems(auth.user);
  var section = sectionOf(location.pathname);

  // ---------- the AI chat ----------
  // It works only when the backend has an AI key. Without one, students don't see it at all,
  // and the admin sees how to switch it on.
  var chatOnState = useState(false);
  var chatOn = chatOnState[0];
  var setChatOn = chatOnState[1];

  var chatOpenState = useState(false);
  var chatOpen = chatOpenState[0];
  var setChatOpen = chatOpenState[1];

  var isAdmin = Boolean(auth.user) && auth.user.role === "admin";
  var showChat = chatOn || isAdmin;

  useEffect(function () {
    async function checkChat() {
      try {
        var data = await api.get("/api/copilot/status");
        setChatOn(data.enabled);
      } catch (err) {
        // stays off
      }
    }
    checkChat();
    window.addEventListener("online", checkChat);
    return function () {
      window.removeEventListener("online", checkChat);
    };
  }, []);

  // Ctrl+K (or Command+K) opens and closes it from anywhere
  useEffect(
    function () {
      if (!showChat) {
        return undefined;
      }
      function onKeyDown(event) {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
          event.preventDefault();
          setChatOpen(function (current) {
            return !current;
          });
        }
      }
      window.addEventListener("keydown", onKeyDown);
      return function () {
        window.removeEventListener("keydown", onKeyDown);
      };
    },
    [showChat]
  );

  // While you read the feed, we fetch the other pages. After that, everything is saved for the time without internet.
  useEffect(function () {
    async function prepare() {
      var pages = [trackerPage, profilePage];
      if (isAdmin) {
        pages.push(adminPages);
      }
      await loadEarly(pages);
      startOfflineHelper();
    }
    prepare();
  }, []);

  function openChat() {
    setChatOpen(true);
  }
  function closeChat() {
    setChatOpen(false);
  }

  var askWide = null;
  var askPhone = null;
  var chat = null;
  if (showChat) {
    askWide = (
      <button
        type="button"
        onClick={openChat}
        className="mt-6 flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-night px-3 text-sm text-muted transition-colors hover:border-signal-text/50 hover:text-text"
      >
        <MessageCircleQuestion size={17} aria-hidden="true" />
        Ask a question
        <kbd className="ml-auto rounded-md border border-line px-1.5 py-0.5 font-sans text-[0.6875rem] leading-none">
          {shortcutName()}
        </kbd>
      </button>
    );
    // Not on the admin pages: they have their own buttons down there
    if (section !== "/app/admin") {
      askPhone = (
        <button
          type="button"
          onClick={openChat}
          className="shell-ask fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-30 inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-signal pr-5 pl-4 font-medium text-white shadow-card transition-colors hover:bg-signal-hi md:hidden"
        >
          <MessageCircleQuestion size={20} aria-hidden="true" />
          Ask
        </button>
      );
    }
    chat = (
      <Suspense fallback={null}>
        <chatPanel.Component open={chatOpen} onClose={closeChat} enabled={chatOn} />
      </Suspense>
    );
  }

  // The board and the admin pages need more room than a list of cards
  var width = "max-w-5xl";
  if (section === "/app/tracker" || section === "/app/admin") {
    width = "max-w-7xl";
  }

  var background = null;
  if (LIVE_BACKGROUND_IN_APP) {
    background = <LiveBackground quiet={true} className="fixed inset-x-0 top-0 -z-10 h-lvh w-full" />;
  }

  return (
    <FeedCacheProvider>
      <TrackerProvider>
        <div className="relative isolate min-h-svh md:flex">
          <SkipLink />
          {background}

          {/* Top bar: phones only */}
          <header className="shell-top sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line bg-night/85 px-4 backdrop-blur md:hidden">
            <Logo to="/app/feed" calm={true} />
            <div className="ml-auto flex items-center gap-0.5">
              <ThemeToggle />
              <Bell />
            </div>
            <AccountMenu />
          </header>

          {/* Sidebar: desktop only */}
          <aside className="shell-side sticky top-0 z-20 hidden h-svh w-60 shrink-0 flex-col border-r border-line bg-deep px-4 py-5 md:flex">
            <div className="flex items-center justify-between gap-2">
              <Logo to="/app/feed" calm={true} />
              <Bell />
            </div>
            {askWide}
            <nav className="mt-6 flex flex-col gap-1" aria-label="Main">
              {items.map(function (item) {
                return <SidebarLink key={item.to} item={item} />;
              })}
            </nav>
            <div className="mt-auto flex flex-col gap-1 border-t border-line pt-3">
              <ThemeToggle withLabel={true} />
              <AccountMenu wide={true} />
            </div>
          </aside>

          {/* The page. The key makes each section fade in (under 300 ms). */}
          <main id="page" tabIndex={-1} className="min-w-0 flex-1 px-4 pt-6 pb-28 focus:outline-none md:px-10 md:pt-10 md:pb-16">
            <div className={"mx-auto " + width}>
              <SavedNote />
              <motion.div
                key={section}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              >
                <ErrorCatcher place={location.pathname}>
                  <Suspense fallback={<PageShapes />}>
                    <Outlet />
                  </Suspense>
                </ErrorCatcher>
              </motion.div>
            </div>
          </main>

          {/* Bottom bar: phones only */}
          <nav
            aria-label="Main"
            className="shell-bottom fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-deep/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
          >
            {items.map(function (item) {
              return <BottomLink key={item.to} item={item} />;
            })}
          </nav>
          {askPhone}
          {chat}
          <Congrats />
        </div>
      </TrackerProvider>
    </FeedCacheProvider>
  );
}
