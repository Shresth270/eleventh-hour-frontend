import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { api } from "@/lib/api.js";
import { useAuth } from "@/context/AuthContext.jsx";
import { useFeedCache } from "@/context/FeedCacheContext.jsx";
import { useToast } from "@/context/ToastContext.jsx";
import { useTracker } from "@/context/TrackerContext.jsx";
import SelectField from "@/components/ui/SelectField.jsx";
import TextField from "@/components/ui/TextField.jsx";
import InstallBox from "@/components/profile/InstallBox.jsx";
import ProfileRing from "@/components/profile/ProfileRing.jsx";
import SkillsBox from "@/components/profile/SkillsBox.jsx";
import { BRANCHES } from "@/lib/branches.js";
import { FIRST_BATCH, LAST_BATCH, checkField, howFull, toForm } from "@/lib/profileForm.js";
import usePageTitle from "@/lib/usePageTitle.js";

// Your profile. Every box saves by itself when you leave it, so there is no Save button to forget.
// Your CGPA, branch, batch and backlogs decide which cards say "You can apply".

function branchChoices() {
  return [{ value: "", label: "Pick your branch" }].concat(BRANCHES);
}

function batchChoices() {
  var choices = [{ value: "", label: "Pick a year" }];
  for (var year = FIRST_BATCH; year <= LAST_BATCH; year++) {
    choices.push({ value: String(year), label: String(year) });
  }
  return choices;
}

// "Saving..." or "Saved", at the end of a label
function SaveMark(props) {
  if (props.state === "saving") {
    return <span className="text-sm text-muted">Saving...</span>;
  }
  if (props.state === "saved") {
    return (
      <span className="inline-flex items-center gap-1 text-sm font-medium text-mint-text">
        <Check size={14} strokeWidth={2.5} aria-hidden="true" />
        Saved
      </span>
    );
  }
  return null;
}

function Box(props) {
  return (
    <section className="rounded-2xl border border-line bg-panel p-5 sm:p-6">
      <h2 className="font-display text-lg font-semibold">{props.title}</h2>
      <p className="mt-1 text-sm text-muted">{props.text}</p>
      <div className="mt-5">{props.children}</div>
    </section>
  );
}

