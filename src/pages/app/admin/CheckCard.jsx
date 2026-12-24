import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useOutletContext, useParams } from "react-router-dom";
import { ArrowLeft, Wand2 } from "lucide-react";
import { api } from "@/lib/api.js";
import { useFeedCache } from "@/context/FeedCacheContext.jsx";
import { useToast } from "@/context/ToastContext.jsx";
import Button from "@/components/ui/Button.jsx";
import Chip from "@/components/ui/Chip.jsx";
import Notice from "@/components/ui/Notice.jsx";
import SelectField from "@/components/ui/SelectField.jsx";
import TextField from "@/components/ui/TextField.jsx";
import FeedMessage from "@/components/feed/FeedMessage.jsx";
import MailText from "@/components/admin/MailText.jsx";
import PickMany from "@/components/admin/PickMany.jsx";
import { BRANCH_CODES, branchName } from "@/lib/branches.js";
import { KIND_OPTIONS, TYPE_OPTIONS, countNames, dayLabel, listWords, neededFields, readCardForm, toCardForm } from "@/lib/cardForm.js";
import { hasList, listTitle, studentCount } from "@/lib/lists.js";
import { toIndiaInput, toTime } from "@/lib/dates.js";
import { FIRST_BATCH, LAST_BATCH } from "@/lib/profileForm.js";
import usePageTitle from "@/lib/usePageTitle.js";

// Checking one card: the mail on one side, the boxes on the other. "Show it to students" saves and publishes,
// and then the next card that waits comes up. The same page also fixes cards that are already in the feed
// (admins get a button for that on the card's page).

var STATUS_WORDS = {
  review: "Waits for a check",
  published: "In the feed",
  rejected: "Hidden",
  expired: "Old",
};

function allBatches() {
  var years = [];
  for (var year = FIRST_BATCH; year <= LAST_BATCH; year++) {
    years.push(year);
  }
  return years;
}

function nameOf(card) {
  return card.company || "This card";
}

// A date box that is only half filled in (a day but no time) says that it is empty.
// Without this check, saving would delete the date.
function halfFilledDates() {
  var problems = {};
  var names = ["deadline", "eventDate"];
  for (var i = 0; i < names.length; i++) {
    var element = document.querySelector('input[name="' + names[i] + '"]');
    if (element && element.validity.badInput) {
      problems[names[i]] = "Pick a day and a time.";
    }
  }
  return problems;
}

// { deadline: "..." } with the name in a variable
function makeOne(name, value) {
  var one = {};
  one[name] = value;
  return one;
}

