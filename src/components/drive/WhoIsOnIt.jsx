import { Check, UserRoundSearch } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext.jsx";
import FileLinks from "./FileLinks.jsx";
import { isForAllWhoApplied, listTitle, studentCount } from "@/lib/lists.js";

// Who takes this test, who is called for the interview, who got selected.
// Fewer than 30 students: their names. More: the Excel or PDF file. And always: are you one of them?
//   item          with list: { total, you, details, people, hasNumbers, files }
//   attachments   names of the files in the mail

// What the list says about you: "Reporting time  8.30 AM"
function YourDetails(props) {
  if (props.details.length === 0) {
    return null;
  }
  var rows = [];
  for (var i = 0; i < props.details.length; i++) {
    rows.push(
      <div key={i} className="flex flex-wrap gap-x-2">
        <dt className="text-muted">{props.details[i].label}:</dt>
        <dd className="min-w-0 font-medium break-words">{props.details[i].value}</dd>
      </div>
    );
  }
  return <dl className="mt-1.5 flex flex-col gap-0.5 text-sm leading-relaxed">{rows}</dl>;
}

function YouAreOnIt(props) {
  var words = "You are on this list. Good luck!";
  if (props.kind === "result") {
    words = "This is you. Congratulations!";
  }
  return (
    <div className="mt-4 flex items-start gap-3 rounded-xl border border-mint/35 bg-mint/10 px-4 py-3">
      <Check size={18} strokeWidth={2.5} className="mt-0.5 shrink-0 text-mint-text" aria-hidden="true" />
      <div className="min-w-0">
        <p className="font-medium text-mint-text">{words}</p>
        <YourDetails details={props.details} />
      </div>
    </div>
  );
}

// Your full name is on it, but we can't check the register number
function MaybeYou(props) {
  var why = "The list has no register numbers, so we can't be sure.";
  if (props.hasNumbers) {
    why = (
      <>
        <Link to="/app/profile" className="font-medium text-signal-text underline-offset-4 hover:underline">
          Add your register number
        </Link>{" "}
        to your profile, then we know for sure.
      </>
    );
  }
  return (
    <div className="mt-4 flex items-start gap-3 rounded-xl border border-signal/30 bg-signal-soft px-4 py-3">
      <UserRoundSearch size={18} className="mt-0.5 shrink-0 text-signal-text" aria-hidden="true" />
      <div className="min-w-0">
        <p className="font-medium">Your name is on this list. Is it you?</p>
        <p className="mt-0.5 text-sm text-muted">{why}</p>
        <YourDetails details={props.details} />
      </div>
    </div>
  );
}

function Person(props) {
  var person = props.person;
  var colours = "border-line bg-night";
  if (person.isYou) {
    colours = "border-mint/45 bg-mint/10";
  }
  var regNo = null;
  if (person.regNo && person.name) {
    regNo = <span className="block text-sm text-muted tabular-nums">{person.regNo}</span>;
  }
  var you = null;
  if (person.isYou) {
    you = <span className="ml-auto shrink-0 text-sm font-medium text-mint-text">You</span>;
  }
  return (
    <li className={"flex min-w-0 items-center gap-3 rounded-xl border px-3.5 py-2.5 " + colours}>
      <span aria-hidden="true" className="w-5 shrink-0 text-right text-sm text-muted tabular-nums">
        {props.number}
      </span>
      <span className="min-w-0">
        <span className="block leading-snug font-medium break-words">{person.name || person.regNo}</span>
        {regNo}
      </span>
      {you}
    </li>
  );
}

export default function WhoIsOnIt(props) {
  var auth = useAuth();
  var item = props.item;
  var list = item.list || { total: 0, you: "", details: [], people: [], hasNumbers: false, files: [] };

  var text = "";
  if (list.total > 0) {
    text = studentCount(list.total);
  } else if (list.files.length > 0) {
    text = "The names are in the file that came with the mail.";
  } else if (isForAllWhoApplied(item)) {
    text = "Every student who applied.";
  } else if (props.attachments.length > 0) {
    text = "The mail doesn't name them. The names may be in the file that came with it.";
  } else {
    text = "The mail doesn't name them.";
  }

  var you = null;
  if (list.you === "yes") {
    you = <YouAreOnIt kind={item.kind} details={list.details} />;
  } else if (list.you === "maybe") {
    you = <MaybeYou hasNumbers={list.hasNumbers} details={list.details} />;
  } else if (list.you === "no" && auth.user && auth.user.regNo === "" && list.hasNumbers) {
    you = (
      <p className="mt-3 text-sm text-muted">
        <Link to="/app/profile" className="font-medium text-signal-text underline-offset-4 hover:underline">
          Add your register number
        </Link>{" "}
        to your profile, and we tell you when you are on a list.
      </p>
    );
  } else if (list.you === "no") {
    you = <p className="mt-3 text-sm text-muted">You are not on this list.</p>;
  }

  var people = null;
  if (list.people.length > 0) {
    var rows = [];
    for (var i = 0; i < list.people.length; i++) {
      rows.push(<Person key={i} number={i + 1} person={list.people[i]} />);
    }
    people = <ol className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">{rows}</ol>;
  }

  var files = null;
  if (list.files.length > 0) {
    var above = null;
    if (list.total > 0 && list.people.length === 0) {
      above = <p className="mb-3">That is a long list. Open the file to see all the names.</p>;
    }
    files = (
      <div className="mt-5">
        {above}
        <FileLinks files={list.files} big={list.people.length === 0} />
      </div>
    );
  }

  return (
    <section className="rounded-2xl border border-line bg-panel p-5 sm:p-6">
      <h2 className="font-display text-lg font-semibold">{listTitle(item)}</h2>
      <p className="mt-1 text-sm text-muted">{text}</p>
      {you}
      {people}
      {files}
    </section>
  );
}
