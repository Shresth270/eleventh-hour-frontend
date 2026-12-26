<img src="brand/logo-animated.svg" width="96" alt="Eleventh Hour logo: a clock at 11, with the last hour in amber">

# Eleventh Hour (frontend)

Placement and internship mails from the batch mailing list, sorted by what closes first.

React (plain JavaScript) + Vite + Tailwind v4 + Motion + dnd-kit. Talks to the backend in `placement-tracker-backend`.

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

`vercel.json` does two things:

- Every address opens the app, so refreshing `/app/feed` works.
- It sends safety rules with every page. The important one is `Content-Security-Policy`: the browser runs only scripts from this site, so a script that someone sneaks into a page does nothing. **If you add another script from another website later (for example for visitor numbers), add its address to `script-src`**, or it will not load. The rules count only on Vercel, not with `npm run dev`.

## Folder map

| Path | What it holds |
| --- | --- |
| `src/config.js` | App name, contact email, API address, landing-page numbers, "the last 7 days", AI switch |
| `src/App.jsx` | Which address shows which page |
| `src/pages/` | One file per page: Landing, Signup, Login, ForgotPassword, GoogleReturn, Privacy, NotFound, `app/` for the logged-in pages and `app/admin/` for the admin |
| `src/landing/` | The landing page sections |
| `src/components/auth/` | "Continue with Google", the blue pass, the six code boxes, "Send me a new code" |
| `src/components/feed/` | The cards, the filters, the big countdown, the loading shapes |
| `src/components/drive/` | The parts of a card's own page: can I apply, who is on the list, its Excel and PDF files, the facts, the story so far, the mail |
| `src/components/tracker/` | The board, the phone list, and the pickers for the step, the reminder and the notes |
| `src/components/profile/` | The ring that fills up, the skills box, and "Use it like an app" |
| `src/components/admin/` | The whole mail next to the boxes, and the buttons to pick branches and batches |
| `src/components/chat/` | The AI chat |
| `src/components/layout/` | AppShell (sidebar and bars), Bell, Congrats (the pop-up when you got selected), AccountMenu, ProtectedRoute, LoadingScreen, ServerDown, SavedNote, ErrorCatcher |
| `src/components/ui/` | Small pieces used everywhere: Button, TextField, Chip, Countdown, Sheet, Logo, ... |
| `src/context/` | Things every page can ask for: `useAuth()`, `useTheme()`, `useToast()`, `useFeedCache()`, `useTracker()` |
| `src/lib/` | Helpers without any drawing: calling the server, dates, words for a card, codes, filters |
| `src/index.css` | Colours, fonts and base styles (the design system) |
| `brand/` | Logo files for the README, GitHub, LinkedIn and slides |
| `public/` | Tab icon, phone icons, install settings, link preview picture, `sw.js` (opens the site without internet), `theme.js` (light or dark before the first picture) |

## How logging in works

There are two ways in. The short one is **"Continue with Google"** (`components/auth/GoogleLogin.jsx`): the button sends you to Google, you choose your VIT account, and Google sends you back to `/google` (`pages/GoogleReturn.jsx`) with a signed token. The server checks the token (`POST /api/auth/google`), and you are in. There is no second window, because many browsers block those. The website asks the server for the Client ID, so there is nothing to set here. How to get one: `docs/google-login.md` in the backend. Without a Client ID the button is hidden.

The other way is email and password:

1. **Sign up** (`pages/Signup.jsx`): email, name and password go to the server, and the server mails a 6-digit code.
2. **The code** (`components/auth/VerifyStep.jsx`): the right code gives back a token. `useAuth().saveLogin()` keeps it in `localStorage`.
3. **Every request** goes through `lib/api.js`, which adds the token. If the server answers 401, the login is over: the token is deleted and the login page says so.
4. **The free server sleeps** when nobody uses it. `lib/wakeServer.js` wakes it as soon as the site opens, and the pages explain the wait. A sleeping server never logs you out.
5. **The main page** has other buttons for people who already have an account. `auth.visitor` says who is looking: `new` (Create free account), `inside` (Open the app) or `member`, who is logged out (Log in).

The code screen is remembered in `sessionStorage`, because phones often close a tab while you read your mail. The password is never saved.

## How the feed works

- **The filters live in the address bar** (`lib/feedFilters.js`), so a refresh, the back button and a shared link keep them.
- **"The last 7 days"** under the greeting, and in two places on the main page, is `MAIL_DAYS` in `src/config.js`. It is only words. What the backend really looks through at every check is `INGEST_SINCE_DAYS` on Render, so change both together. Cards that already exist stay, however old they are.
- **`lib/useFeed.js`** loads the cards. Lists that were already loaded are kept for 5 minutes in `FeedCacheContext`, so going back is instant and lands on the same spot.
- **`lib/useTrack.js`** changes the Track button at once and tells the server right after. If the server says no, the button goes back.
- **`lib/cardMorph.js`** makes a card grow into its page with the browser's View Transitions API. Browsers without it simply show the page.
- **Dates** (`lib/dates.js`) are always shown in India time, like in the mails.

