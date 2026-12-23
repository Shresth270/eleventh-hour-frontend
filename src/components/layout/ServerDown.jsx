import Button from "@/components/ui/Button.jsx";
import { LogoMark } from "@/components/ui/Logo.jsx";

// Shown when someone is logged in but the server does not answer.
// They stay logged in, so one press brings everything back.
//   onRetry   called by "Try again"
export default function ServerDown(props) {
  return (
    <div className="grid min-h-svh place-items-center px-6 text-center">
      <div className="flex max-w-sm flex-col items-center">
        <LogoMark size={64} calm={true} />
        <h1 className="mt-6 font-display text-2xl font-semibold">We can't reach the server</h1>
        <p className="mt-2 text-muted">You are still logged in. Check your internet, then try again.</p>
        <Button onClick={props.onRetry} className="mt-6">
          Try again
        </Button>
      </div>
    </div>
  );
}
