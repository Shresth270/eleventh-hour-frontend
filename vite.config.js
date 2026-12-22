import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

// The site's own address. index.html needs it for the picture shown when someone shares the link.
// On Vercel it is filled in for you: your own domain once you add one, the .vercel.app address until then.
// On your laptop it stays empty, which is fine.
if (!process.env.VITE_SITE_URL) {
  process.env.VITE_SITE_URL = "";
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    process.env.VITE_SITE_URL = "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL;
  }
}

// "@" points to the src folder, so imports look like: import X from "@/lib/api.js"
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