function ProfileForm(props) {
  var auth = useAuth();
  var cache = useFeedCache();
  var showToast = useToast();
  var tracker = useTracker();
  var user = props.user;

  // What is in the boxes right now
  var formState = useState(function () {
    return toForm(user);
  });
  var form = formState[0];
  var setForm = formState[1];

  // One message per box that is not right, and one "saving" / "saved" per box
  var problemsState = useState({});
  var problems = problemsState[0];
  var setProblems = problemsState[1];

  var marksState = useState({});
  var marks = marksState[0];
  var setMarks = marksState[1];

  var timersRef = useRef([]);
  useEffect(function () {
    return function () {
      for (var i = 0; i < timersRef.current.length; i++) {
        clearTimeout(timersRef.current[i]);
      }
    };
  }, []);

  function put(setter, name, value) {
    setter(function (current) {
      var next = Object.assign({}, current);
      next[name] = value;
      return next;
    });
  }

  // Sends one field to the server
  async function save(name, value) {
    var body = {};
    body[name] = value;
    put(setMarks, name, "saving");
    try {
      var data = await api.patch("/api/auth/me", body);
      auth.updateUser(data.user);
      cache.clear(); // the feed has to check every card again
      if (name === "regNo" || name === "name") {
        tracker.refresh(); // and maybe you are on a list now
      }

      var saved = toForm(data.user);
      if (name !== "skills") {
        put(setForm, name, saved[name]);
      }
      // A new register number also fills in the branch and the batch
      if (name === "regNo" && (saved.branch !== toForm(user).branch || saved.batch !== toForm(user).batch)) {
        put(setForm, "branch", saved.branch);
        put(setForm, "batch", saved.batch);
        showToast("We filled in your branch and batch from your register number. Please check them.");
      }

      put(setMarks, name, "saved");
      timersRef.current.push(
        setTimeout(function () {
          put(setMarks, name, "");
        }, 2500)
      );
    } catch (err) {
      put(setMarks, name, "");
      if (name === "skills") {
        auth.updateUser(user); // back to how it was
        showToast(err.message);
      } else if (err.status !== 401) {
        put(setProblems, name, err.message);
      }
    }
  }

  // Leaving a box: check it, and save it when it changed
  function leave(name, text) {
    var before = toForm(user)[name];
    if (text.trim() === before) {
      put(setProblems, name, "");
      return;
    }
    var result = checkField(name, text);
    put(setProblems, name, result.problem);
    if (result.problem) {
      return;
    }
    save(name, result.value);
  }

  function makeChange(name) {
    return function (text) {
      put(setForm, name, text);
      if (problems[name]) {
        put(setProblems, name, "");
      }
    };
  }

  function makeLeave(name) {
    return function () {
      leave(name, form[name]);
    };
  }

  // Lists save as soon as you pick something
  function makePick(name) {
    return function (value) {
      put(setForm, name, value);
      leave(name, value);
    };
  }

  function saveSkills(list) {
    auth.updateUser(Object.assign({}, user, { skills: list })); // show it at once
    save("skills", list);
  }

  // Enter saves the box you are in
  function handleSubmit(event) {
    event.preventDefault();
    if (document.activeElement) {
      document.activeElement.blur();
    }
  }

  function field(name, label, more) {
    return (
      <TextField
        label={label}
        name={name}
        value={form[name]}
        onChange={makeChange(name)}
        onBlur={makeLeave(name)}
        error={problems[name]}
        labelSide={<SaveMark state={marks[name]} />}
        hint={more.hint}
        placeholder={more.placeholder}
        inputMode={more.inputMode}
        autoComplete={more.autoComplete || "off"}
        autoCapitalize={more.autoCapitalize}
        maxLength={more.maxLength}
      />
    );
  }

  var full = howFull(user);
  var ringTitle = "Your profile is full";
  var ringText = "Nothing is missing. Nice!";
  if (full.next !== "") {
    ringTitle = "Next, add " + full.next;
    ringText = "The important things are done. This one is good to have.";
  }
  if (full.needed) {
    ringText = "We need it to tell you what you can apply to.";
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <button type="submit" className="hidden" tabIndex={-1} aria-hidden="true" />

      <section className="flex flex-col items-start gap-5 rounded-3xl border border-line bg-panel p-5 shadow-card sm:flex-row sm:items-center sm:gap-7 sm:p-7">
        <ProfileRing part={full.part} />
        <div role="status">
          <h2 className="font-display text-2xl font-semibold">{ringTitle}</h2>
          <p className="mt-1.5 max-w-md text-muted">{ringText}</p>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-start">
        <Box title="Can I apply?" text="Companies ask for these. We compare them with every card.">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              {field("regNo", "Register number", {
                hint: "We can read your branch and batch from it.",
                placeholder: "24BIT0123",
                autoCapitalize: "characters",
                maxLength: 9,
              })}
            </div>
            <div className="sm:col-span-2">
              <SelectField
                label="Branch"
                value={form.branch}
                choices={branchChoices()}
                onChange={makePick("branch")}
                labelSide={<SaveMark state={marks.branch} />}
              />
            </div>
            <SelectField
              label="Batch"
              value={form.batch}
              choices={batchChoices()}
              onChange={makePick("batch")}
              hint="The year you finish."
              labelSide={<SaveMark state={marks.batch} />}
            />
            {field("cgpa", "CGPA", { placeholder: "8.4", inputMode: "decimal", maxLength: 5 })}
            {field("activeBacklogs", "Backlogs right now", { hint: "0 if you have none.", inputMode: "numeric", maxLength: 4 })}
          </div>
        </Box>

        <div className="flex flex-col gap-5">
          <Box title="About you" text="Your name, and how you log in.">
            <div className="flex flex-col gap-5">
              {field("name", "Name", { autoComplete: "name", autoCapitalize: "words", maxLength: 60 })}
              <div>
                <p className="text-sm font-medium">VIT email</p>
                <p className="mt-1.5 break-words text-muted">{user.email}</p>
              </div>
              <Link
                to="/forgot-password"
                state={{ email: user.email }}
                className="self-start text-sm font-medium text-signal-text underline-offset-4 hover:underline"
              >
                Change my password
              </Link>
            </div>
          </Box>
          <Box title="School marks" text="Some companies ask for these too.">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {field("tenthPercent", "10th, in %", { placeholder: "91.5", inputMode: "decimal", maxLength: 6 })}
              {field("twelfthPercent", "12th, in %", { placeholder: "88", inputMode: "decimal", maxLength: 6 })}
            </div>
          </Box>
        </div>
      </div>

      <Box title="What are you good at?" text="Your skills, all in one place. Handy when you fill in a form.">
        <SkillsBox skills={user.skills} onChange={saveSkills} />
      </Box>

      <InstallBox />
    </form>
  );
}

export default function Profile() {
  usePageTitle("Profile");
  var auth = useAuth();

  var body = <p className="text-muted">Log in to see your profile.</p>;
  if (auth.user) {
    body = <ProfileForm user={auth.user} />;
  }

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="font-display text-3xl font-semibold">Your profile</h1>
        <p className="mt-1 text-muted">Everything saves by itself.</p>
      </header>
      {body}
    </div>
  );
}
