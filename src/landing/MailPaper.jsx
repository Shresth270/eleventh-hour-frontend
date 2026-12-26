import { motion } from "motion/react";
import { SAMPLE_MAIL } from "./sampleData.js";

// A made-up placement mail on light paper, in the style of the real ones.
// Pieces of text can be highlighted, and the highlight draws itself in.
//   show   true when the highlights should be visible
//   base   delay (seconds) before the first highlight starts
//   instant true = no animation (used for reduced motion)

var BLUE = "linear-gradient(rgba(74,102,240,0.28), rgba(74,102,240,0.28))";
var AMBER = "linear-gradient(rgba(255,181,71,0.6), rgba(255,181,71,0.6))";

function Hl(props) {
  var on = props.show;
  var colour = props.amber ? AMBER : BLUE;
  return (
    <motion.span
      initial={false}
      animate={{ backgroundSize: on ? "100% 100%" : "0% 100%" }}
      transition={{
        duration: props.instant ? 0 : 0.45,
        ease: "easeOut",
        delay: on && !props.instant ? props.delay : 0,
      }}
      style={{
        backgroundImage: colour,
        backgroundRepeat: "no-repeat",
        backgroundPosition: "left center",
        borderRadius: "3px",
        padding: "0 2px",
        margin: "0 -2px",
      }}
    >
      {props.children}
    </motion.span>
  );
}

export default function MailPaper(props) {
  var show = props.show;
  var base = props.base || 0;
  var instant = props.instant;
  var step = 0.35;

  return (
    <div
      className="rounded-xl border border-paper-line bg-paper p-4 text-[12px] leading-[1.55] text-paper-ink shadow-paper sm:p-5 sm:text-[13px]"
      style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
    >
      <p className="text-[13px] font-bold leading-snug sm:text-sm">{SAMPLE_MAIL.subject}</p>
      <div className="mt-2 flex items-center gap-2 border-b border-[#d5dae4] pb-2.5 text-[11px] text-[#5b6478]">
        <span className="grid size-5 place-items-center rounded-full bg-[#c9d1e3] text-[10px] font-bold text-[#3a4358]">
          P
        </span>
        <span className="font-bold text-[#3a4358]">{SAMPLE_MAIL.from}</span>
        <span className="ml-auto">{SAMPLE_MAIL.time}</span>
      </div>

      <p className="mt-2.5 font-bold">Kind attention!!</p>
      <p className="mt-1.5">
        Name of the Company: <Hl instant={instant} show={show} delay={base}>Meridian Systems</Hl>
      </p>
      <p>
        Category: <Hl instant={instant} show={show} delay={base + step}>Internship</Hl>
      </p>
      <p>
        Eligible Branches: <Hl instant={instant} show={show} delay={base + step * 2}>CSE, IT</Hl>
      </p>
      <p>
        Eligibility Criteria: <Hl instant={instant} show={show} delay={base + step * 3}>7.5 CGPA</Hl> and above,{" "}
        <Hl instant={instant} show={show} delay={base + step * 3}>no standing arrears</Hl>
      </p>
      <p>
        Stipend: <Hl instant={instant} show={show} delay={base + step * 4}>INR 40,000 per month</Hl>
      </p>
      <p>
        Last date for registration:{" "}
        <Hl instant={instant} show={show} amber={true} delay={base + step * 5}>
          {SAMPLE_MAIL.lastDate}
        </Hl>
      </p>
      <p>
        Link: <Hl instant={instant} show={show} delay={base + step * 6}>forms.example/meridian</Hl>
      </p>
      <p className="mt-2 max-w-[318px] text-[#5b6478]">
        Mandatory note: students who do not register before the deadline will not be considered.
      </p>
    </div>
  );
}
