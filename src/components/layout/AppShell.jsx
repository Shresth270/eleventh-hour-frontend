import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { Newspaper, KanbanSquare, UserRound, ShieldCheck, LogOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext.jsx";
import Logo from "@/components/ui/Logo.jsx";
import ThemeToggle from "@/components/ui/ThemeToggle.jsx";
import LiveBackground from "@/components/ui/LiveBackground.jsx";
import { LIVE_BACKGROUND_IN_APP } from "@/config.js";

// The frame around every logged-in page:
// a sidebar on desktop, a bottom bar on phones, and an animated page area in the middle.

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
  var navigate = useNavigate();
  var items = visibleItems(auth.user);

  function handleLogout() {
    auth.logout();
    navigate("/", { replace: true });
  }

  var userName = auth.user ? auth.user.name : "Preview";

  return (
    <div className="relative isolate min-h-svh md:flex">
      {LIVE_BACKGROUND_IN_APP ? <LiveBackground quiet={true} className="fixed inset-x-0 top-0 -z-10 h-lvh w-full" /> : null}

      {/* Top bar: phones only */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-night/85 px-4 backdrop-blur md:hidden">
        <Logo to="/app/feed" calm={true} />
        <ThemeToggle />
      </header>

      {/* Sidebar: desktop only */}
      <aside className="sticky top-0 hidden h-svh w-60 shrink-0 flex-col border-r border-line bg-deep px-4 py-5 md:flex">
        <Logo to="/app/feed" calm={true} />
        <nav className="mt-8 flex flex-col gap-1" aria-label="Main">
          {items.map(function (item) {
            return <SidebarLink key={item.to} item={item} />;
          })}
        </nav>
        <div className="mt-auto border-t border-line pt-4">
          <ThemeToggle withLabel={true} />
          <p className="mt-3 truncate px-3 text-sm font-medium">{userName}</p>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-2 flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted transition-colors hover:bg-panel hover:text-text"
          >
            <LogOut size={18} aria-hidden="true" />
            Log out
          </button>
        </div>
      </aside>

      {/* Page area. The key makes each route animate in (under 300 ms). */}
      <main className="min-w-0 flex-1 px-4 pt-6 pb-28 md:px-10 md:pt-10 md:pb-12">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="mx-auto max-w-5xl"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom bar: phones only */}
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-deep/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      >
        {items.map(function (item) {
          return <BottomLink key={item.to} item={item} />;
        })}
      </nav>
    </div>
  );
}
