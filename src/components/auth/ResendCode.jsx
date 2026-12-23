import { useState } from "react";
import useNow from "@/lib/useNow.js";
import { showMinutes } from "@/lib/codes.js";

// "Send a new code". It can be pressed again after a short wait, and it counts that wait down.
//   resendAt   when it may be pressed again (0 = now)
//   onSend()   async: sends the code
export default function ResendCode(props) {
  var busyState = useState(false);
  var busy = busyState[0];
  var setBusy = busyState[1];

  var now = useNow(true);
  var left = props.resendAt - now;

  async function handleClick() {
    setBusy(true);
    await props.onSend();
    setBusy(false);
  }

  if (busy) {
    return <span className="text-sm text-muted">Sending a new code...</span>;
  }
  if (left > 0) {
    return <span className="text-sm text-muted tabular-nums">You can get a new code in {showMinutes(left)}</span>;
  }
  return (
    <button
      type="button"
      onClick={handleClick}
      className="cursor-pointer text-sm font-medium text-signal-text underline-offset-4 hover:underline"
    >
      Send me a new code
    </button>
  );
}
