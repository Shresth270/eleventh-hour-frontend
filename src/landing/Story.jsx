import { useRef, useState } from "react";
import { motion, useScroll, useMotionValueEvent, useReducedMotion } from "motion/react";
import Chip from "@/components/ui/Chip.jsx";
import MailPaper from "./MailPaper.jsx";
import SampleCard from "./SampleCard.jsx";
import { SAMPLE_CARDS, SAMPLE_MAIL } from "./sampleData.js";
import { MAIL_DAYS, SHOW_AI_ON_LANDING } from "@/config.js";

// "How it works": the page sticks in place while you scroll, and the picture on the right
// moves through three steps: the mail -> the important bits -> your cards.
// If the device asks for reduced motion, the three steps are shown one under another instead.

var HEADING = "We turn a long mail into one small card";

var FIND_TEXT = "Which company is it? When is the last day? Who can apply? We pick the answers out of the mail. ";
if (SHOW_AI_ON_LANDING) {
  FIND_TEXT = FIND_TEXT + "If one is hard to find, AI helps us look. ";
}
FIND_TEXT = FIND_TEXT + "If we are not sure, a person checks it first.";

var STEPS = [
  {
    title: "A mail comes in",
    text:
      "Your college sends lots of mails about jobs and internships. Every 15 minutes, we look through the mails of the last " +
      MAIL_DAYS +
      " days for new ones.",
  },
  {
    title: "We find the important bits",
    text: FIND_TEXT,
  },
  {
    title: "You get a small card",
    text: "The card that closes first sits on top. Green means you can apply. Red means you can't. Like one? Tap Track and we keep it for you.",
  },
];

// ---------- the three pictures ----------

function MailPanel() {
  return <MailPaper show={false} />;
}

function ExtractPanel(props) {
  var on = props.active;
  return (
    <div>
      <MailPaper show={on} base={0.15} instant={props.instant} />
      <motion.div
        className="mt-3 flex flex-wrap gap-1.5"
        initial={false}
        animate={{ opacity: on ? 1 : 0, y: on ? 0 : 8 }}
        transition={{ duration: 0.4, delay: on && !props.instant ? 2.6 : 0 }}
      >
        <Chip tone="blue">Meridian Systems</Chip>
        <Chip tone="blue">Internship</Chip>
        <Chip tone="amber">Closes {SAMPLE_MAIL.deadlineText}</Chip>
        <Chip tone="blue">CSE, IT</Chip>
        <Chip tone="blue">CGPA 7.5+</Chip>
        <Chip tone="blue">₹40,000 / month</Chip>
      </motion.div>
    </div>
  );
}

// The three cards drop into place one after another when this step becomes active
function FeedPanel(props) {
  var on = props.active;
  var items = [];
  for (var i = 0; i < SAMPLE_CARDS.length; i++) {
    // On phones the middle card is hidden so the list fits on one screen
    items.push(
      <motion.div
        key={SAMPLE_CARDS[i].company}
        className={i === 1 ? "hidden sm:block" : ""}
        initial={false}
        animate={{ opacity: on ? 1 : 0, y: on ? 0 : 24, scale: on ? 1 : 0.97 }}
        transition={{ type: "spring", stiffness: 210, damping: 22, delay: on && !props.instant ? 0.1 + i * 0.09 : 0 }}
      >
        <SampleCard card={SAMPLE_CARDS[i]} compact={true} />
      </motion.div>
    );
  }
  return <div className="flex flex-col gap-3">{items}</div>;
}

function Panel(props) {
  if (props.index === 0) {
    return <MailPanel />;
  }
  if (props.index === 1) {
    return <ExtractPanel active={props.active} instant={props.instant} />;
  }
  return <FeedPanel active={props.active} instant={props.instant} />;
}

// ---------- reduced-motion version: three plain rows ----------

