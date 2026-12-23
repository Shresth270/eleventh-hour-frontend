import { NavLink, Outlet, useLocation } from "react-router-dom";
import { motion } from "motion/react";
import { Newspaper, KanbanSquare, UserRound, ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext.jsx";
import { FeedCacheProvider } from "@/context/FeedCacheContext.jsx";
import Logo from "@/components/ui/Logo.jsx";
import ThemeToggle from "@/components/ui/ThemeToggle.jsx";
import LiveBackground from "@/components/ui/LiveBackground.jsx";
import AccountMenu from "./AccountMenu.jsx";
import { LIVE_BACKGROUND_IN_APP } from "@/config.js";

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

export default function AppShell() {
  var auth = useAuth();
  var location = useLocation();
  var items = visibleItems(auth.user);

  var background = null;
  if (LIVE_BACKGROUND_IN_APP) {
    background = <LiveBackground quiet={true} className="fixed inset-x-0 top-0 -z-10 h-lvh w-full" />;
  }

  return (
    <FeedCacheProvider>
      <div className="relative isolate min-h-svh md:flex">
        {background}

        {/* Top bar: phones only */}
        <header className="shell-top sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line bg-night/85 px-4 backdrop-blur md:hidden">
          <Logo to="/app/feed" calm={true} />
          <div className="ml-auto">
            <ThemeToggle />
          </div>
          <AccountMenu />
        </header>

        {/* Sidebar: desktop only */}
        <aside className="shell-side sticky top-0 z-20 hidden h-svh w-60 shrink-0 flex-col border-r border-line bg-deep px-4 py-5 md:flex">
          <Logo to="/app/feed" calm={true} />
          <nav className="mt-8 flex flex-col gap-1" aria-label="Main">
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
        <main className="min-w-0 flex-1 px-4 pt-6 pb-28 md:px-10 md:pt-10 md:pb-16">
          <motion.div
            key={sectionOf(location.pathname)}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="mx-auto max-w-5xl"
          >
            <Outlet />
          </motion.div>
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
      </div>
    </FeedCacheProvider>
  );
}
