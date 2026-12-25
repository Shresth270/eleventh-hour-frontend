import { Link } from "react-router-dom";
import Logo from "@/components/ui/Logo.jsx";

export default function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
            This site is not run by VIT or its placement office.
          </p>
        </div>
        <nav aria-label="Footer" className="flex gap-6 text-sm text-muted">
          <a className="transition-colors hover:text-text" href="#how-it-works">
            How it works
          </a>
          <a className="transition-colors hover:text-text" href="#faq">
            Questions
          </a>
          <Link className="transition-colors hover:text-text" to="/privacy">
            Privacy
          </Link>
        </nav>
      </div>
    </footer>
  );
}