function StaticStory() {
  var rows = [];
  for (var i = 0; i < STEPS.length; i++) {
    rows.push(
      <div key={i} className="grid gap-6 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="font-display text-sm font-semibold text-signal-text">Step {i + 1}</p>
          <h3 className="mt-1 font-display text-2xl font-semibold">{STEPS[i].title}</h3>
          <p className="mt-2 max-w-md text-muted">{STEPS[i].text}</p>
        </div>
        <div className="max-w-[520px]">
          <Panel index={i} active={true} instant={true} />
        </div>
      </div>
    );
  }
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl px-5 py-24">
      <h2 className="font-display text-3xl font-semibold sm:text-4xl">{HEADING}</h2>
      <div className="mt-12 flex flex-col gap-16">{rows}</div>
    </section>
  );
}

// ---------- the scrolling version ----------

export default function Story() {
  var reduce = useReducedMotion();
  var sectionRef = useRef(null);

  var activeState = useState(0);
  var active = activeState[0];
  var setActive = activeState[1];

  var scroll = useScroll({ target: sectionRef, offset: ["start start", "end end"] });

  useMotionValueEvent(scroll.scrollYProgress, "change", function (value) {
    var next = 0;
    if (value >= 0.66) {
      next = 2;
    } else if (value >= 0.33) {
      next = 1;
    }
    setActive(next);
  });

  if (reduce) {
    return <StaticStory />;
  }

  var stepElements = [];
  for (var i = 0; i < STEPS.length; i++) {
    var isActive = i === active;

    // The step you are at has a bright title. The others stay grey, but easy to read.
    var place = "hidden lg:block";
    var titleColour = "text-muted";
    var numberColour = "text-muted";
    if (isActive) {
      place = "block";
      titleColour = "text-text";
      numberColour = "text-signal-text";
    }

    stepElements.push(
      <li key={i} className={place} aria-current={isActive ? "step" : undefined}>
        <h3 className={"font-display text-xl font-semibold transition-colors duration-300 sm:text-2xl " + titleColour}>
          <span className={"mr-2.5 transition-colors duration-300 " + numberColour}>{i + 1}</span>
          {STEPS[i].title}
        </h3>
        <p className="mt-1.5 max-w-md text-[15px] leading-relaxed text-muted sm:text-base">{STEPS[i].text}</p>
      </li>
    );
  }

  var dots = [];
  for (var d = 0; d < STEPS.length; d++) {
    dots.push(
      <span
        key={d}
        className={"h-1 w-8 rounded-full transition-colors duration-300 " + (d <= active ? "bg-signal-text" : "bg-line")}
      />
    );
  }

  var panels = [];
  for (var p = 0; p < STEPS.length; p++) {
    panels.push(
      <motion.div
        key={p}
        className="absolute inset-0 flex flex-col justify-center"
        initial={false}
        animate={{ opacity: p === active ? 1 : 0, y: p === active ? 0 : p < active ? -16 : 16 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        style={{ pointerEvents: p === active ? "auto" : "none" }}
        aria-hidden={p === active ? undefined : "true"}
      >
        <Panel index={p} active={p === 2 ? active === 2 : active >= p} />
      </motion.div>
    );
  }

  return (
    <section id="how-it-works" ref={sectionRef} className="relative h-[320svh]">
      <div className="sticky top-16 flex h-[calc(100svh-4rem)] items-center overflow-hidden">
        <div className="mx-auto w-full max-w-6xl px-5">
          <h2 className="font-display text-2xl font-semibold sm:text-4xl">{HEADING}</h2>

          <div className="mt-6 grid gap-6 lg:mt-12 lg:grid-cols-2 lg:items-center lg:gap-16">
            <div>
              <div className="mb-4 flex gap-1.5 lg:hidden" aria-hidden="true">
                {dots}
              </div>
              <div className="relative lg:pl-7">
                <div className="absolute top-1 bottom-1 left-0 hidden w-px bg-line lg:block" aria-hidden="true">
                  <motion.div
                    className="h-full w-px origin-top bg-signal-text"
                    style={{ scaleY: scroll.scrollYProgress }}
                  />
                </div>
                <ol className="flex flex-col gap-6 lg:gap-10">{stepElements}</ol>
              </div>
            </div>

            <div className="relative mx-auto h-[400px] w-full max-w-[500px] sm:h-[460px]">{panels}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
