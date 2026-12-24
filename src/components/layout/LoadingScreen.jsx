import { LogoMark } from "@/components/ui/Logo.jsx";
import useSlow from "@/lib/useSlow.js";

// Full-page loading screen: the logo with its long hand turning.
// When it takes more than a few seconds it says why: the free server was asleep.
//   text   what is happening (default "Loading...")
//   late   true = wait a moment before it shows, because the page is mostly there before that
export default function LoadingScreen(props) {
  var slow = useSlow(true);

  var text = props.text || "Loading...";
  if (slow) {
    text = "Our server was asleep. We are waking it up. This can take a minute.";
  }

  var className = "grid min-h-svh place-items-center px-6";
  if (props.late) {
    className = className + " show-late";
  }

  return (
    <div className={className} role="status">
      <div className="flex max-w-xs flex-col items-center gap-4 text-center">
        <LogoMark size={64} spin={true} calm={true} />
        <p className="text-sm text-muted">{text}</p>
      </div>
    </div>
  );
}
