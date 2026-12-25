import { useRef, useState } from "react";
import { api } from "@/lib/api.js";
import { CODE_LIFE_MS, codeErrorWords, sendNewCode } from "@/lib/codes.js";
import useNow from "@/lib/useNow.js";
import Notice from "@/components/ui/Notice.jsx";
import CodeInput from "./CodeInput.jsx";
import GoogleLogin from "./GoogleLogin.jsx";
import ResendCode from "./ResendCode.jsx";
import SlowNote from "./SlowNote.jsx";

// "Check your mail": type the 6-digit code to prove the email is yours.
// Used after signing up, and by the login page when someone never typed their code.
//   email              where the code went
//   code               { sentAt, resendAt, devCode } (see lib/codes.js)
//   startError         a message to show straight away ("" = none)
//   onCode(code)       a new code was sent
//   onVerified(data)   the code was right: { token, user }
//   onChangeEmail()    "Wrong email?" was pressed
//   onLogin()          the email turned out to be checked already, so they can just log in
export default function VerifyStep(props) {
  var inputRef = useRef(null);

  var digitsState = useState("");
  var digits = digitsState[0];
  var setDigits = digitsState[1];

  var lookState = useState("");
  var look = lookState[0];
  var setLook = lookState[1];

  var errorState = useState(props.startError || "");
  var error = errorState[0];
  var setError = errorState[1];

  var busyState = useState(false);
  var busy = busyState[0];
  var setBusy = busyState[1];

  var alreadyState = useState(false);
  var alreadyDone = alreadyState[0];
  var setAlreadyDone = alreadyState[1];

  var now = useNow(true);
  var tooOld = props.code.sentAt > 0 && now - props.code.sentAt >= CODE_LIFE_MS && look !== "right";

  function handleChange(value) {
    setDigits(value);
    // Typing again clears the red
    if (value !== "" && look === "wrong") {
      setLook("");
      setError("");
    }
  }

  // Runs by itself when the sixth digit is in
  async function checkCode(fullCode) {
    setBusy(true);
    setError("");
    setLook("");
    try {
      var data = await api.postPublic("/api/auth/verify-email", { email: props.email, code: fullCode });
      setLook("right");
      props.onVerified(data);
    } catch (err) {
      setBusy(false);
      setDigits("");
      if (err.status === 409) {
        setAlreadyDone(true);
        return;
      }
      setError(codeErrorWords(err));
      // Red boxes only when the code itself was the problem, not the internet
      if (err.status === 400 || err.status === 429) {
        setLook("wrong");
      }
      // 5 wrong tries: this code is used up, so the clock on the pass stops
      if (err.status === 429) {
        props.onCode({ sentAt: 0, resendAt: props.code.resendAt, devCode: "" });
      }
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }
  }

  async function handleResend() {
    var result = await sendNewCode("signup", props.email);
    props.onCode(result.code);
    setError(result.error);
    setLook("");
    setDigits("");
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }

  if (alreadyDone) {
    return (
      <div>
        <h1 className="font-display text-2xl font-semibold">You already did this</h1>
        <p className="mt-2 text-muted">Your email is already checked. You can just log in.</p>
        <button
          type="button"
          onClick={props.onLogin}
          className="mt-6 h-12 w-full cursor-pointer rounded-xl bg-signal font-medium text-white transition-colors hover:bg-signal-hi"
        >
          Log in
        </button>
      </div>
    );
  }

  var message = null;
  if (error) {
    message = (
      <Notice tone="error" className="mt-4">
        {error}
      </Notice>
    );
  } else if (tooOld) {
    message = <Notice className="mt-4">This code is too old now. Get a new one.</Notice>;
  }

  var devNote = null;
  if (props.code.devCode) {
    devNote = (
      <p className="mt-4 rounded-xl border border-dashed border-line px-4 py-2.5 text-sm text-muted">
        Only on your laptop: the code is <strong className="text-text tabular-nums">{props.code.devCode}</strong>
      </p>
    );
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold">Check your mail</h1>
      <p className="mt-2 leading-relaxed text-muted">
        We sent a 6-digit code to <strong className="font-medium break-words text-text">{props.email}</strong>. Type it
        here. Look in <strong className="font-medium text-text">Spam</strong> too, it often lands there.
      </p>

      <div className="mt-6">
        <CodeInput
          value={digits}
          onChange={handleChange}
          onFull={checkCode}
          look={look}
          locked={busy}
          inputRef={inputRef}
          autoFocus={true}
        />
      </div>

      {message}
      {devNote}
      <SlowNote busy={busy && look !== "right"} />

      <div className="mt-6 flex flex-col items-start gap-3 border-t border-line pt-5">
        <ResendCode resendAt={props.code.resendAt} onSend={handleResend} />
        <button
          type="button"
          onClick={props.onChangeEmail}
          className="cursor-pointer text-sm font-medium text-signal-text underline-offset-4 hover:underline"
        >
          Wrong email? Change it
        </button>
      </div>

      <GoogleLogin className="mt-6 border-t border-line pt-5" title="No mail? Then skip the code:" />
    </div>
  );
}
