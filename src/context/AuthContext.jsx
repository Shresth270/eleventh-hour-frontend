import { createContext, useContext, useEffect, useState } from "react";
import { api, getToken, setToken, clearToken, AUTH_EXPIRED_EVENT, TOKEN_KEY } from "@/lib/api.js";
import { forgetAnswers, keepAnswer } from "@/lib/savedAnswers.js";
import { isKnownDevice, rememberDevice } from "@/lib/knownDevice.js";

// Holds "who is logged in" for the whole app.
// Read it in any component with: var auth = useAuth();
//   auth.user          the logged-in user, or null
//   auth.loading       true while the saved login is being checked at start-up
//   auth.offline       true when a login is saved but the server does not answer
//   auth.visitor       who looks at the main page. It decides which buttons are there:
//                        "inside"  logged in, or a saved login that is still being checked
//                        "member"  has logged in on this device before, but is logged out now
//                        "new"     everybody else
//   auth.retry()       check the saved login again (the "Try again" button)
//   auth.refresh()     ask the server for the user again, without a loading screen
//   auth.sessionEnded  true when the server says the saved login is over (shown on the login page)
//   auth.saveLogin(token, user)   call after login, verify-email or reset-password succeeds
//   auth.logout()                 forget the login on this device
//   auth.logoutEverywhere()       end every login of this account. Throws if the server can't be reached,
//                                 and then nothing is logged out.

// A sleeping server needs up to a minute, so we keep trying a little longer than that
var KEEP_TRYING_MS = 75 * 1000;
var PAUSE_MS = 3000;

function wait(ms) {
  return new Promise(function (resolve) {
    setTimeout(resolve, ms);
  });
}

var AuthContext = createContext(null);

export function AuthProvider(props) {
  var userState = useState(null);
  var user = userState[0];
  var setUser = userState[1];

  // "checking", "ready" or "offline"
  var statusState = useState("checking");
  var status = statusState[0];
  var setStatus = statusState[1];

  var endedState = useState(false);
  var sessionEnded = endedState[0];
  var setSessionEnded = endedState[1];

  // Goes up by one each time "Try again" is pressed, which runs the check below again
  var attemptState = useState(0);
  var attempt = attemptState[0];
  var setAttempt = attemptState[1];

  // On first load: if a login is saved, ask the server who it belongs to.
  useEffect(
    function () {
      var stopped = false;

      async function checkSavedLogin() {
        if (!getToken()) {
          setStatus("ready");
          return;
        }

        rememberDevice(); // a saved login means: there is an account
        setStatus("checking");
        var startedAt = Date.now();

        while (!stopped) {
          try {
            var data = await api.get("/api/auth/me");
            if (!stopped) {
              setUser(data.user);
              setStatus("ready");
            }
            return;
          } catch (err) {
            if (stopped) {
              return;
            }
            // 401 = the login is over (api.js already cleared it), 403 = this account may not log in
            if (err.status === 401 || err.status === 403) {
              clearToken();
              forgetAnswers();
              setStatus("ready");
              return;
            }
            // Anything else means the server is asleep or unreachable. The login may still be good, so keep it.
            if (!navigator.onLine || Date.now() - startedAt > KEEP_TRYING_MS) {
              setStatus("offline");
              return;
            }
          }
          await wait(PAUSE_MS);
        }
      }

      checkSavedLogin();

      return function () {
        stopped = true;
      };
    },
    [attempt]
  );

  // api.js fires this event when any request comes back 401 with a token.
  useEffect(function () {
    function onExpired() {
      forgetAnswers();
      setUser(null);
      setSessionEnded(true);
    }
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return function () {
      window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
    };
  }, []);

  // The browser tells us when another tab logs in or out. Then this tab starts fresh too,
  // so two tabs never show two different people.
  useEffect(function () {
    function onOtherTab(event) {
      if (event.key === TOKEN_KEY && event.oldValue !== event.newValue) {
        window.location.reload();
      }
    }
    window.addEventListener("storage", onOtherTab);
    return function () {
      window.removeEventListener("storage", onOtherTab);
    };
  }, []);

  function retry() {
    setAttempt(attempt + 1);
  }

  async function refresh() {
    try {
      var data = await api.get("/api/auth/me");
      setUser(data.user);
    } catch (err) {
      // 401 is handled by the event above. Anything else: keep what we have.
    }
  }

  function saveLogin(token, newUser) {
    forgetAnswers(); // someone else may have used this device before
    setToken(token);
    rememberDevice();
    updateUser(newUser);
    setStatus("ready");
    setSessionEnded(false);
  }

  function logout() {
    clearToken();
    forgetAnswers();
    setUser(null);
    setSessionEnded(false);
  }

  async function logoutEverywhere() {
    await api.post("/api/auth/logout-all");
    logout();
  }

  // The user as the server just sent it. The saved answer has to know about it too.
  function updateUser(newUser) {
    setUser(newUser);
    keepAnswer("/api/auth/me", { user: newUser });
  }

  var visitor = "new";
  if (user || getToken()) {
    visitor = "inside";
  } else if (isKnownDevice()) {
    visitor = "member";
  }

  var value = {
    user: user,
    loading: status === "checking",
    offline: status === "offline",
    visitor: visitor,
    retry: retry,
    refresh: refresh,
    sessionEnded: sessionEnded,
    saveLogin: saveLogin,
    logout: logout,
    logoutEverywhere: logoutEverywhere,
    updateUser: updateUser,
  };

  return <AuthContext.Provider value={value}>{props.children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
