import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { MotionConfig } from "motion/react";
import { AuthProvider } from "@/context/AuthContext.jsx";
import { ThemeProvider } from "@/context/ThemeContext.jsx";
import { ToastProvider } from "@/context/ToastContext.jsx";
import { appPages, loadNow, reloadWhenOutdated } from "@/lib/latePages.js";
import { watchInstall } from "@/lib/phoneApp.js";
import { wakeServer } from "@/lib/wakeServer.js";
import App from "@/App.jsx";
import "@/index.css";

// The free server sleeps when nobody uses it. Start waking it now, before anyone needs it.
wakeServer();

watchInstall();
reloadWhenOutdated();

// Someone opened the app itself: fetch its pages now, while the login is still being checked
if (window.location.pathname.indexOf("/app") === 0) {
  loadNow([appPages]);
}

// MotionConfig reducedMotion="user": if the device asks for reduced motion,
// every Motion animation drops its movement automatically.
//
// useTransitions={false}: the page changes at the same moment as the state around it.
// Logging out needs this (or you would see the login page flash by), and so does lib/cardMorph.js.
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ToastProvider>
          <BrowserRouter useTransitions={false}>
            <AuthProvider>
              <App />
            </AuthProvider>
          </BrowserRouter>
        </ToastProvider>
      </ThemeProvider>
    </MotionConfig>
  </StrictMode>
);
