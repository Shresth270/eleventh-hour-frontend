import { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "@/lib/api.js";
import { useAuth } from "@/context/AuthContext.jsx";
import { useToast } from "@/context/ToastContext.jsx";
import usePageTitle from "@/lib/usePageTitle.js";
import { NO_CODE, codeErrorWords, forgetCode, readCode, rememberCode, sendNewCode } from "@/lib/codes.js";
import { finishEmail, isVitEmail, nameFromEmail } from "@/lib/vitEmail.js";
import { passwordProblem, PASSWORD_HINT } from "@/lib/passwords.js";
import AuthLayout from "@/components/auth/AuthLayout.jsx";
import CodeInput from "@/components/auth/CodeInput.jsx";
import ResendCode from "@/components/auth/ResendCode.jsx";
import SlowNote from "@/components/auth/SlowNote.jsx";
import Button from "@/components/ui/Button.jsx";
import Notice from "@/components/ui/Notice.jsx";
import PasswordField from "@/components/ui/PasswordField.jsx";
import TextField from "@/components/ui/TextField.jsx";

// Making a new password, in two steps:
//   "email"  where should the code go?
//   "new"    type the code and a new password. This also ends every older login of the account.

export default function ForgotPassword() {
  usePageTitle("New password");

  var auth = useAuth();
  var showToast = useToast();
  var location = useLocation();
  var navigate = useNavigate();
  var codeRef = useRef(null);

  // Did the phone close this tab while the student was reading the mail? Then continue at the code.
  var rememberedState = useState(function () {
    return readCode("reset");
  });
  var remembered = rememberedState[0];

  var firstStep = "email";
  var firstCode = NO_CODE;
  if (remembered) {
    firstStep = "new";
    firstCode = { sentAt: remembered.sentAt, resendAt: 0, devCode: "" };
  }

  var stepState = useState(firstStep);
  var step = stepState[0];
  var setStep = stepState[1];

  var emailState = useState(function () {
    if (remembered) {
      return remembered.email;
    }
    if (location.state && location.state.email) {
      return location.state.email;
    }
    return "";
  });
  var email = emailState[0];
  var setEmail = emailState[1];

  var emailProblemState = useState("");
  var emailProblem = emailProblemState[0];
  var setEmailProblem = emailProblemState[1];

  var codeState = useState(firstCode);
  var code = codeState[0];
  var setCode = codeState[1];

  var digitsState = useState("");
  var digits = digitsState[0];
  var setDigits = digitsState[1];

  var lookState = useState("");
  var look = lookState[0];
  var setLook = lookState[1];

  var passwordState = useState("");
  var password = passwordState[0];
  var setPassword = passwordState[1];

  var passwordProblemState = useState("");
  var badPassword = passwordProblemState[0];
  var setBadPassword = passwordProblemState[1];

  var errorState = useState("");
  var error = errorState[0];
  var setError = errorState[1];

  var busyState = useState(false);
  var busy = busyState[0];
  var setBusy = busyState[1];

  // ---------- step 1: the email ----------

  function handleEmail(text) {
    setEmail(text);
    setEmailProblem("");
  }

  function handleEmailLeave() {
    setEmail(finishEmail(email));
  }

  async function handleEmailSubmit(event) {
    event.preventDefault();
    if (busy) {
      return;
    }
    var cleanEmail = finishEmail(email);
    setEmail(cleanEmail);
    if (!isVitEmail(cleanEmail)) {
      setEmailProblem("Use your VIT email. It ends with @vitstudent.ac.in");
      return;
    }

    setError("");
    setBusy(true);
    var result = await sendNewCode("reset", cleanEmail);
    setBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setCode(result.code);
    rememberCode("reset", cleanEmail, "", result.code.sentAt);
    setStep("new");
  }

  // ---------- step 2: the code and the new password ----------

  function handleDigits(value) {
    setDigits(value);
    if (look === "wrong") {
      setLook("");
      setError("");
    }
  }

  function handlePassword(text) {
    setPassword(text);
    setBadPassword("");
  }

  async function handleResend() {
    var result = await sendNewCode("reset", email);
    setCode(result.code);
    setError(result.error);
    setDigits("");
    setLook("");
    if (result.code.sentAt > 0) {
      rememberCode("reset", email, "", result.code.sentAt);
    }
  }

  async function handleSave(event) {
    event.preventDefault();
    if (busy) {
      return;
    }
    if (digits.length < 6) {
      setError("Type all 6 numbers from the mail.");
      codeRef.current.focus();
      return;
    }
    if (passwordProblem(password)) {
      setBadPassword(passwordProblem(password));
      return;
    }

    setError("");
    setBusy(true);
    try {
      var data = await api.postPublic("/api/auth/reset-password", {
        email: email,
        code: digits,
        newPassword: password,
      });
      forgetCode();
      auth.saveLogin(data.token, data.user);
      showToast("Your password is changed, and you are logged in.");
      navigate("/app/feed", { replace: true });
      return;
    } catch (err) {
      setError(codeErrorWords(err));
      if (err.status === 400 || err.status === 429) {
        setLook("wrong");
        setDigits("");
        codeRef.current.focus();
      }
      // 5 wrong tries: this code is used up, so the clock on the pass stops
      if (err.status === 429) {
        setCode({ sentAt: 0, resendAt: code.resendAt, devCode: "" });
      }
    }
    setBusy(false);
  }

  function changeEmail() {
    forgetCode();
    setError("");
    setDigits("");
    setLook("");
    setStep("email");
  }

  // ---------- what you see ----------

  var message = null;
  if (error) {
    message = <Notice tone="error">{error}</Notice>;
  }

  var body;
  var sentAt = 0;

  if (step === "email") {
    var sendText = "Send me a code";
    if (busy) {
      sendText = "Sending...";
    }
    body = (
      <div>
        <h1 className="font-display text-2xl font-semibold">Forgot your password?</h1>
        <p className="mt-2 text-muted">No problem. We send you a code, and you make a new one.</p>
        <form onSubmit={handleEmailSubmit} noValidate className="mt-6 flex flex-col gap-5">
          <TextField
            label="Your VIT email"
            type="email"
            name="email"
            value={email}
            onChange={handleEmail}
            onBlur={handleEmailLeave}
            placeholder="name.surname2024"
            error={emailProblem}
            autoComplete="username"
            autoCapitalize="none"
            autoFocus={true}
          />
          {message}
          <div>
            <Button type="submit" size="lg" busy={busy} className="w-full">
              {sendText}
            </Button>
            <SlowNote busy={busy} />
          </div>
        </form>
        <p className="mt-6 text-center text-sm">
          <Link to="/login" state={{ email: email }} className="font-medium text-signal-text underline-offset-4 hover:underline">
            Back to log in
          </Link>
        </p>
      </div>
    );
  } else {
    sentAt = code.sentAt;

    var saveText = "Save and log in";
    if (busy) {
      saveText = "Saving...";
    }

    var devNote = null;
    if (code.devCode) {
      devNote = (
        <p className="rounded-xl border border-dashed border-line px-4 py-2.5 text-sm text-muted">
          Only on your laptop: the code is <strong className="text-text tabular-nums">{code.devCode}</strong>
        </p>
      );
    }

    body = (
      <div>
        <h1 className="font-display text-2xl font-semibold">Make a new password</h1>
        <p className="mt-2 leading-relaxed text-muted">
          If <strong className="font-medium break-words text-text">{email}</strong> has an account, we just mailed it a
          6-digit code.
        </p>
        <form onSubmit={handleSave} noValidate className="mt-6 flex flex-col gap-5">
          {/* Not visible. Tells the browser's password manager which account the new password is for. */}
          <input type="email" name="email" autoComplete="username" value={email} readOnly className="hidden" />
          <div>
            <p className="mb-1.5 text-sm font-medium">The code</p>
            <CodeInput
              value={digits}
              onChange={handleDigits}
              look={look}
              locked={busy}
              inputRef={codeRef}
              autoFocus={true}
            />
          </div>
          {devNote}
          <PasswordField
            label="Your new password"
            value={password}
            onChange={handlePassword}
            hint={PASSWORD_HINT}
            error={badPassword}
            autoComplete="new-password"
          />
          {message}
          <div>
            <Button type="submit" size="lg" busy={busy} className="w-full">
              {saveText}
            </Button>
            <SlowNote busy={busy} />
          </div>
        </form>
        <div className="mt-6 flex flex-col items-start gap-3 border-t border-line pt-5">
          <p className="text-sm text-muted">Can't find it? Look in your spam folder too.</p>
          <ResendCode resendAt={code.resendAt} onSend={handleResend} />
          <button
            type="button"
            onClick={changeEmail}
            className="cursor-pointer text-sm font-medium text-signal-text underline-offset-4 hover:underline"
          >
            Wrong email? Change it
          </button>
        </div>
      </div>
    );
  }

  return (
    <AuthLayout step={step} pass={{ name: nameFromEmail(email), email: email, status: "New password", sentAt: sentAt, done: false }}>
      {body}
    </AuthLayout>
  );
}
