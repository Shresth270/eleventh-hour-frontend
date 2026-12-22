import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { MotionConfig } from "motion/react";
import { AuthProvider } from "@/context/AuthContext.jsx";
import { ThemeProvider } from "@/context/ThemeContext.jsx";
import App from "@/App.jsx";
import "@/index.css";

// MotionConfig reducedMotion="user": if the device asks for reduced motion,
// every Motion animation drops its movement automatically.
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <BrowserRouter>
          <AuthProvider>
            <App />
          </AuthProvider>
        </BrowserRouter>
      </ThemeProvider>
    </MotionConfig>
  </StrictMode>
);
