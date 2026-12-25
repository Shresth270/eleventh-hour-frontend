import { useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useReducedMotion } from "motion/react";
import { api } from "@/lib/api.js";
import { useAuth } from "@/context/AuthContext.jsx";
import usePageTitle from "@/lib/usePageTitle.js";
import { CODE_LIFE_MS, NO_CODE, codeJustSent, forgetCode, readCode, rememberCode, waitUntil } from "@/lib/codes.js";
import { finishEmail, isVitEmail, nameFromEmail } from "@/lib/vitEmail.js";
import { isGoogleOff } from "@/lib/google.js";
import { passwordProblem, PASSWORD_HINT } from "@/lib/passwords.js";
import AuthLayout from "@/components/auth/AuthLayout.jsx";
import GoogleLogin from "@/components/auth/GoogleLogin.jsx";
import SlowNote from "@/components/auth/SlowNote.jsx";
import VerifyStep from "@/components/auth/VerifyStep.jsx";
import Button from "@/components/ui/Button.jsx";
import Notice from "@/components/ui/Notice.jsx";
import PasswordField from "@/components/ui/PasswordField.jsx";
import TextField from "@/components/ui/TextField.jsx";

// Making an account, in two steps:
//   "details"  email, name and password. The server then mails a 6-digit code.
//   "code"     type the code. Right code = logged in.

