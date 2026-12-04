# HackMate

**Find the right team for your next hackathon, miniathon or buildathon.**

HackMate connects builders who want to compete with teams that need their skills. Browse upcoming events, see which teams still have open spots and which roles they need, request to join, or create your own team in under a minute.

> Try it now, no install: double-click [`HackMate.html`](HackMate.html).
> Test account: `demo@hackmate.dev` / `demo1234` (the login page has a "Fill it in" button).

---

## The real-life problem

Hackathons are won by balanced teams, yet **forming a team is still left to chance**:

- **Solo participants stay home.** Many students want to join a hackathon but don't know anyone to team up with, so they skip it.
- **Teams are unbalanced.** Four developers and nobody who can design or pitch. Or a great designer with no one to build the idea.
- **Matching happens in messy group chats.** Messages like "looking for a frontend dev" get buried in WhatsApp, Discord and Facebook groups, with no way to filter by skill, event or availability.
- **Time is wasted at the start.** The first hours of a 6, 24 or 48-hour event go to finding teammates instead of building.
- **Organizers have no visibility.** They can't see who is still looking for a team before the event starts.

## Our solution

HackMate is a single place where team formation is **visible, filterable and fast**.

| Need                             | What HackMate gives you                                                                                                |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| "Which team needs my skills?"    | A **Teams** tab showing the roles each team still needs and how many spots are left. One click to **request to join**. |
| "I have an idea but need people" | **Create a team**: choose the event, describe the idea, pick the roles you need and the team size.                     |
| "Who is available?"              | A **People** tab with skills, role and event interests. One click to **invite** someone to your team.                  |
| "Too many results"               | Search and filters by event type (hackathon, miniathon, buildathon).                                                   |
| "I'm working at night"           | **Day and night mode**, saved between visits.                                                                          |

### Main features

- Sign up, log in, **forgot / reset password**, with clear error states (wrong password, account not found, network error, too many attempts, weak password, expired link)
- Main page with **Events, Teams and People** tabs, search and filters
- Create a team, request to join, invite a builder, cancel either at any time
- Responsive layout (desktop and phone), accessible forms (labels, keyboard, focus rings, readable contrast)
- Works **without a backend** in demo mode, so the project can always be shown to the jury

---

## Technologies and frameworks

### Frontend (`web/`)

| Technology                     | Why we used it                                                                                   |
| ------------------------------ | ------------------------------------------------------------------------------------------------ |
| **React 19**                   | Component-based UI: cards, forms and modals are reused across pages                              |
| **TypeScript**                 | Types for users, teams and API errors catch mistakes before runtime                              |
| **Vite**                       | Fast dev server and build; also produces the single-file `HackMate.html`                         |
| **React Router** (hash routes) | Pages without reloads; works on GitHub Pages and from a local file                               |
| **Plain CSS + design tokens**  | One file (`tokens.css`) holds the whole palette for day and night mode, with no extra dependency |
| **Fetch API**                  | One small wrapper (`api/http.ts`) adds the token, handles timeouts and maps errors               |
| **Google Fonts**               | Space Grotesk (headings) and Inter (body)                                                        |

### Backend (`api/`)

| Technology               | Why                                                                                                                                                          |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **MongoDB**              | Document database. Teams, events and users map naturally to documents, and a team's list of needed roles and members is stored as arrays inside one document |
| **REST API (JSON)**      | Follows [`docs/BACKEND_CONTRACT.md`](docs/BACKEND_CONTRACT.md): auth, events, teams, people                                                                  |
| **Token authentication** | The frontend sends `Authorization: Bearer <token>` on every request                                                                                          |

> Backend framework and libraries: Node.js, Express, Mongoose, JWT, bcrypt.

### Design, tooling and hosting

| Tool                                 | Use                                                                                           |
| ------------------------------------ | --------------------------------------------------------------------------------------------- |
| **Figma**                            | UI design for every screen in day and night mode (exported as SVG)                            |
| **GitHub + GitHub Actions**          | Source code, automatic build check on every push, optional deploy of the demo to GitHub Pages |
| **GitHub Pages / Vercel / Netlify**  | Frontend hosting                                                                              |
| **Render / Railway + MongoDB Atlas** | Backend and database hosting                                                                  |

---

## How it works

```mermaid
flowchart LR
  U[User in browser] --> F[React frontend]
  F -->|REST + JSON, Bearer token| B[Backend API]
  B --> M[(MongoDB)]
  F -. demo mode .-> L[(localStorage mock)]
```

