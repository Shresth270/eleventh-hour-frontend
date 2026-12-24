import { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { api } from "@/lib/api.js";

// The frame of the admin pages: a title and three tabs. The numbers are loaded here once,
// and the pages inside get them with useOutletContext(): { stats, error, reload }

function Tab(props) {
  return (
    <NavLink
      to={props.to}
      end={props.end}
      className={function (state) {
        var colours = "border-transparent text-muted hover:text-text";
        if (state.isActive) {
          colours = "border-signal-text text-text";
        }
        return "inline-flex h-11 shrink-0 items-center gap-2 border-b-2 px-1 text-sm font-medium transition-colors " + colours;
      }}
    >
      {props.children}
    </NavLink>
  );
}

export default function Admin() {
  var statsState = useState(null);
  var stats = statsState[0];
  var setStats = statsState[1];

  var errorState = useState("");
  var error = errorState[0];
  var setError = errorState[1];

  async function reload() {
    setError("");
    try {
      var data = await api.get("/api/admin/stats");
      setStats(data);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(function () {
    reload();
  }, []);

  var badge = null;
  if (stats && stats.opportunities.review > 0) {
    badge = (
      <span className="grid h-5 min-w-5 place-items-center rounded-full bg-signal px-1.5 text-xs leading-none font-semibold text-white tabular-nums">
        {stats.opportunities.review}
      </span>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="font-display text-3xl font-semibold">Admin</h1>
        <nav aria-label="Admin pages" className="-mx-4 mt-3 flex gap-6 overflow-x-auto border-b border-line px-4 [scrollbar-width:none] md:mx-0 md:px-0">
          <Tab to="/app/admin" end={true}>
            Numbers
          </Tab>
          <Tab to="/app/admin/cards">Check cards {badge}</Tab>
          <Tab to="/app/admin/mails">Mails</Tab>
        </nav>
      </header>
      <Outlet context={{ stats: stats, error: error, reload: reload }} />
    </div>
  );
}
