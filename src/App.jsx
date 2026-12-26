import { Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import ErrorCatcher from "@/components/layout/ErrorCatcher.jsx";
import LoadingScreen from "@/components/layout/LoadingScreen.jsx";
import ProtectedRoute from "@/components/layout/ProtectedRoute.jsx";
import ScrollToTop from "@/components/layout/ScrollToTop.jsx";
import Landing from "@/pages/Landing.jsx";
import NotFound from "@/pages/NotFound.jsx";
import { appPages, forgotPasswordPage, googleReturnPage, loginPage, privacyPage, signupPage } from "@/lib/latePages.js";

// Which address shows which page.
// The front page is always there. The other pages are loaded when someone needs them (lib/latePages.js),
// and <Suspense> shows the loading screen until they have arrived.
export default function App() {
  return (
    <ErrorCatcher>
      <ScrollToTop />
      <Suspense fallback={<LoadingScreen late={true} />}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<loginPage.Component />} />
          <Route path="/signup" element={<signupPage.Component />} />
          <Route path="/forgot-password" element={<forgotPasswordPage.Component />} />
          <Route path="/google" element={<googleReturnPage.Component />} />
          <Route path="/privacy" element={<privacyPage.Component />} />

          {/* Everything under /app needs a login. The pages inside are listed in pages/app/AppPages.jsx */}
          <Route
            path="/app/*"
            element={
              <ProtectedRoute>
                <appPages.Component />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </ErrorCatcher>
  );
}
