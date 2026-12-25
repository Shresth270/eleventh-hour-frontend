import { APP_NAME, CONTACT_EMAIL } from "@/config.js";
import Logo from "@/components/ui/Logo.jsx";
import ThemeToggle from "@/components/ui/ThemeToggle.jsx";
import usePageTitle from "@/lib/usePageTitle.js";

// What we keep about students, and why. Google asks for this page before "Continue with Google" can be published.
// When the app starts to keep or send something new, write it here too, and change the date.

var LAST_CHANGE = "26 December 2026";

var PARTS = [
  {
    title: "What we keep about you",
    text: [
      "Your name, your VIT email, and what you add yourself: your register number, branch, batch, marks, backlogs, skills, your tracker and your notes. Other students can't see any of this.",
      "If you log in with Google, we get your name, your email and the number of your Google account. We can't see your mails or your files. If you make a password, it is scrambled before we save it, so nobody can read it.",
    ],
  },
  {
    title: "What we use it for",
    text: [
      "To show which drives fit you, to remind you in time, and to tell you when your name is on a list. That's all. We don't sell anything, and there are no ads.",
    ],
  },
  {
    title: "Names in the placement mails",
    text: [
      "The cards come from the mails that the college sends to the whole batch. Some of these mails have lists with names and register numbers. We show them only to students who are logged in. If a private mail comes in, like one with a password, we don't keep it.",
    ],
  },
  {
    title: "Who helps us",
    text: [
      "The website is on Vercel, the server on Render, and the data is in MongoDB Atlas. Google sends our code mails.",
      "When you use the chat, an AI company (right now Groq) gets your question, your marks and your tracker to answer you, but not your name or your register number.",
    ],
  },
  {
    title: "On your phone or laptop",
    text: [
      "The website keeps your login and your last cards on your device. So it opens fast, and works without internet. When you log out, they are gone from it.",
    ],
  },
];

export default function Privacy() {
  usePageTitle("Privacy");

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-2xl flex-col px-5 pb-16">
      <header className="flex h-16 shrink-0 items-center justify-between">
        <Logo />
        <ThemeToggle />
      </header>

      <main className="pt-8">
        <h1 className="font-display text-3xl font-semibold">Your data at {APP_NAME}</h1>
        <p className="mt-3 text-muted">In plain words. Last change: {LAST_CHANGE}.</p>

        {PARTS.map(function (part) {
          return (
            <section key={part.title} className="mt-9">
              <h2 className="font-display text-xl font-semibold">{part.title}</h2>
              {part.text.map(function (text) {
                return (
                  <p key={text} className="mt-2.5 leading-relaxed text-muted">
                    {text}
                  </p>
                );
              })}
            </section>
          );
        })}

        <section className="mt-9">
          <h2 className="font-display text-xl font-semibold">Change it or delete it</h2>
          <p className="mt-2.5 leading-relaxed text-muted">
            You can change your details in your profile at any time. Do you want us to delete your account and everything
            in it? Write to{" "}
            <a
              href={"mailto:" + CONTACT_EMAIL}
              className="font-medium break-words text-signal-text underline underline-offset-4"
            >
              {CONTACT_EMAIL}
            </a>{" "}
            from your VIT email. The same address is there for questions.
          </p>
        </section>

        <p className="mt-10 border-t border-line pt-5 text-sm text-muted">
          This site is not run by VIT or its placement office.
        </p>
      </main>
    </div>
  );
}