## Lists of students

A registration is for everybody who fits the rules, so its page says if you can apply. A test, an interview, a shortlist and a result are for a list of students, so their pages say who is on it (`lib/lists.js` and `components/drive/WhoIsOnIt.jsx`).

- The backend reads the list from the mail or from its Excel or PDF file. Fewer than 30 students: the page shows their names. 30 or more: it shows a button to the file.
- The backend also compares the list with your profile. The answer is `yes` (register number and name fit), `maybe` (your full name is on it, but there is no number to compare), or `no`.
- When you are on a list of selected students, `components/layout/Congrats.jsx` says congratulations every time you open the site, until you press "Don't show this again". The bell says it too, and it also names the interviews and tests you are called for.

## How the tracker, the bell and the chat work

- **`TrackerContext`** holds your tracked cards and your reminders. The tracker page, the card pages, the bell and the chat all use it, so a change in one place shows everywhere. Changes show at once; if the server says no, they go back.
- **The board** (`components/tracker/Board.jsx`) uses `@dnd-kit/core` for dragging. Everything also works without a mouse: press a card and pick the step in the panel.
- **The bell** asks `GET /api/tracking/reminders` every 5 minutes, when you come back to the tab, and exactly when your next reminder is due. Reminders show only on the site; nothing is sent by mail.
- **The profile** saves every box by itself when you leave it. A new CGPA or branch empties the feed cache, so every card is checked again.
- **The branches** (`lib/branches.js`) are the 19 B.Tech branches on VIT's own page. The backend has the same list in `src/utils/branches.js`, so a new branch goes into both. The backend also knows that "CSE" in a mail means the smaller CSE branches too.
- **The chat** (`Ctrl+K`) shows only when the backend has an AI key: `GROQ_API_KEY` (free) or `ANTHROPIC_API_KEY` (Claude, paid). Without one, students see nothing and the admin sees how to switch it on. The server keeps no conversation: `lib/chatFormat.js` sends the last part of it with every question. A long answer shows from its first line on, with the first 4 cards under it and a button for the rest. The backend never sends your name or register number to the AI.

## How the admin pages work

Only accounts with the role `admin` see them, and the backend checks it again with every request.

- **Numbers** (`pages/app/admin/Numbers.jsx`): what waits for you, and what happened to the mails. Pressing a bar shows those mails.
- **Check cards** (`Queue.jsx`, `CheckCard.jsx`): the cards the computer was not sure about. The mail stands on one side, the boxes on the other. "Fill in the gaps" reads the mail again and fills only empty boxes; nothing is saved until you press a button. "Show it to students" saves, publishes, and brings the next card. The rules for the boxes are in `lib/cardForm.js`.
- **Mails** (`Mails.jsx`): every mail we got. If one about a job was skipped by mistake, "Read it again" turns it into a card.
- A card that is already in the feed has a "Fix this card" button for admins.

## Without internet, and while the server sleeps

Two separate things work together:

1. **Your last cards** (`lib/savedAnswers.js`): `lib/api.js` keeps the last answer to every GET on the device. If the server doesn't answer within 3 seconds, or there is no internet, you see that saved answer. `SavedNote` says so at the top, keeps knocking at the server, and loads everything again as soon as it answers. Logging out deletes all of it. Admin pages, searches and chats are never saved.
2. **The site itself** (`public/sw.js`, a service worker): after the first login it saves all files of the site. With internet the page always comes from the internet, so nobody gets stuck on an old version. `vite.config.js` writes the list of files and a version number into it with every build. It runs only on the built site, not with `npm run dev`.

`lib/phoneApp.js` starts it and holds the "Install the app" button. Chrome and Edge show that button; on an iPhone people use Share, then "Add to Home Screen".

## Why the front page opens fast

Only the front page is in the first file. `lib/latePages.js` loads the other pages when they are needed, or a little earlier when the browser has nothing else to do. If a page can't be loaded or has a mistake in it, `ErrorCatcher` shows a message and the rest of the site keeps working.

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
| `Sheet` | A panel that slides in from the side (from the bottom on phones) |
| `SelectField` | A list to pick from, with its label |
| `usePages(address)` | A list from the server that comes page by page, with "Show more" |
| `SearchBox` | Searches while you type; the `/` key jumps into it |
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
No arrow functions, destructuring, optional chaining, `.then` chains or classes (except `ErrorCatcher`, because React needs a class there).
