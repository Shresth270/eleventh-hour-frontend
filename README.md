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
- To try signing up without real emails, run the backend on your laptop with `EMAIL_MODE=console`. The code then shows on the page (only with `npm run dev`) and in the backend's terminal.
- To look at the logged-in pages without a backend, set `VITE_SKIP_AUTH=true` in `.env`. It works only with `npm run dev`.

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
| `src/App.jsx` | Which address shows which page |
| `src/pages/` | One file per page: Landing, Signup, Login, ForgotPassword, NotFound, and `app/` for the logged-in pages |
| `src/landing/` | The landing page sections |
| `src/components/auth/` | The blue pass, the six code boxes, "Send me a new code" |
| `src/components/feed/` | The cards, the filters, the big countdown, the loading shapes |
| `src/components/drive/` | The parts of a card's own page: can I apply, the facts, the story so far, the mail |
| `src/components/layout/` | AppShell (sidebar and bars), AccountMenu, ProtectedRoute, LoadingScreen, ServerDown |
| `src/components/ui/` | Small pieces used everywhere: Button, TextField, Chip, Countdown, Logo, ... |
| `src/context/` | Things every page can ask for: `useAuth()`, `useTheme()`, `useToast()`, `useFeedCache()` |
| `src/lib/` | Helpers without any drawing: calling the server, dates, words for a card, codes, filters |
| `src/index.css` | Colours, fonts and base styles (the design system) |
| `brand/` | Logo files for the README, GitHub, LinkedIn and slides |
| `public/` | Tab icon, phone icons, install settings, link preview picture |

## How logging in works

1. **Sign up** (`pages/Signup.jsx`): email, name and password go to the server, and the server mails a 6-digit code.
2. **The code** (`components/auth/VerifyStep.jsx`): the right code gives back a token. `useAuth().saveLogin()` keeps it in `localStorage`.
3. **Every request** goes through `lib/api.js`, which adds the token. If the server answers 401, the login is over: the token is deleted and the login page says so.
4. **The free server sleeps** when nobody uses it. `lib/wakeServer.js` wakes it as soon as the site opens, and the pages explain the wait. A sleeping server never logs you out.

The code screen is remembered in `sessionStorage`, because phones often close a tab while you read your mail. The password is never saved.

## How the feed works

- **The filters live in the address bar** (`lib/feedFilters.js`), so a refresh, the back button and a shared link keep them.
- **`lib/useFeed.js`** loads the cards. Lists that were already loaded are kept for 5 minutes in `FeedCacheContext`, so going back is instant and lands on the same spot.
- **`lib/useTrack.js`** changes the Track button at once and tells the server right after. If the server says no, the button goes back.
- **`lib/cardMorph.js`** makes a card grow into its page with the browser's View Transitions API. Browsers without it simply show the page.
- **Dates** (`lib/dates.js`) are always shown in India time, like in the mails.

## Themes and colour rules

Dark and light themes live in `src/index.css` as two sets of `--c-*` variables. Every Tailwind colour
(`bg-panel`, `text-muted`, ...) reads them, so components never need separate light/dark classes.
The theme follows the device until the user presses the sun/moon switch; the choice is saved on that device.

Blue = the system (buttons, links, selected). Amber = time pressure only (deadlines, countdowns).
Mint = yes (you can apply, the code is right). Rose = no (you can't apply, something went wrong).
Keep each colour to its one meaning.
For small text use the `-text` versions (`text-amber-text`, `text-mint-text`, `text-rose-text`), which stay readable in both themes.

## Reusable pieces

| Component | Use it for |
| --- | --- |
| `InteractiveCard` | Any card: tilts toward the mouse, lifts, light follows the cursor (still on phones) |
| `Countdown` | "closes in 2d 4h" chips; `live` adds ticking seconds with rolling digits |
| `TrackButton` | Track / Tracked toggle with a small burst; `ask` makes it ask before removing |
| `TextField`, `PasswordField` | A box with its label, a hint and an error message |
| `Notice` | A message inside a page (blue for info, red for errors) |
| `useToast()` | A small message at the bottom that goes away by itself |
| `FeedMessage` | "Nothing here" and "something went wrong", with a button |
| `LiveBackground` | The animated grid; `quiet` version runs inside the app (turn off with `LIVE_BACKGROUND_IN_APP` in config.js) |
| `ThemeToggle` | The light/dark switch |
| `Logo` / `LogoMark` | The logo with the name, or the clock alone (`size`, `calm`, `spin`) |
| `LoadingScreen`, `MiniClock` | Loading: the clock with its long hand turning, for a whole page or inside a button |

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
