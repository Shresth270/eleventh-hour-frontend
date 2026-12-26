import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { api } from "@/lib/api.js";
import { useAuth } from "@/context/AuthContext.jsx";
import usePageTitle from "@/lib/usePageTitle.js";
import { forgetCode } from "@/lib/codes.js";
import { readGoogleAnswer } from "@/lib/google.js";
import AuthLayout from "@/components/auth/AuthLayout.jsx";
import GoogleLogin from "@/components/auth/GoogleLogin.jsx";
import SlowNote from "@/components/auth/SlowNote.jsx";
import Button from "@/components/ui/Button.jsx";
import MiniClock from "@/components/ui/MiniClock.jsx";
import Notice from "@/components/ui/Notice.jsx";

// The address /google. Google sends people back to this page after they have chosen their account (see lib/google.js).
// It gives Google's token to our server, and then you are in. When something is wrong, it says what.

export default function GoogleReturn() {
  usePageTitle("Log in");

  var auth = useAuth();
  var answer = readGoogleAnswer();

  var errorState = useState(answer.error);
  var error = errorState[0];
  var setError = errorState[1];

  // true when our server gave no answer. Google's token is still good then, so we can send it again.
  var againState = useState(false);
  var canSendAgain = againState[0];
  var setCanSendAgain = againState[1];

  // Goes up by one with every "Try again", which sends the token once more
  var attemptState = useState(0);
  var attempt = attemptState[0];
  var setAttempt = attemptState[1];

  useEffect(
    function () {
      if (answer.token === "") {
        return undefined;
      }
      var stopped = false;

      async function logIn() {
        try {
          var data = await api.postPublic("/api/auth/google", { credential: answer.token });
          if (!stopped) {
            forgetCode(); // a sign-up that waited for its code is finished now
            auth.saveLogin(data.token, data.user);
          }
        } catch (err) {
          if (!stopped) {
            setError(err.message);
            setCanSendAgain(err.status === 0 || err.status >= 500);
          }
        }
      }

      logIn();
      return function () {
        stopped = true;
      };
    },
    [attempt]
  );

  function handleAgain() {
    setError("");
    setAttempt(attempt + 1);
  }

  if (auth.user) {
    return <Navigate to={answer.from || "/app/feed"} replace />;
  }
  // Somebody typed this address
  if (answer.token === "" && answer.error === "") {
    return <Navigate to="/login" replace />;
  }

  var body;
  if (error) {
    // Usually the wrong account: then they can go straight back to Google and choose another one
    var again = <GoogleLogin className="mt-6" from={answer.from} next="or" />;
    if (canSendAgain) {
      again = (
        <Button size="lg" className="mt-6 mb-3 w-full" onClick={handleAgain}>
          Try again
        </Button>
      );
    }
    body = (
      <div>
        <h1 className="font-display text-2xl font-semibold">That did not work</h1>
        <Notice tone="error" className="mt-5">
          {error}
        </Notice>
        {again}
        <Button to="/login" state={{ from: answer.from }} size="lg" variant="outline" className="mt-5 w-full">
          Use my password
        </Button>
      </div>
    );
  } else {
    body = (
      <div className="flex flex-col items-center py-6 text-center">
        <MiniClock size={36} />
        <h1 className="mt-4 font-display text-2xl font-semibold">Logging you in...</h1>
        <SlowNote busy={true} />
      </div>
    );
  }

  return (
    <AuthLayout step="google" pass={{ name: "", email: "", status: "Welcome back", sentAt: 0, done: false }}>
      {body}
    </AuthLayout>
  );
}
