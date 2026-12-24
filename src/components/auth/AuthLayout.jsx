import { useEffect } from "react";
import { motion } from "motion/react";
import LiveBackground from "@/components/ui/LiveBackground.jsx";
import Logo from "@/components/ui/Logo.jsx";
import ThemeToggle from "@/components/ui/ThemeToggle.jsx";
import { appPages, loadEarly } from "@/lib/latePages.js";
import PassCard from "./PassCard.jsx";

// The page around the login, signup and "forgot password" forms:
// the blue pass on one side and the form on the other (one above the other on phones).
//   pass   what the pass shows: { name, email, status, sentAt, done }
//   step   the name of the current step. When it changes, the new step slides in.
export default function AuthLayout(props) {
  var pass = props.pass;

  // The feed comes next, so fetch it while you type
  useEffect(function () {
    loadEarly([appPages]);
  }, []);

  return (
    <div className="relative isolate flex min-h-svh flex-col">
      <LiveBackground className="fixed inset-x-0 top-0 -z-10 h-lvh w-full" />

      <header className="mx-auto flex h-16 w-full max-w-5xl shrink-0 items-center justify-between px-5">
        <Logo />
        <ThemeToggle />
      </header>

      <main className="mx-auto grid w-full max-w-5xl grow content-start gap-4 px-5 pt-1 pb-12 lg:grid-cols-2 lg:content-center lg:items-center lg:gap-14 lg:pb-24">
        <div aria-hidden="true" className="min-w-0">
          <PassCard name={pass.name} email={pass.email} status={pass.status} sentAt={pass.sentAt} done={pass.done} />
        </div>

        <div className="min-w-0 rounded-3xl border border-line bg-panel p-6 shadow-card sm:p-8">
          <motion.div
            key={props.step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            {props.children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
