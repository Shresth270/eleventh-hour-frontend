import Button from "@/components/ui/Button.jsx";
import { LogoMark } from "@/components/ui/Logo.jsx";
import { useAuth } from "@/context/AuthContext.jsx";

export default function FinalCta() {
  var auth = useAuth();

  // Nobody needs a new account when they already have one
  var text = "Signing up takes about a minute. Tell us your CGPA and branch, and we'll show you what you can apply to.";
  var buttons = (
    <>
      <Button to="/signup" size="lg">
        Create free account
      </Button>
      <Button to="/login" variant="outline" size="lg">
        I already have an account
      </Button>
    </>
  );
  if (auth.visitor === "inside") {
    text = "Open the app to see what closes next.";
    buttons = (
      <Button to="/app/feed" size="lg">
        Open the app
      </Button>
    );
  } else if (auth.visitor === "member") {
    text = "Log in to see what closes next.";
    buttons = (
      <Button to="/login" size="lg">
        Log in
      </Button>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-5 pb-24">
      <div className="relative overflow-hidden rounded-3xl border border-line bg-deep px-6 py-14 sm:px-12 sm:py-20">
        <div
          className="pointer-events-none absolute -right-24 -bottom-32 h-[28rem] w-[28rem]"
          style={{ background: "radial-gradient(closest-side, var(--c-glow-1), transparent)" }}
          aria-hidden="true"
        />
        <div className="relative lg:grid lg:grid-cols-[1fr_auto] lg:items-center lg:gap-12">
          <div>
            <h2 className="max-w-2xl font-display text-3xl leading-tight font-semibold sm:text-5xl">
              Don't miss the last day.
            </h2>
            <p className="mt-4 max-w-lg text-lg text-muted">{text}</p>
            <div className="mt-8 flex flex-wrap gap-3">{buttons}</div>
          </div>
          {/* The logo at full size. Hover it to see the last hour run out. */}
          <div className="hidden lg:block">
            <LogoMark size={216} />
          </div>
        </div>
      </div>
    </section>
  );
}
