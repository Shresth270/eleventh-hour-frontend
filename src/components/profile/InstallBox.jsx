import { Download, Share, SquarePlus } from "lucide-react";
import { useToast } from "@/context/ToastContext.jsx";
import Button from "@/components/ui/Button.jsx";
import { installApp, isInstalled, isIphone } from "@/lib/phoneApp.js";
import useInstall from "@/lib/useInstall.js";

// "Use it like an app": a button where the browser can install the site, and the two steps for iPhones.
// Shows nothing when it is installed already, or when the browser can't do it.

export default function InstallBox() {
  var ready = useInstall();
  var showToast = useToast();

  async function handleInstall() {
    var yes = await installApp();
    if (yes) {
      showToast("Done! Eleventh Hour now has its own icon.");
    }
  }

  if (isInstalled()) {
    return null;
  }

  var how;
  if (ready) {
    how = (
      <Button onClick={handleInstall}>
        <Download size={17} aria-hidden="true" />
        Install the app
      </Button>
    );
  } else if (isIphone()) {
    how = (
      <ol className="flex flex-col gap-2.5">
        <li className="flex items-center gap-3">
          <Share size={18} className="shrink-0 text-signal-text" aria-hidden="true" />
          Open this page in Safari and press Share.
        </li>
        <li className="flex items-center gap-3">
          <SquarePlus size={18} className="shrink-0 text-signal-text" aria-hidden="true" />
          Press "Add to Home Screen".
        </li>
      </ol>
    );
  } else {
    return null;
  }

  return (
    <section className="rounded-2xl border border-line bg-panel p-5 sm:p-6">
      <h2 className="font-display text-lg font-semibold">Use it like an app</h2>
      <p className="mt-1 text-sm text-muted">
        It gets its own icon, and you can see your last cards even without internet.
      </p>
      <div className="mt-5">{how}</div>
    </section>
  );
}