1. The user logs in. The backend checks the password and returns a token and the user.
2. The frontend stores the token and loads events, teams and people.
3. Actions (request to join, invite, create a team) call the API; the screen updates instantly and rolls back if the request fails.
4. In **demo mode** the same code talks to a fake backend stored in the browser, so everything works offline.

### Data model (MongoDB)

Suggested collections; adapt to what the backend actually stores:

| Collection | Main fields                                                                  |
| ---------- | ---------------------------------------------------------------------------- |
| `users`    | `name`, `discordUsername`, `passwordHash`, `role`, `skills[]`, `interests[]` |
| `teams`    | `name`, `eventId`, `blurb`, `rolesNeeded[]`, `members[]`, `size`, `ownerId`  |

---

## Repository structure

```
hackmate/
├── index.html                single-file build, works by double-click
├── web/                      React frontend
│   ├── public/
│   └── src/
│       ├── api/              all backend communication (http, auth, hackmate, mocks)
│       ├── context/          AuthContext (user), ThemeContext (day/night)
│       ├── pages/            Login, Signup, ChooseRole, Home
│       ├── components/       Button, TextField, Banner, ... and home/ (TeamCard, CreateTeamModal)
│       ├── lib/              validation rules
│       └── styles/           tokens.css (colors), global.css, app.css
├── api/                      Express + MongoDB backend
│   ├── config/               db.js (MongoDB connection)
│   ├── controllers/          userController.js, teamController.js
│   ├── middleware/           authMiddleware.js (JWT verification)
│   ├── models/               User.js, team.js
│   ├── routes/               userRoute.js, teamRoute.js
│   └── src/                  index.js (server entry point)
├── docs/BACKEND_CONTRACT.md  API contract reference
└── .github/workflows/        ci.yml (build check), pages.yml (deploy demo)
```

---

## Live Demo

[Find your next team](https://l3zaz-hackmate.netlify.app/)

---

## Run it

**No install:** double-click `HackMate.html`.

**For development** (needs Node 20.19+; check with `node -v`):

```bash
cd web
cp .env.example .env
npm install
npm run dev            # opens http://localhost:5173
npm run build:single   # rebuilds the double-click file
```

**With the real backend:**

1. Start the backend (`api/`) on port `5000`:
   ```bash
   cd api
   npm install
   # create api/.env with MONGO_URI, PORT=5000, JWT_SECRET, FRONTEND_URL=http://localhost:5173
   npm run dev
   ```
2. In `web/.env`, set:
   ```env
   VITE_USE_MOCK=false
   VITE_API_URL=/api
   VITE_PROXY_TARGET=http://localhost:5000
   ```
3. Restart `npm run dev` inside `web/`. In development, `/api/*` is proxied to `http://localhost:5000`, so no CORS setup is needed. (If the backend is offline, the frontend automatically falls back to local demo mode.)

> **Note for reviewers:** `api/.env` is excluded from Git for security. To test the real backend locally, create `api/.env` with your own `MONGO_URI` (local MongoDB or MongoDB Atlas), `PORT=5000`, any `JWT_SECRET`, and `FRONTEND_URL=http://localhost:5173`.

### Connecting the frontend and the MongoDB backend

1. The backend (`api/`) exposes `/api/users` (`register`, `login`, `role`, `me`), `/api/teams` (create, list, join request, accept/refuse), and `/api/health`.
2. In production, set `VITE_API_URL=https://<backend-host>/api` for the frontend, and `FRONTEND_URL` on the backend so CORS allows it.
3. Keep the MongoDB connection string (`MONGO_URI`) and `JWT_SECRET` in `api/.env` on the backend (never commit `.env` to the repository).

---

## Design

- **Day mode:** indigo base, amber accent, mint for success, red only for errors (split-complementary color scheme).
- **Night mode:** charcoal panels with a deep indigo-to-charcoal hero.
- All colors live in `web/src/styles/tokens.css`; the Figma frames use the same values.

## Roadmap

- Accept or decline join requests from the team owner
- Notifications when a request or invite is answered
- Profiles with editable skills and links (GitHub, portfolio)
- Smart matching: suggest teams based on skills and the roles they need
- Organizer dashboard to see solo participants before an event

## Team

- **sir-mitichedev** `shark_56_` : Backend development, Front-Backend integration.
- **SuperNova2D** `jalil_z7` : Frontend and design.
- **abdourhd** `.senzaku` : Frontend and design.
