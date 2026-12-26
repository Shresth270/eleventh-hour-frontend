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
//   -> the finished card lands -> on a laptop, two more cards slide out from behind it.
// After that, those two cards only drift by a few pixels.

var HIGHLIGHT_START = 0.9;
var CARD_AT = 3.5;

// The two back cards wait a bit smaller behind the finished card, where nobody sees them. Then they slide out.
var OUT = { opacity: 1, x: 0, y: 0, scale: 1 };
var WAIT_RIGHT = { opacity: 0, x: -135, y: 89, scale: 0.86 };
var WAIT_LEFT = { opacity: 0, x: 145, y: -40, scale: 0.86 };

function slideOut(delay) {
  return {
    type: "spring",
    stiffness: 90,
    damping: 16,
    delay: delay,
    opacity: { duration: 0.1, delay: delay },
  };
}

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

  // Everywhere: the mail, and the finished card lying on its lower edge.
  // Laptops (xl) have room for two more cards. They look out from behind the finished card:
  // one at the top right, one at the bottom left (it hangs a bit lower, that is what mb-12 is for).
  return (
    <div ref={ref} className="relative mx-auto mt-14 w-full max-w-[520px] lg:mt-0 lg:ml-auto xl:mb-12">
      {/* the mail */}
      <motion.div
        className="relative z-10 w-[84%] -rotate-[1.5deg]"
        initial={false}
        animate={{ opacity: go ? 1 : 0, y: go ? 0 : 16 }}
        transition={{ duration: 0.6, ease: "easeOut", delay: go ? mailDelay : 0 }}
      >
        <MailPaper show={go} base={reduce ? 0 : HIGHLIGHT_START} instant={reduce} />
      </motion.div>

      {/* the finished card, in front of everything */}
      <motion.div
        className="relative z-20 -mt-2.5 ml-auto w-[82%] min-w-[258px] rounded-2xl sm:-mt-4 xl:shadow-front"
        initial={false}
        animate={go ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 28, scale: 0.96 }}
        transition={{ type: "spring", stiffness: 150, damping: 18, delay: go ? cardDelay : 0 }}
      >
        <SampleCard card={SAMPLE_CARDS[0]} />
      </motion.div>

      {/* behind it, on the right: you see the name and the time. The rows below them are covered
          completely (also while the card floats), so no word is cut in half.
          Width: 330px, or less on a small laptop, so that it never leaves the screen. */}
      <motion.div
        className="absolute bottom-[78px] left-[340px] z-10 hidden w-[min(330px,50vw-399px)] xl:block"
        initial={false}
        animate={go ? OUT : WAIT_RIGHT}
        transition={slideOut(go ? ghostDelay : 0)}
      >
        <div className="animate-float" style={{ animationDelay: "-2s" }}>
          <SampleCard card={SAMPLE_CARDS[1]} compact={true} still={true} />
        </div>
      </motion.div>

      {/* behind it, on the left */}
      <motion.div
        className="absolute -bottom-[51px] -left-16 z-0 hidden w-[50%] xl:block"
        initial={false}
        animate={go ? OUT : WAIT_LEFT}
        transition={slideOut(go ? ghostDelay + 0.2 : 0)}
      >
        <div className="animate-float" style={{ animationDelay: "-5s" }}>
          <SampleCard card={SAMPLE_CARDS[2]} compact={true} still={true} />
        </div>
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