export default function Signup() {
  usePageTitle("Sign up");

  var auth = useAuth();
  var location = useLocation();
  var navigate = useNavigate();
  var reduce = useReducedMotion();
  var emailRef = useRef(null);

  // Did the phone close this tab while the student was reading the mail? Then continue at the code.
  var rememberedState = useState(function () {
    return readCode("signup");
  });
  var remembered = rememberedState[0];

  var firstStep = "details";
  var firstName = "";
  var firstCode = NO_CODE;
  if (remembered) {
    firstStep = "code";
    firstName = remembered.name;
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

  var nameState = useState(firstName);
  var name = nameState[0];
  var setName = nameState[1];

  // Once someone types their own name, we stop filling it in from the email
  var ownNameState = useState(false);
  var ownName = ownNameState[0];
  var setOwnName = ownNameState[1];

  var passwordState = useState("");
  var password = passwordState[0];
  var setPassword = passwordState[1];

  // One message for each box that is not right yet
  var problemsState = useState({});
  var problems = problemsState[0];
  var setProblems = problemsState[1];

  var errorState = useState("");
  var error = errorState[0];
  var setError = errorState[1];

  var takenState = useState(false);
  var taken = takenState[0];
  var setTaken = takenState[1];

  var busyState = useState(false);
  var busy = busyState[0];
  var setBusy = busyState[1];

  var codeState = useState(firstCode);
  var code = codeState[0];
  var setCode = codeState[1];

  // What the last code was sent for, so going back and forth without changes does not send another one
  var lastSentRef = useRef("");

  var doneState = useState(false);
  var done = doneState[0];
  var setDone = doneState[1];

  if (auth.user) {
    var goTo = "/app/feed";
    if (location.state && location.state.from) {
      goTo = location.state.from;
    }
    return <Navigate to={goTo} replace />;
  }

  function handleEmail(text) {
    setEmail(text);
    setTaken(false);
    if (!ownName) {
      setName(nameFromEmail(text));
    }
    if (problems.email) {
      setProblems({ name: problems.name, password: problems.password });
    }
  }

  function handleEmailLeave() {
    setEmail(finishEmail(email));
  }

  function handleName(text) {
    setName(text);
    setOwnName(text !== "");
    if (problems.name) {
      setProblems({ email: problems.email, password: problems.password });
    }
  }

  function handlePassword(text) {
    setPassword(text);
    if (problems.password) {
      setProblems({ email: problems.email, name: problems.name });
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) {
      return;
    }

    var cleanEmail = finishEmail(email);
    var cleanName = name.trim().replace(/\s+/g, " ");
    setEmail(cleanEmail);
    setName(cleanName);
    setError("");
    setTaken(false);

    var found = {};
    if (!isVitEmail(cleanEmail)) {
      found.email = "Use your VIT email. It ends with @vitstudent.ac.in";
    }
    if (cleanName.length < 2 || cleanName.length > 60) {
      found.name = "Tell us your name.";
    }
    if (passwordProblem(password)) {
      found.password = passwordProblem(password);
    }
    setProblems(found);
    if (found.email || found.name || found.password) {
      return;
    }

    var sentFor = cleanEmail + "|" + cleanName + "|" + password;
    if (sentFor === lastSentRef.current && Date.now() - code.sentAt < CODE_LIFE_MS) {
      setStep("code");
      return;
    }

    setBusy(true);
    try {
      var data = await api.postPublic("/api/auth/signup", { name: cleanName, email: cleanEmail, password: password });
      var sent = codeJustSent(data);
      lastSentRef.current = sentFor;
      setCode(sent);
      rememberCode("signup", cleanEmail, cleanName, sent.sentAt);
      setStep("code");
    } catch (err) {
      if (err.status === 409) {
        setTaken(true);
      } else if (err.status === 429 && waitUntil(err) > 0) {
        var seconds = Math.ceil((waitUntil(err) - Date.now()) / 1000);
        setError("We sent you a code a moment ago. Wait " + seconds + " seconds, then press the button again.");
      } else {
        setError(err.message);
      }
    }
    setBusy(false);
  }

  function handleNewCode(newCode) {
    setCode(newCode);
    if (newCode.sentAt > 0) {
      rememberCode("signup", email, name, newCode.sentAt);
    }
  }

  async function handleVerified(data) {
    forgetCode();
    setDone(true);
    // A short moment to enjoy the green boxes
    if (!reduce) {
      await new Promise(function (resolve) {
        setTimeout(resolve, 900);
      });
    }
    auth.saveLogin(data.token, data.user);
  }

  function handleChangeEmail() {
    forgetCode();
    setStep("details");
  }

  function handleLogin() {
    forgetCode();
    navigate("/login", { state: { email: email } });
  }

  var status = "Your new pass";
  var sentAt = 0;
  var body;

  if (step === "code") {
    status = "Waiting for your code";
    sentAt = code.sentAt;
    body = (
      <VerifyStep
        email={email}
        code={code}
        onCode={handleNewCode}
        onVerified={handleVerified}
        onChangeEmail={handleChangeEmail}
        onLogin={handleLogin}
      />
    );
  } else {
    var message = null;
    if (taken) {
      message = (
        <Notice>
          You already have an account with this email.{" "}
          <Link to="/login" state={{ email: email }} className="font-medium text-signal-text underline underline-offset-4">
            Log in
          </Link>
        </Notice>
      );
    } else if (error) {
      message = <Notice tone="error">{error}</Notice>;
    }

    var buttonText = "Send me a code";
    if (busy) {
      buttonText = "Sending...";
    }

    body = (
      <div>
        <h1 className="font-display text-2xl font-semibold">Create your account</h1>
        <p className="mt-2 text-muted">It takes about a minute.</p>

        <GoogleLogin className="mt-6" next="or with a code by mail" />

        <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-5">
          <TextField
            label="Your VIT email"
            type="email"
            name="email"
            value={email}
            onChange={handleEmail}
            onBlur={handleEmailLeave}
            placeholder="name.surname2024"
            hint="Type the first part. We add the rest."
            error={problems.email}
            autoComplete="username"
            autoCapitalize="none"
            autoFocus={isGoogleOff()}
            inputRef={emailRef}
          />
          <TextField
            label="Your name"
            name="name"
            value={name}
            onChange={handleName}
            error={problems.name}
            autoComplete="name"
            autoCapitalize="words"
          />
          <PasswordField
            label="Make a password"
            value={password}
            onChange={handlePassword}
            hint={PASSWORD_HINT}
            error={problems.password}
            autoComplete="new-password"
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
          Already have an account?{" "}
          <Link to="/login" state={location.state} className="font-medium text-signal-text underline-offset-4 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    );
  }

  return (
    <AuthLayout step={step} pass={{ name: name, email: email, status: status, sentAt: sentAt, done: done }}>
      {body}
    </AuthLayout>
  );
}
