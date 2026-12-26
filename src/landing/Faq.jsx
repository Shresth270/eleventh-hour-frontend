import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import { MAIL_DAYS, SHOW_AI_ON_LANDING } from "@/config.js";

var KEEP =
  "Your name, your email, and the things you add yourself, like your CGPA and your notes. Your password is scrambled before we save it, so nobody can read it.";
if (SHOW_AI_ON_LANDING) {
  KEEP =
    KEEP +
    " When you use the chat, an AI company gets your question, your marks and your tracker to answer you, but not your name or register number.";
}

var QUESTIONS = [
  {
    q: "Who can sign up?",
    a: "Any VIT student with an @vitstudent.ac.in email. Log in with your VIT Google account, or make a password and type the 6-digit code that we send to your VIT email. That's how we know it's really you.",
  },
  {
    q: "Where do the cards come from?",
    a:
      "From the placement mails your college sends to many branches at once. A mail that goes to only one branch can be missing, so check your college inbox too. New cards come from the mails of the last " +
      MAIL_DAYS +
      " days, and older cards stay. We never open your inbox. If a private mail comes in, like one with a password, we don't keep it.",
  },
  {
    q: "Can it make mistakes?",
    a: "Yes, sometimes. So every card tells you which mail it came from. Read that mail before you apply. When we are not sure about a card, a person checks it before you see it.",
  },
  {
    q: "What do you keep about me?",
    a: KEEP,
  },
  {
    q: "Is it free?",
    a: "Yes.",
  },
  {
    q: "Is there an app?",
    a: "Not in the app store. But you can put this site on your phone. Log in, press your letter at the top, then press \"Install the app\". On an iPhone, press Share, then \"Add to Home Screen\". It even shows your last cards when you have no internet.",
  },
];

function Item(props) {
  var open = props.open;
  var panelId = "faq-panel-" + props.index;
  var buttonId = "faq-button-" + props.index;

  return (
    <div className="border-t border-line first:border-t-0">
      <h3>
        <button
          type="button"
          id={buttonId}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={props.onToggle}
          className="flex w-full cursor-pointer items-center justify-between gap-6 py-5 text-left font-display text-lg font-medium"
        >
          {props.item.q}
          <motion.span
            animate={{ rotate: open ? 45 : 0 }}
            transition={{ duration: 0.2 }}
            className="grid size-8 shrink-0 place-items-center rounded-full border border-line text-muted"
            aria-hidden="true"
          >
            <Plus size={16} />
          </motion.span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={panelId}
            role="region"
            aria-labelledby={buttonId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <p className="max-w-2xl pb-6 leading-relaxed text-muted">{props.item.a}</p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export default function Faq() {
  var openState = useState(0);
  var openIndex = openState[0];
  var setOpenIndex = openState[1];

  var items = [];
  for (var i = 0; i < QUESTIONS.length; i++) {
    items.push(
      <Item
        key={QUESTIONS[i].q}
        item={QUESTIONS[i]}
        index={i}
        open={openIndex === i}
        onToggle={makeToggle(i)}
      />
    );
  }

  // Click an open question to close it, click a closed one to open it (only one open at a time)
  function makeToggle(index) {
    return function () {
      if (openIndex === index) {
        setOpenIndex(-1);
      } else {
        setOpenIndex(index);
      }
    };
  }

  return (
    <section id="faq" className="mx-auto max-w-6xl px-5 pb-24">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <h2 className="font-display text-3xl font-semibold sm:text-4xl">Questions you may have</h2>
        <div>{items}</div>
      </div>
    </section>
  );
}
