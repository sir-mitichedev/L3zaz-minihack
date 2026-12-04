# HackMate

Find your team for hackathons, miniathons and buildathons. Post your skills, pick an event, get matched with people who ship.

> Status: log in, sign up, forgot/reset password and the main page (events, teams, people, create a team) are done, in day and night mode. Runs without a backend in demo mode.

## Try it in 10 seconds (no install)

Double-click **`HackMate.html`** (the single-file build). It opens on the login screen.
Test account: **`demo@hackmate.dev`** / **`demo1234`** (the login page has a "Fill it in" button).

## Tech

| Layer    | Choice                                                                                           |
| -------- | ------------------------------------------------------------------------------------------------ |
| Frontend | React 19, TypeScript, Vite, React Router (hash routes), plain CSS with design tokens             |
| Backend  | In `api/` (see [`docs/BACKEND_CONTRACT.md`](docs/BACKEND_CONTRACT.md))                           |
| Hosting  | Any static host for the frontend (GitHub Pages, Vercel, Netlify), Render/Railway for the backend |
| CI       | GitHub Actions: type-check + build on every push, optional deploy to GitHub Pages                |

## Repository layout

```
hackmate/
├── HackMate.html            single-file build, works by double-click
├── web/                     React frontend
│   └── src/
│       ├── api/             ALL backend communication lives here
│       │   ├── http.ts      fetch wrapper: token, timeout, error mapping
│       │   ├── auth.ts      login / signup / me / forgot / reset
│       │   ├── hackmate.ts  events / teams / people / join / invite
│       │   ├── errors.ts    ApiError + error codes
│       │   └── mock*.ts     fake backend in the browser (demo mode)
│       ├── context/         AuthContext (user), ThemeContext (day/night)
│       ├── pages/           Login, Signup, ForgotPassword, ResetPassword, Home
│       ├── components/      Button, TextField, Banner, ... and home/ (cards, modal)
│       ├── data/seed.ts     demo events, teams and people
│       ├── lib/validation.ts  email + password rules
│       └── styles/          tokens.css (colors, day + night), global.css, app.css
├── api/                     backend (teammate)
├── docs/BACKEND_CONTRACT.md the agreement between both sides
└── .github/workflows/       ci.yml (build) and pages.yml (deploy demo)
```

How a login works: `LoginPage` -> `useAuth().login()` -> `api/auth.ts` -> `api/http.ts` -> backend.
Errors come back as `ApiError(code)`, and the page maps each code to a UI state (red field, banner, retry).

Routes (hash based, so they work on any static host and from a local file): `#/login`, `#/signup`, `#/forgot-password`, `#/reset-password?token=...`, `#/home`.
`/` opens the login screen; logged-in users go straight to `#/home`.

## Run it for development

```bash
# needs Node 20.19+ (check with: node -v)
cd web
cp .env.example .env
npm install
npm run dev          # opens http://localhost:5173
npm run build:single # makes dist-single/index.html (the double-click build)
```

**Demo mode** (default, `VITE_USE_MOCK=true`): no backend needed. Data lives in the browser's localStorage.
Try the error states: wrong password, unknown email, 5 wrong passwords in a row (locked), or an email containing `offline` (network error).
Forgot password in demo mode shows the reset link on screen instead of sending an email.

**With the real backend**: start it on port 8000, set `VITE_USE_MOCK=false` in `web/.env`, restart `npm run dev`.

## Connecting the backend

1. Backend follows [`docs/BACKEND_CONTRACT.md`](docs/BACKEND_CONTRACT.md) (auth + events/teams/people endpoints, error codes).
2. In `web/.env`: `VITE_USE_MOCK=false`. In dev, `/api/*` is proxied to `VITE_PROXY_TARGET` (default `http://localhost:8000`), so no CORS setup is needed locally.
3. Need a new endpoint? Add one function in `src/api/` and call it from a page. Nothing else changes.

## Deploy

**GitHub Pages (demo, easiest)**: repo Settings -> Pages -> Source: GitHub Actions. Every push to `main` deploys the demo-mode site.

**Vercel or Netlify**: import the repo, root directory `web`, build `npm run build`, output `dist`.
For the real backend set `VITE_USE_MOCK=false` and `VITE_API_URL=https://<your-backend-host>/api`.

**Backend (Render or Railway)**: deploy `api/`, then set `FRONTEND_URL` to the frontend URL so CORS allows it.

Tip for the jury: keep a demo-mode deployment live so the project always works, even if the backend is down.

## Design

Day mode: split-complementary palette, indigo base, amber accent, mint success, red for errors only.
Night mode: from the Figma "black" frames (charcoal panel, deep indigo-to-charcoal hero).
Type: Space Grotesk + Inter. All values live in `web/src/styles/tokens.css`.
