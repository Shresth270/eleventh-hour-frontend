import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext.jsx";
import { SKIP_AUTH } from "@/config.js";
import LoadingScreen from "./LoadingScreen.jsx";
import ServerDown from "./ServerDown.jsx";

// Wrap a page in this to make it login-only.
//   <ProtectedRoute><Feed /></ProtectedRoute>
//   <ProtectedRoute adminOnly={true}><Admin /></ProtectedRoute>
export default function ProtectedRoute(props) {
  var auth = useAuth();
  var location = useLocation();

  // Dev preview only (see .env.example). Never true in a production build.
  if (SKIP_AUTH) {
    return props.children;
  }

  if (auth.loading) {
    return <LoadingScreen />;
  }

  if (!auth.user && auth.offline) {
    return <ServerDown onRetry={auth.retry} />;
  }

  // Not logged in: go to the login page, and remember where they wanted to go
  if (!auth.user) {
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  }

  if (props.adminOnly && auth.user.role !== "admin") {
    return <Navigate to="/app/feed" replace />;
  }

  return props.children;
}
