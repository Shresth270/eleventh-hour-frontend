import { createContext, useContext, useEffect, useState } from "react";
import { api, getToken, setToken, clearToken, AUTH_EXPIRED_EVENT } from "@/lib/api.js";

// Holds "who is logged in" for the whole app.
// Read it in any component with: var auth = useAuth();
//   auth.user          the logged-in user, or null
//   auth.loading       true while the saved token is being checked at start-up
//   auth.sessionEnded  true when the server rejected the token (shown on the login page in 5c)
//   auth.saveLogin(token, user)   call after login or verify-email succeeds
//   auth.logout()                 forget the token on this device
//   auth.logoutEverywhere()       ask the server to end all sessions, then logout

var AuthContext = createContext(null);

export function AuthProvider(props) {
  var userState = useState(null);
  var user = userState[0];
  var setUser = userState[1];

  var loadingState = useState(true);
  var loading = loadingState[0];
  var setLoading = loadingState[1];

  var endedState = useState(false);
  var sessionEnded = endedState[0];
  var setSessionEnded = endedState[1];

  // On first load: if a token is saved, ask the server who it belongs to.
  useEffect(function () {
    var cancelled = false;

    async function checkSavedLogin() {
      if (!getToken()) {
        setLoading(false);
        return;
      }
      try {
        var data = await api.get("/api/auth/me");
        if (!cancelled) {
          setUser(data.user);
        }
      } catch (err) {
        // 401 already cleared the token. Other errors (server asleep) leave it alone.
      }
      if (!cancelled) {
        setLoading(false);
      }
    }

    checkSavedLogin();

    return function () {
      cancelled = true;
    };
  }, []);

  // api.js fires this event when any request comes back 401 with a token.
  useEffect(function () {
    function onExpired() {
      setUser(null);
      setSessionEnded(true);
    }
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return function () {
      window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
    };
  }, []);

  function saveLogin(token, newUser) {
    setToken(token);
    setUser(newUser);
    setSessionEnded(false);
  }

  function logout() {
    clearToken();
    setUser(null);
    setSessionEnded(false);
  }

  async function logoutEverywhere() {
    try {
      await api.post("/api/auth/logout-all");
    } catch (err) {
      // even if the call fails, this device is still logged out below
    }
    logout();
  }

  function updateUser(newUser) {
    setUser(newUser);
  }

  var value = {
    user: user,
    loading: loading,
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
