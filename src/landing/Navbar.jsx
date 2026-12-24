import { useEffect, useState } from "react";
import Logo from "@/components/ui/Logo.jsx";
import Button from "@/components/ui/Button.jsx";
import ThemeToggle from "@/components/ui/ThemeToggle.jsx";
import { useAuth } from "@/context/AuthContext.jsx";

var LINKS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#features", label: "What you get" },
  { href: "#faq", label: "Questions" },
];

export default function Navbar() {
  var auth = useAuth();

  var scrolledState = useState(false);
  var scrolled = scrolledState[0];
  var setScrolled = scrolledState[1];

  // Adds a blurred background once the page has moved
  useEffect(function () {
    function onScroll() {
      setScrolled(window.scrollY > 12);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return function () {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  var linkElements = [];
  for (var i = 0; i < LINKS.length; i++) {
    linkElements.push(
      <a
        key={LINKS[i].href}
        href={LINKS[i].href}
        className="rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:text-text"
      >
        {LINKS[i].label}
      </a>
    );
  }

  var actions;
  if (auth.visitor === "inside") {
    actions = (
      <Button to="/app/feed" size="sm">
        Open the app
      </Button>
    );
  } else if (auth.visitor === "member") {
    actions = (
      <Button to="/login" size="sm">
        Log in
      </Button>
    );
  } else {
    actions = (
      <>
        <Button to="/login" variant="ghost" size="sm">
          Log in
        </Button>
        <Button to="/signup" size="sm">
          Sign up
        </Button>
      </>
    );
  }

  return (
    <header
      className={
        "fixed inset-x-0 top-0 z-40 transition-colors duration-200 " +
        (scrolled ? "border-b border-line/70 bg-night/80 backdrop-blur-md" : "border-b border-transparent")
      }
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-5">
        <Logo nameOnWideOnly={true} />
        <nav aria-label="Page sections" className="ml-8 hidden items-center gap-1 md:flex">
          {linkElements}
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <ThemeToggle />
          {actions}
        </div>
      </div>
    </header>
  );
}
