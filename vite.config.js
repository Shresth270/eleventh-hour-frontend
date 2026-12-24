import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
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

// Files with a fixed name that the site also needs without internet
var OTHER_FILES = ["/", "/theme.js", "/site.webmanifest", "/favicon.svg", "/icon-192.png"];

// After every build: writes the list of the site's files and a version number into sw.js.
// So sw.js changes with every new version, the browser notices, and it saves the new files.
function fillServiceWorker() {
  var folder = "";

  return {
    name: "fill-service-worker",
    apply: "build",
    configResolved: function (config) {
      folder = path.resolve(config.root, config.build.outDir);
    },
    writeBundle: function () {
      var files = OTHER_FILES.slice();
      var names = fs.readdirSync(path.join(folder, "assets"));
      for (var i = 0; i < names.length; i++) {
        // Letters we don't use (the fonts come with extra files for other languages)
        if (names[i].indexOf("latin-ext") === -1 && names[i].indexOf("vietnamese") === -1) {
          files.push("/assets/" + names[i]);
        }
      }

      // The files in /assets/ have their version in the name. The page itself has not, so its text counts too.
      var page = fs.readFileSync(path.join(folder, "index.html"), "utf8");
      var version = createHash("sha256").update(files.join() + page).digest("hex").slice(0, 10);

      var swFile = path.join(folder, "sw.js");
      var text = fs.readFileSync(swFile, "utf8");
      text = text.replace('"BUILD_FILES"', JSON.stringify(files)).replace("BUILD_VERSION", version);
      fs.writeFileSync(swFile, text);
    },
  };
}

// The two fonts that every page needs. The page asks for them right at the start,
// so the letters don't change their shape after you can already read them.
var FONTS = ["bricolage-grotesque-latin-opsz-normal", "instrument-sans-latin-wght-normal"];

function fetchFontsEarly() {
  return {
    name: "fetch-fonts-early",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler: function (html, context) {
        var tags = [];
        for (var file in context.bundle) {
          for (var i = 0; i < FONTS.length; i++) {
            if (file.indexOf(FONTS[i]) !== -1) {
              tags.push({
                tag: "link",
                attrs: { rel: "preload", as: "font", type: "font/woff2", href: "/" + file, crossorigin: "" },
                injectTo: "head",
              });
            }
          }
        }
        return tags;
      },
    },
  };
}

// "@" points to the src folder, so imports look like: import X from "@/lib/api.js"
export default defineConfig({
  plugins: [react(), tailwindcss(), fetchFontsEarly(), fillServiceWorker()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
