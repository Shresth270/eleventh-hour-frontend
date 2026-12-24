import { Route, Routes } from "react-router-dom";
import NotFound from "@/pages/NotFound.jsx";
import Admin from "./Admin.jsx";
import CheckCard from "./CheckCard.jsx";
import Mails from "./Mails.jsx";
import Numbers from "./Numbers.jsx";
import Queue from "./Queue.jsx";

// Everything under /app/admin. Only admins get this far (see AppPages.jsx),
// and the server checks it again with every request.
export default function AdminPages() {
  return (
    <Routes>
      <Route element={<Admin />}>
        <Route index element={<Numbers />} />
        <Route path="cards" element={<Queue />} />
        <Route path="cards/:id" element={<CheckCard />} />
        <Route path="mails" element={<Mails />} />
        <Route path="*" element={<NotFound inside={true} />} />
      </Route>
    </Routes>
  );
}
