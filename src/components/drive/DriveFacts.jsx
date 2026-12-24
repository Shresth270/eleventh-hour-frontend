import { ArrowUpRight } from "lucide-react";
import { safeLink } from "@/lib/drives.js";

// Everything the mail said, as a small table: pay, place, who it is for.
//   item

function addRow(rows, label, value) {
  if (value === "" || value === null || value === undefined) {
    return;
  }
  rows.push(
    <div key={label} className="flex flex-col gap-0.5 border-t border-line py-3 first:border-t-0 first:pt-0 last:pb-0 sm:flex-row sm:gap-4">
      <dt className="shrink-0 text-sm text-muted sm:w-32 sm:leading-6">{label}</dt>
      <dd className="min-w-0 leading-6 break-words">{value}</dd>
    </div>
  );
}

export default function DriveFacts(props) {
  var item = props.item;
  var rules = item.eligibility || {};
  var rows = [];

  addRow(rows, "Job", item.role);
  addRow(rows, "Salary", item.ctc);
  addRow(rows, "Stipend", item.stipend);

  var placeLabel = "Place";
  if (item.kind === "test" || item.kind === "interview") {
    placeLabel = "Where";
  }
  addRow(rows, placeLabel, item.location);

  var map = safeLink(item.mapLink);
  if (map !== "") {
    addRow(
      rows,
      "Map",
      <a
        href={map}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 font-medium text-signal-text underline-offset-4 hover:underline"
      >
        Open the map
        <ArrowUpRight size={15} aria-hidden="true" />
      </a>
    );
  }

  if (rules.branches && rules.branches.length > 0) {
    var branches = rules.branches.join(", ");
    if (rules.branches.indexOf("All") !== -1) {
      branches = "All branches";
    }
    addRow(rows, "Branches", branches);
  }
  if (rules.batches && rules.batches.length > 0) {
    addRow(rows, "Batch", rules.batches.join(", "));
  }
  if (rules.minCgpa) {
    addRow(rows, "CGPA", rules.minCgpa + " or more");
  }
  if (rules.maxBacklogs === 0) {
    addRow(rows, "Backlogs", "None allowed");
  } else if (rules.maxBacklogs > 0) {
    addRow(rows, "Backlogs", "At most " + rules.maxBacklogs);
  }

  if (rows.length === 0) {
    return null;
  }
  return (
    <section className="rounded-2xl border border-line bg-panel p-5 sm:p-6">
      <h2 className="font-display text-lg font-semibold">What the mail says</h2>
      <dl className="mt-4">{rows}</dl>
    </section>
  );
}
