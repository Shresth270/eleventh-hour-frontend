import { motion } from "motion/react";
import { Check, ChevronDown } from "lucide-react";
import SearchBox from "./SearchBox.jsx";
import { KIND_CHOICES, TYPE_CHOICES, anyFilter } from "@/lib/feedFilters.js";

// The two tabs, the search box and the filters above the feed.
//   filters               see lib/feedFilters.js
//   onChange(changes)     for example onChange({ type: "internship" })
//   onClear()             back to showing everything

var TABS = [
  { value: "soon", label: "Coming up" },
  { value: "new", label: "Newest" },
];

// A round filter button. Blue when it is on.
var PILL =
  "h-9 shrink-0 cursor-pointer rounded-full border text-sm font-medium whitespace-nowrap transition-colors duration-150 ";
var PILL_OFF = "border-line bg-panel text-muted hover:border-signal-text/50 hover:text-text ";
var PILL_ON = "border-signal/50 bg-signal/15 text-text ";

function Tabs(props) {
  var buttons = [];
  for (var i = 0; i < TABS.length; i++) {
    var tab = TABS[i];
    var active = tab.value === props.value;
    var colour = "text-muted hover:text-text";
    var pill = null;
    if (active) {
      colour = "text-white";
      // The blue pill slides to the tab you press
      pill = (
        <motion.span
          layoutId="feed-tab"
          className="absolute inset-0 rounded-lg bg-signal"
          transition={{ type: "spring", stiffness: 500, damping: 36 }}
        />
      );
    }
    buttons.push(
      <button
        key={tab.value}
        type="button"
        aria-pressed={active}
        onClick={makeHandler(tab.value)}
        className={"relative h-9 flex-1 cursor-pointer rounded-lg px-4 text-sm font-medium transition-colors duration-150 " + colour}
      >
        {pill}
        <span className="relative">{tab.label}</span>
      </button>
    );
  }

  function makeHandler(value) {
    return function () {
      props.onChange({ tab: value });
    };
  }

  return <div className="flex w-full rounded-xl border border-line bg-panel p-1 sm:w-64">{buttons}</div>;
}

function PillSelect(props) {
  var colours = PILL_OFF;
  if (props.value) {
    colours = PILL_ON;
  }

  var options = [];
  for (var i = 0; i < props.choices.length; i++) {
    options.push(
      <option key={props.choices[i].value} value={props.choices[i].value} className="bg-panel text-text">
        {props.choices[i].label}
      </option>
    );
  }

  function handleChange(event) {
    props.onPick(event.target.value);
  }

  return (
    <div className="relative shrink-0">
      <select
        value={props.value}
        onChange={handleChange}
        aria-label={props.label}
        className={PILL + colours + "appearance-none pr-9 pl-4"}
      >
        {options}
      </select>
      <ChevronDown
        size={15}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-muted"
      />
    </div>
  );
}

export default function FeedFilters(props) {
  var filters = props.filters;

  function pickType(value) {
    props.onChange({ type: value });
  }
  function pickKind(value) {
    props.onChange({ kind: value });
  }
  function toggleFits() {
    props.onChange({ fits: !filters.fits });
  }
  function search(text) {
    props.onChange({ q: text });
  }

  var fitsColours = PILL_OFF;
  var fitsIcon = null;
  if (filters.fits) {
    fitsColours = PILL_ON;
    fitsIcon = <Check size={15} strokeWidth={2.5} className="-ml-0.5 text-signal-text" aria-hidden="true" />;
  }

  var clear = null;
  if (anyFilter(filters)) {
    clear = (
      <button
        type="button"
        onClick={props.onClear}
        className="h-9 shrink-0 cursor-pointer px-2 text-sm font-medium text-signal-text underline-offset-4 hover:underline"
      >
        Show everything
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={filters.tab} onChange={props.onChange} />
        <SearchBox value={filters.q} onSearch={search} />
      </div>

      {/* On phones this row can be pushed sideways */}
      <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 py-0.5 [scrollbar-width:none] md:mx-0 md:px-0">
        <button
          type="button"
          aria-pressed={filters.fits}
          onClick={toggleFits}
          className={PILL + fitsColours + "inline-flex items-center gap-1.5 px-4"}
        >
          {fitsIcon}
          Hide what I can't apply to
        </button>
        <PillSelect label="Type" value={filters.type} choices={TYPE_CHOICES} onPick={pickType} />
        <PillSelect label="Kind of mail" value={filters.kind} choices={KIND_CHOICES} onPick={pickKind} />
        {clear}
      </div>
    </div>
  );
}