function CheckPage(props) {
  var id = props.id;
  var admin = useOutletContext();
  var cache = useFeedCache();
  var showToast = useToast();
  var navigate = useNavigate();
  var location = useLocation();

  var dataState = useState(null); // { opportunity, missingFields, mail, mergedMails }
  var data = dataState[0];
  var setData = dataState[1];

  var loadErrorState = useState("");
  var loadError = loadErrorState[0];
  var setLoadError = loadErrorState[1];

  var formState = useState(null);
  var form = formState[0];
  var setForm = formState[1];

  var problemsState = useState({});
  var problems = problemsState[0];
  var setProblems = problemsState[1];

  // Where a value came from: "rules" or "ai", for the boxes that "Fill in the gaps" filled
  var hintsState = useState({});
  var hints = hintsState[0];
  var setHints = hintsState[1];

  // "", "save", "show", "hide" or "suggest": which button is working right now
  var busyState = useState("");
  var busy = busyState[0];
  var setBusy = busyState[1];

  // What "Fill in the gaps" found
  var foundState = useState("");
  var foundText = foundState[0];
  var setFoundText = foundState[1];

  var errorState = useState("");
  var error = errorState[0];
  var setError = errorState[1];

  // "", "missing" (show it anyway?) or "hide" (why?)
  var askState = useState("");
  var ask = askState[0];
  var setAsk = askState[1];

  var noteState = useState("");
  var note = noteState[0];
  var setNote = noteState[1];

  var attemptState = useState(0);
  var attempt = attemptState[0];
  var setAttempt = attemptState[1];

  var title = "Check a card";
  if (data && data.opportunity.company) {
    title = "Check " + data.opportunity.company;
  }
  usePageTitle(title);

  useEffect(
    function () {
      var stopped = false;
      async function load() {
        setLoadError("");
        try {
          var answer = await api.get("/api/admin/opportunities/" + id);
          if (!stopped) {
            setData(answer);
            setForm(toCardForm(answer.opportunity));
          }
        } catch (err) {
          if (!stopped) {
            setLoadError(err.message);
          }
        }
      }
      load();
      return function () {
        stopped = true;
      };
    },
    [attempt]
  );

  function retry() {
    setAttempt(attempt + 1);
  }

  // Back to where you came from: the mails, the card itself, or the list of cards to check
  var backTo = "/app/admin/cards";
  var backWords = "All cards to check";
  if (location.state && location.state.backTo) {
    backTo = location.state.backTo;
    backWords = location.state.backWords;
  }
  var back = (
    <Link to={backTo} className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-text">
      <ArrowLeft size={17} aria-hidden="true" />
      {backWords}
    </Link>
  );

  if (loadError) {
    return (
      <div className="flex flex-col gap-5">
        <div>{back}</div>
        <FeedMessage title="We couldn't open this card" text={loadError}>
          <Button onClick={retry}>Try again</Button>
        </FeedMessage>
      </div>
    );
  }
  if (!data || !form) {
    return (
      <div role="status" className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <span className="sr-only">Loading the card</span>
        <div className="skeleton h-96 rounded-2xl" />
        <div className="skeleton h-96 rounded-2xl" />
      </div>
    );
  }

  var card = data.opportunity;
  var needed = neededFields(form.kind);

  // ---------- the boxes ----------

  function setField(name, value) {
    setForm(Object.assign({}, form, makeOne(name, value)));
    setProblems(Object.assign({}, problems, makeOne(name, "")));
    setHints(Object.assign({}, hints, makeOne(name, "")));
    setAsk("");
  }

  function makeChange(name) {
    return function (value) {
      setField(name, value);
    };
  }

  function handleNames(event) {
    setField("names", event.target.value);
  }

  // "All" and single branches don't go together
  function changeBranches(list) {
    var last = list[list.length - 1];
    if (last === "All") {
      setField("branches", ["All"]);
      return;
    }
    var single = [];
    for (var i = 0; i < list.length; i++) {
      if (list[i] !== "All") {
        single.push(list[i]);
      }
    }
    setField("branches", single);
  }

  // ---------- talking to the server ----------

  // Puts the card the server sent back into the page
  function takeCard(answer) {
    setData(function (current) {
      return Object.assign({}, current, {
        opportunity: answer.opportunity,
        missingFields: answer.missingFields || current.missingFields,
      });
    });
    setForm(toCardForm(answer.opportunity));
    setHints({});
    cache.clear(); // the feed may show this card
  }

  // Saves what changed. Gives back the saved card, or null when a box is not right.
  async function saveChanges() {
    var result = readCardForm(form, card);
    var found = Object.assign({}, result.problems, halfFilledDates());
    setProblems(found);
    if (Object.keys(found).length > 0) {
      setError("Look at the red boxes first.");
      return null;
    }
    if (Object.keys(result.changes).length === 0) {
      return card;
    }
    var answer = await api.patch("/api/admin/opportunities/" + id, result.changes);
    takeCard(answer);
    return answer.opportunity;
  }

  async function handleSave() {
    setBusy("save");
    setError("");
    setAsk("");
    try {
      var saved = await saveChanges();
      if (saved) {
        showToast("Saved.");
      }
    } catch (err) {
      setError(err.message);
    }
    setBusy("");
  }

  // After a card was shown or hidden. A card that waited is done now, so the next one comes up.
  // Any other card stays on the screen, so you can change your mind.
  async function finish(answer) {
    admin.reload();
    if (card.status !== "review") {
      takeCard(answer);
      return;
    }
    cache.clear();
    try {
      var next = await api.get("/api/admin/review?limit=1&page=1");
      if (next.items.length > 0) {
        navigate("/app/admin/cards/" + next.items[0]._id, { replace: true });
        return;
      }
    } catch (err) {
      // then just go to the list
    }
    navigate("/app/admin/cards", { replace: true });
  }

  async function show(anyway) {
    setBusy("show");
    setError("");
    setAsk("");
    try {
      var saved = await saveChanges();
      if (!saved) {
        setBusy("");
        return;
      }
      var body = {};
      if (anyway) {
        body.force = true;
      }
      var answer = await api.post("/api/admin/opportunities/" + id + "/publish", body);
      showToast(nameOf(saved) + " is in the feed now.");
      await finish(answer);
    } catch (err) {
      var missing = null;
      if (err.status === 400 && err.data) {
        missing = err.data.missingFields;
      }
      if (!missing) {
        setError(err.message);
      } else if (missing.indexOf("company") !== -1) {
        // Without a company a card can't be shown at all
        setProblems({ company: "Add the company name first." });
      } else {
        setData(function (current) {
          return Object.assign({}, current, { missingFields: missing });
        });
        setAsk("missing");
      }
    }
    setBusy("");
  }

  function handleShow() {
    show(false);
  }

  function handleShowAnyway() {
    show(true);
  }

  function askHide() {
    setError("");
    setAsk("hide");
  }

  function cancelAsk() {
    setAsk("");
  }

  async function handleHide() {
    setBusy("hide");
    setError("");
    try {
      var body = {};
      if (note.trim() !== "") {
        body.note = note.trim();
      }
      var answer = await api.post("/api/admin/opportunities/" + id + "/reject", body);
      showToast(nameOf(card) + " is hidden now.");
      setAsk("");
      await finish(answer);
    } catch (err) {
      setError(err.message);
    }
    setBusy("");
  }

  // Reads the mail again and fills only the empty boxes. Nothing is saved until you press a button.
  async function handleSuggest() {
    setBusy("suggest");
    setError("");
    setFoundText("");
    try {
      var answer = await api.post("/api/admin/opportunities/" + id + "/suggest");
      var nextForm = Object.assign({}, form);
      var nextHints = {};
      var count = 0;
      for (var name in answer.suggestions) {
        var found = answer.suggestions[name];
        if (nextForm[name] !== "") {
          continue;
        }
        if (name === "deadline" || name === "eventDate") {
          nextForm[name] = toIndiaInput(toTime(found.value));
        } else {
          nextForm[name] = String(found.value);
        }
        nextHints[name] = found.source;
        count = count + 1;
      }
      setForm(nextForm);
      setHints(nextHints);

      if (count > 1) {
        setFoundText("We filled in " + count + " boxes. Please check them.");
      } else if (count === 1) {
        setFoundText("We filled in 1 box. Please check it.");
      } else if (answer.missing.length === 0) {
        setFoundText("Nothing important is missing here.");
      } else {
        setFoundText("We found nothing more in the mail.");
      }
    } catch (err) {
      if (err.status === 503) {
        setError("We found nothing more in the mail. AI could help here, but the server has no key for it (GROQ_API_KEY).");
      } else {
        setError(err.message);
      }
    }
    setBusy("");
  }

  // ---------- what you see ----------

  // A small mark at the end of a label
  function markFor(name) {
    if (hints[name] === "ai") {
      return <Chip tone="blue">Found by AI, check it</Chip>;
    }
    if (hints[name]) {
      return <Chip tone="blue">Found in the mail</Chip>;
    }
    if (needed.indexOf(name) !== -1 && form[name] === "") {
      return <Chip tone="rose">Still empty</Chip>;
    }
    return null;
  }

  function box(name, label, more) {
    return (
      <TextField
        label={label}
        name={name}
        type={more.type}
        value={form[name]}
        onChange={makeChange(name)}
        error={problems[name]}
        hint={more.hint}
        placeholder={more.placeholder}
        inputMode={more.inputMode}
        maxLength={more.maxLength}
        labelSide={markFor(name)}
        autoComplete="off"
      />
    );
  }

  // Tests, interviews and results are for a list of students. Here you can correct the list.
  var namesBox = null;
  if (hasList(form)) {
    namesBox = (
      <div className="sm:col-span-2">
        <label htmlFor="card-names" className="text-sm font-medium">
          {listTitle(form)}
        </label>
        <textarea
          id="card-names"
          value={form.names}
          onChange={handleNames}
          rows={6}
          spellCheck={false}
          placeholder={"Asha Rao, 24BIT0123\nRavi Kumar, 24BCE0456"}
          className="mt-1.5 block w-full resize-y rounded-xl border border-line bg-night px-4 py-3 text-base leading-relaxed placeholder:text-muted/75 focus:border-signal-text focus:ring-4 focus:ring-signal/20 focus:outline-none"
        />
        <p className="mt-1.5 text-sm text-muted">
          One student on every line: the name, a comma, the register number. Right now: {studentCount(countNames(form.names))}.
        </p>
      </div>
    );
  }

  var question = null;
  if (ask === "missing") {
    question = (
      <Notice>
        <p className="font-medium">Still empty: {listWords(data.missingFields)}.</p>
        <p className="mt-1">You can show the card like this, but students will miss that part.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" onClick={handleShowAnyway}>
            Show it anyway
          </Button>
          <Button size="sm" variant="ghost" onClick={cancelAsk} autoFocus={true}>
            Wait, I'll fill it in
          </Button>
        </div>
      </Notice>
    );
  } else if (ask === "hide") {
    question = (
      <div className="rounded-xl border border-line bg-panel-hi/60 p-4">
        <TextField
          label="Why do you hide it?"
          value={note}
          onChange={setNote}
          maxLength={300}
          placeholder="It is not about a job"
          hint="Only admins see this. You can leave it empty."
          autoComplete="off"
          autoFocus={true}
        />
        <div className="mt-4 flex flex-wrap gap-2">
          <Button onClick={handleHide} busy={busy === "hide"} disabled={busy !== ""}>
            Hide it
          </Button>
          <Button variant="ghost" onClick={cancelAsk}>
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  var problemBox = null;
  if (error) {
    problemBox = <Notice tone="error">{error}</Notice>;
  }

  // Which buttons: a card in the feed can be saved or hidden, any other card can be shown
  var hideButton = null;
  if (card.status !== "rejected") {
    hideButton = (
      <Button variant="outline" size="lg" onClick={askHide} disabled={busy !== ""} className="max-sm:px-4">
        Hide it
      </Button>
    );
  }
  var buttons;
  if (card.status === "published") {
    buttons = (
      <>
        <Button size="lg" onClick={handleSave} busy={busy === "save"} disabled={busy !== ""}>
          Save
        </Button>
        {hideButton}
      </>
    );
  } else {
    buttons = (
      <>
        <Button size="lg" onClick={handleShow} busy={busy === "show"} disabled={busy !== ""}>
          Show it to students
        </Button>
        <Button variant="outline" size="lg" onClick={handleSave} busy={busy === "save"} disabled={busy !== ""} className="max-sm:px-4">
          Only save
        </Button>
        {hideButton}
      </>
    );
  }

  // While we ask something, only the answers to that question can be pressed
  if (question) {
    buttons = null;
  }

  var seeCard = null;
  if (card.status === "published") {
    seeCard = (
      <Link to={"/app/feed/" + id} className="text-sm font-medium text-signal-text underline-offset-4 hover:underline">
        See the card
      </Link>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        {back}
        <span className="ml-auto flex items-center gap-3">
          {seeCard}
          <Chip>{STATUS_WORDS[card.status] || card.status}</Chip>
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] lg:items-start">
        <div className="min-w-0 lg:sticky lg:top-6">
          <MailText mail={data.mail} mergedMails={data.mergedMails} />
        </div>

        <section className="min-w-0 rounded-2xl border border-line bg-panel p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-semibold">What students will see</h2>
            <Button variant="outline" size="sm" onClick={handleSuggest} busy={busy === "suggest"} disabled={busy !== ""}>
              <Wand2 size={15} aria-hidden="true" />
              Fill in the gaps
            </Button>
          </div>
          <p role="status" className="mt-2 text-sm text-muted empty:hidden">
            {foundText}
          </p>

          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <SelectField label="What is it?" value={form.kind} choices={KIND_OPTIONS} onChange={makeChange("kind")} />
            <SelectField label="For what?" value={form.type} choices={TYPE_OPTIONS} onChange={makeChange("type")} />
            <div className="sm:col-span-2">{box("company", "Company", { maxLength: 100 })}</div>
            <div className="sm:col-span-2">{box("role", "Job", { maxLength: 200, placeholder: "Software Engineer Intern" })}</div>
            <div className="max-xl:sm:col-span-2">{box("deadline", "Last day to apply", { type: "datetime-local" })}</div>
            <div className="max-xl:sm:col-span-2">{box("eventDate", dayLabel(form.kind), { type: "datetime-local" })}</div>
            <div className="sm:col-span-2">{box("applyLink", "Link to apply", { maxLength: 500, placeholder: "https://", inputMode: "url" })}</div>
            {box("ctc", "Salary", { maxLength: 100, placeholder: "12 LPA" })}
            {box("stipend", "Stipend", { maxLength: 100, placeholder: "INR 40,000 per month" })}
            <div className="sm:col-span-2">{box("location", "Place", { maxLength: 300 })}</div>
            <div className="sm:col-span-2">{box("mapLink", "Link to the map", { maxLength: 500, placeholder: "https://maps.app.goo.gl/", inputMode: "url" })}</div>
            {namesBox}
            <div className="sm:col-span-2">
              <PickMany
                label="Which branches?"
                choices={["All"].concat(BRANCH_CODES)}
                value={form.branches}
                nameOf={branchName}
                onChange={changeBranches}
                hint="CSE also counts for AIML, DS and the other CSE branches. Pick none if the mail doesn't say."
              />
            </div>
            <div className="sm:col-span-2">
              <PickMany
                label="Which batch?"
                choices={allBatches()}
                value={form.batches}
                onChange={makeChange("batches")}
                hint="The year they finish. Pick none if the mail doesn't say."
              />
            </div>
            {box("minCgpa", "Lowest CGPA", { inputMode: "decimal", placeholder: "7.5", maxLength: 5 })}
            {box("maxBacklogs", "Backlogs allowed", { inputMode: "numeric", placeholder: "0", maxLength: 4 })}
            <div className="sm:col-span-2">
              {box("relatedKey", "Story name", {
                maxLength: 100,
                hint: "Cards with the same story name show up together, under \"The story so far\".",
              })}
            </div>
          </div>

          {/* On wide screens the buttons stay in view while you scroll through the boxes */}
          <div className="z-10 -mx-5 mt-6 -mb-5 flex flex-col gap-4 rounded-b-2xl border-t border-line bg-panel p-5 sm:-mx-6 sm:-mb-6 sm:px-6 md:sticky md:bottom-0">
            {question}
            {problemBox}
            <div className="flex flex-wrap gap-2.5 empty:hidden">{buttons}</div>
          </div>
        </section>
      </div>
    </div>
  );
}

// The key makes React start over with a clean form for the next card
export default function CheckCard() {
  var params = useParams();
  return <CheckPage key={params.id} id={params.id} />;
}
