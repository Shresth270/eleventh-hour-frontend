import { Navigate, Route, Routes } from "react-router-dom";
import AppShell from "@/components/layout/AppShell.jsx";
import ProtectedRoute from "@/components/layout/ProtectedRoute.jsx";
import NotFound from "@/pages/NotFound.jsx";
import Drive from "@/pages/app/Drive.jsx";
import Feed from "@/pages/app/Feed.jsx";
import { adminPages, profilePage, trackerPage } from "@/lib/latePages.js";

// Everything under /app: the frame (AppShell) and the pages inside it.
// The feed and the card page come together with the frame, because one grows into the other (lib/cardMorph.js).
export default function AppPages() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Navigate to="/app/feed" replace />} />
        <Route path="feed" element={<Feed />} />
        <Route path="feed/:id" element={<Drive />} />
        <Route path="tracker" element={<trackerPage.Component />} />
        <Route path="profile" element={<profilePage.Component />} />
        <Route
          path="admin/*"
          element={
            <ProtectedRoute adminOnly={true}>
              <adminPages.Component />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound inside={true} />} />
      </Route>
    </Routes>
  );
}
