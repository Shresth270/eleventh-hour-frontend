import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { api } from "@/lib/api.js";
import { useAuth } from "@/context/AuthContext.jsx";
import usePageTitle from "@/lib/usePageTitle.js";
import { NO_CODE, sendNewCode } from "@/lib/codes.js";
import { finishEmail, nameFromEmail } from "@/lib/vitEmail.js";
import { isGoogleOff, savedClientId } from "@/lib/google.js";
import AuthLayout from "@/components/auth/AuthLayout.jsx";
import GoogleLogin from "@/components/auth/GoogleLogin.jsx";
import SlowNote from "@/components/auth/SlowNote.jsx";
import VerifyStep from "@/components/auth/VerifyStep.jsx";
import Button from "@/components/ui/Button.jsx";
import Notice from "@/components/ui/Notice.jsx";
import PasswordField from "@/components/ui/PasswordField.jsx";
import TextField from "@/components/ui/TextField.jsx";

// Logging in. If the password is right but the email was never checked,
// the server says so, and we show the same code screen as after signing up.

export default function Login() {
  usePageTitle("Log in");

  var auth = useAuth();
  var location = useLocation();

  var stepState = useState("form"); // "form" or "code"
  var step = stepState[0];
  var setStep = stepState[1];

  var emailState = useState(function () {
    if (location.state && location.state.email) {
      return location.state.email;
    }
    return "";
  });
  var email = emailState[0];
  var setEmail = emailState[1];

  var passwordState = useState("");
  var password = passwordState[0];
  var setPassword = passwordState[1];

  var errorState = useState("");
  var error = errorState[0];
  var setError = errorState[1];

  var busyState = useState(false);
  var busy = busyState[0];
  var setBusy = busyState[1];

  var codeState = useState(NO_CODE);
  var code = codeState[0];
  var setCode = codeState[1];

  var codeErrorState = useState("");
  var codeError = codeErrorState[0];
  var setCodeError = codeErrorState[1];

  // Logged in (just now, or already): go where they wanted to go
  if (auth.user) {
    var goTo = "/app/feed";
    if (location.state && location.state.from) {
      goTo = location.state.from;
    }
    return <Navigate to={goTo} replace />;
  }

  function handleEmailLeave() {
    setEmail(finishEmail(email));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) {
      return;
    }

    var cleanEmail = finishEmail(email);
    setEmail(cleanEmail);
    if (cleanEmail === "" || password === "") {
      setError("Type your email and your password.");
      return;
    }

    setError("");
    setBusy(true);
    try {
      var data = await api.postPublic("/api/auth/login", { email: cleanEmail, password: password });
      auth.saveLogin(data.token, data.user);
      return;
    } catch (err) {
      if (err.status === 403 && err.data && err.data.verificationRequired) {
        var result = await sendNewCode("signup", cleanEmail);
        setCode(result.code);
        setCodeError(result.error);
        setStep("code");
      } else if (err.status === 401) {
        var wrong = "That email or password is not right. Try again.";
        if (savedClientId() !== "") {
          wrong = "That email or password is not right. Did you sign up with Google? Then use the Google button.";
        }
        setError(wrong);
      } else {
        setError(err.message);
      }
    }
    setBusy(false);
  }

  function handleVerified(data) {
    auth.saveLogin(data.token, data.user);
  }

  function backToForm() {
    setStep("form");
  }

  var body;
  var sentAt = 0;
  var status = "Welcome back";

  if (step === "code") {
    sentAt = code.sentAt;
    status = "Waiting for your code";
    body = (
      <VerifyStep
        email={email}
        code={code}
        startError={codeError}
        onCode={setCode}
        onVerified={handleVerified}
        onChangeEmail={backToForm}
        onLogin={backToForm}
      />
    );
  } else {
    var message = null;
    if (error) {
      message = <Notice tone="error">{error}</Notice>;
    } else if (auth.sessionEnded) {
      message = <Notice>You were logged out. Log in again to go on.</Notice>;
    }

    var buttonText = "Log in";
    if (busy) {
      buttonText = "Logging in...";
    }

    body = (
      <div>
        <h1 className="font-display text-2xl font-semibold">Welcome back</h1>
        <p className="mt-2 text-muted">Log in to see what closes next.</p>

        <GoogleLogin className="mt-6" next="or with a password" />

        <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-5">
          <TextField
            label="Your VIT email"
            type="email"
            name="email"
            value={email}
            onChange={setEmail}
            onBlur={handleEmailLeave}
            placeholder="name.surname2024"
            autoComplete="username"
            autoCapitalize="none"
            autoFocus={email === "" && isGoogleOff()}
          />
          <PasswordField
            label="Your password"
            labelSide={
              <Link
                to="/forgot-password"
                state={{ email: email }}
                className="text-sm font-medium text-signal-text underline-offset-4 hover:underline"
              >
                I forgot it
              </Link>
            }
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
            autoFocus={email !== ""}
          />
          {message}
          <div>
            <Button type="submit" size="lg" busy={busy} className="w-full">
              {buttonText}
            </Button>
            <SlowNote busy={busy} />
          </div>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          New here?{" "}
          <Link to="/signup" state={location.state} className="font-medium text-signal-text underline-offset-4 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    );
  }

  return (
    <AuthLayout step={step} pass={{ name: nameFromEmail(email), email: email, status: status, sentAt: sentAt, done: false }}>
      {body}
    </AuthLayout>
  );
}
