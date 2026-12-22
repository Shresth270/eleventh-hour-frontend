<img src="brand/logo-animated.svg" width="96" alt="Eleventh Hour logo: a clock at 11, with the last hour in amber">

# Eleventh Hour (frontend)

Placement and internship mails from the batch mailing list, sorted by what closes first.

React (plain JavaScript) + Vite + Tailwind v4 + Motion. Talks to the backend in `placement-tracker-backend`.

## Run it

```
npm install
copy .env.example .env      (Windows)   or   cp .env.example .env
npm run dev
```

Open http://localhost:5173.

- `.env` points to the live backend. When you run the backend on your laptop, change `VITE_API_URL` to `http://localhost:5050`.
- To see the logged-in pages before the login form exists (Phase 5.2), set `VITE_SKIP_AUTH=true` in `.env`. It works only with `npm run dev`.

## Deploy (Vercel)

1. Push this folder to its own GitHub repo.
2. Vercel > Add New > Project > import the repo > Deploy. Vite is detected and there are no settings to fill in:
   - the backend address comes from `.env.production`
   - the site address for link previews is filled in by Vercel (see `vite.config.js`), and switches to your own domain once you add one and redeploy
3. Render > your backend > Environment: set `CLIENT_URL` to the Vercel address and your laptop, separated by a comma, with no slash at the end. Then save and deploy.

   ```
   https://your-app.vercel.app,http://localhost:5173
   ```

4. Check that the site can reach the backend. Open the Vercel site, press F12, and run this in the Console. It should print `status: "ok"`.

   ```
   await (await fetch("https://placement-tracker-1-b5qm.onrender.com/api/health")).json()
   ```

   A CORS error means `CLIENT_URL` doesn't match the address in the browser's address bar.

`vercel.json` makes every address open the app, so refreshing `/app/feed` works.

## Folder map

| Path | What it holds |
| --- | --- |
| `src/config.js` | App name, API address, landing-page numbers, AI switch |
| `brand/` | Logo files for the README, GitHub, LinkedIn and slides |
| `public/` | Tab icon, phone icons, install settings, link preview picture |
| `src/lib/api.js` | The one function every backend call goes through (token, 401, 429, offline) |
| `src/context/AuthContext.jsx` | Who is logged in; `useAuth()` |
| `src/context/ThemeContext.jsx` | Light or dark; `useTheme()` |
| `src/components/ui/` | Button, Chip, Logo, InteractiveCard, Countdown, RollingText, TrackButton, LiveBackground, ThemeToggle |
| `src/components/layout/` | AppShell (sidebar / bottom bar / page transitions), ProtectedRoute, LoadingScreen |
| `src/pages/` | Landing, Login, Signup, NotFound, and `app/` pages inside the shell |
| `src/landing/` | The landing page sections |
| `src/index.css` | Colours, fonts and base styles (the design system) |

## Themes and colour rules

Dark and light themes live in `src/index.css` as two sets of `--c-*` variables. Every Tailwind colour
(`bg-panel`, `text-muted`, ...) reads them, so components never need separate light/dark classes.
The theme follows the device until the user presses the sun/moon switch; the choice is saved on that device.

Blue = the system (buttons, links, selected). Amber = time pressure only (deadlines, countdowns).
Mint = eligible. Rose = not eligible. Keep each colour to its one meaning.
For small text use the `-text` versions (`text-amber-text`, `text-mint-text`, `text-rose-text`), which stay readable in both themes.

## Reusable pieces for the next phases

| Component | Use it for |
| --- | --- |
| `InteractiveCard` | Any card: tilts toward the mouse, lifts, light follows the cursor (still on phones) |
| `Countdown` | "closes in 2d 4h" chips; `live` adds ticking seconds with rolling digits |
| `TrackButton` | Track / Tracked toggle with a small burst |
| `LiveBackground` | The animated grid; `quiet` version runs inside the app (turn off with `LIVE_BACKGROUND_IN_APP` in config.js) |
| `ThemeToggle` | The light/dark switch |
| `Logo` / `LogoMark` | The logo with the name, or the clock alone (`size`, `calm`, `spin`) |
| `LoadingScreen` | Full-page loading: the clock with its long hand turning |

## The logo

A clock at 11:00. The amber slice between 11 and 12 is the last hour before a deadline, in the same amber the app uses for deadlines.

- **Appears:** the long hand sweeps one full turn and the slice pops in.
- **Idle:** the slice lifts and brightens every few seconds (off inside the app, with `calm`).
- **Hover:** an hour passes and the slice closes. It rewinds when the mouse leaves.

| File in `brand/` | Use it for |
| --- | --- |
| `logo-animated.svg` | README and web pages (it loops by itself) |
| `logo-mark.svg`, `logo-mark-1024.png` | The clock alone, rounded corners |
| `logo-square-1024.png` | Profile pictures and app stores, which cut their own corners |
| `logo-dark-bg`, `logo-light-bg` | Clock and name, for dark or light backgrounds |
| `wordmark-dark-bg`, `wordmark-light-bg` | The name alone |

## Code style

Beginner-friendly JavaScript: `function` declarations, `var`, `for` loops, `if`, `try/catch`, `async/await`.
No arrow functions, destructuring, optional chaining or `.then` chains.
