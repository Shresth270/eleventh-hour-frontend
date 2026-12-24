import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { ArrowDown } from "lucide-react";
import Button from "@/components/ui/Button.jsx";
import RevealText from "./RevealText.jsx";
import MailPaper from "./MailPaper.jsx";
import SampleCard from "./SampleCard.jsx";
import { SAMPLE_CARDS } from "./sampleData.js";
import { useAuth } from "@/context/AuthContext.jsx";

// The hero plays one sequence, once:
//   headline words rise -> the mail appears -> its details get highlighted one by one
//   -> the finished card lands -> two more cards settle in behind it.
// After that, the two back cards only drift by a few pixels.

var HIGHLIGHT_START = 0.9;
var CARD_AT = 3.5;

function HeroStage() {
  var reduce = useReducedMotion();
  var ref = useRef(null);

  // The sequence starts when the stage is on screen. On a laptop that is at once;
  // on a phone the stage is below the text, so it starts when you scroll to it.
  var seen = useInView(ref, { once: true, amount: 0.3 });
  var go = seen || reduce;

  var mailDelay = reduce ? 0 : 0.2;
  var cardDelay = reduce ? 0 : CARD_AT;
  var ghostDelay = reduce ? 0 : CARD_AT + 0.5;

  return (
    <div ref={ref} className="relative mx-auto mt-14 h-[560px] w-full max-w-[520px] lg:mt-0 lg:ml-auto">
      {/* back cards: they peek out from behind the mail and the main card */}
      <motion.div
        className="absolute top-2 -right-3 z-0 w-[48%] sm:-right-8"
        initial={false}
        animate={{ opacity: go ? 0.92 : 0 }}
        transition={{ duration: 0.8, delay: go ? ghostDelay : 0 }}
      >
        <div className="animate-float" style={{ animationDelay: "-2s" }}>
          <SampleCard card={SAMPLE_CARDS[1]} compact={true} still={true} />
        </div>
      </motion.div>

      <motion.div
        className="absolute bottom-3 -left-3 z-0 w-[50%] sm:-left-8"
        initial={false}
        animate={{ opacity: go ? 0.92 : 0 }}
        transition={{ duration: 0.8, delay: go ? ghostDelay + 0.2 : 0 }}
      >
        <div className="animate-float" style={{ animationDelay: "-5s" }}>
          <SampleCard card={SAMPLE_CARDS[2]} compact={true} still={true} />
        </div>
      </motion.div>

      {/* the mail */}
      <motion.div
        className="absolute top-0 left-0 z-10 w-[84%] -rotate-[1.5deg]"
        initial={false}
        animate={{ opacity: go ? 1 : 0, y: go ? 0 : 16 }}
        transition={{ duration: 0.6, ease: "easeOut", delay: go ? mailDelay : 0 }}
      >
        <MailPaper show={go} base={reduce ? 0 : HIGHLIGHT_START} instant={reduce} />
      </motion.div>

      {/* the finished card */}
      <motion.div
        className="absolute right-0 bottom-0 z-20 w-[82%]"
        initial={false}
        animate={go ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 28, scale: 0.96 }}
        transition={{ type: "spring", stiffness: 150, damping: 18, delay: go ? cardDelay : 0 }}
      >
        <SampleCard card={SAMPLE_CARDS[0]} />
      </motion.div>
    </div>
  );
}

export default function Hero() {
  var auth = useAuth();

  // Nobody needs a new account when they already have one
  var mainButton = (
    <Button to="/signup" size="lg">
      Create free account
    </Button>
  );
  if (auth.visitor === "inside") {
    mainButton = (
      <Button to="/app/feed" size="lg">
        Open the app
      </Button>
    );
  } else if (auth.visitor === "member") {
    mainButton = (
      <Button to="/login" size="lg">
        Log in
      </Button>
    );
  }

  var emailHint = null;
  if (auth.visitor === "new") {
    emailHint = (
      <motion.p
        className="mt-4 text-sm text-muted"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 1.2 }}
      >
        Sign up with your @vitstudent.ac.in email.
      </motion.p>
    );
  }

  return (
    <section className="relative isolate overflow-hidden">
      {/* two slow glows behind the hero (the moving grid is LiveBackground on the Landing page) */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div
          className="animate-drift absolute -top-1/4 -left-1/4 h-[80%] w-[70%] will-change-transform"
          style={{ background: "radial-gradient(closest-side, var(--c-glow-1), transparent)" }}
        />
        <div
          className="animate-drift absolute top-[10%] -right-1/4 h-[70%] w-[60%] will-change-transform"
          style={{
            background: "radial-gradient(closest-side, var(--c-glow-2), transparent)",
            animationDirection: "alternate-reverse",
            animationDuration: "28s",
          }}
        />
      </div>

      <div className="mx-auto max-w-6xl px-5 pt-28 pb-20 lg:grid lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-12 lg:pt-36 lg:pb-28">
        <div>
          <h1 className="font-display text-[2.6rem] leading-[1.02] font-bold sm:text-6xl lg:text-[4.4rem]">
            <RevealText text="Your placement mails, sorted by what closes first." delay={0.1} />
          </h1>

          <motion.p
            className="mt-6 max-w-lg text-lg leading-relaxed text-muted"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.9 }}
          >
            Your college sends a lot of placement mails. We read them for you. Then we show you what you can
            apply to, and when it closes.
          </motion.p>

          <motion.div
            className="mt-8 flex flex-wrap items-center gap-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 1.1 }}
          >
            {mainButton}
            <Button href="#how-it-works" variant="outline" size="lg">
              See how it works
              <ArrowDown size={16} aria-hidden="true" />
            </Button>
          </motion.div>

          {emailHint}
        </div>

        <HeroStage />
      </div>
    </section>
  );
}
