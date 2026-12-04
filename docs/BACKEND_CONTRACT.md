# Backend contract (frontend ⇄ backend)

This is the only thing the frontend and backend teams must agree on.
Base URL: `http://localhost:8000/api` in dev. All bodies are JSON.

## Endpoints

| Method | Path                    | Auth   | Body                        | Success                                         |
| ------ | ----------------------- | ------ | --------------------------- | ----------------------------------------------- |
| POST   | `/auth/login`           | no     | `{ email, password }`       | `200 { token, user }`                           |
| POST   | `/auth/signup`          | no     | `{ name, email, password }` | `201 { token, user }`                           |
| GET    | `/auth/me`              | Bearer | —                           | `200 { id, name, email }`                       |
| POST   | `/auth/forgot-password` | no     | `{ email }`                 | `200 {}` (always, even if the email is unknown) |
| POST   | `/auth/reset-password`  | no     | `{ token, password }`       | `200 {}`                                        |
| GET    | `/auth/github`          | no     | — (optional) starts OAuth   | redirect                                        |
| GET    | `/auth/google`          | no     | — (optional) starts OAuth   | redirect                                        |

`user` = `{ "id": "string", "name": "string", "email": "string" }`

The frontend sends `Authorization: Bearer <token>` on every request after login.

### Main page endpoints (all need `Authorization: Bearer <token>`)

| Method | Path                 | Body / result                                                                                                                                                                                 |
| ------ | -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/events`            | `[{ id, name, type, date, place, duration, blurb }]`, `type` is `hackathon`, `miniathon` or `buildathon`                                                                                      |
| GET    | `/teams`             | `[{ id, name, eventId, blurb, roles: string[], members: string[], size, mine, requested }]`, `roles` = roles still needed, `mine` = created by the caller, `requested` = caller asked to join |
| GET    | `/people`            | `[{ id, name, role, skills: string[], interests: EventType[], bio, invited }]`, `invited` = caller invited this person                                                                        |
| POST   | `/teams`             | `{ name, eventId, blurb, roles, size }` -> `201` team. Duplicate name -> `409 VALIDATION_ERROR`                                                                                               |
| PUT    | `/teams/:id/request` | ask to join -> `204`                                                                                                                                                                          |
| DELETE | `/teams/:id/request` | cancel the request -> `204`                                                                                                                                                                   |
| PUT    | `/people/:id/invite` | invite a person -> `204`                                                                                                                                                                      |
| DELETE | `/people/:id/invite` | cancel the invite -> `204`                                                                                                                                                                    |

The exact TypeScript shapes are in `web/src/types.ts` (`EventItem`, `Team`, `Person`, `NewTeam`).

## Errors

Every error response must be `{ "code": "...", "message": "human readable" }`.
The frontend turns each `code` into the right screen state:

| Endpoint                | HTTP | `code`                                 | What the user sees                                 |
| ----------------------- | ---- | -------------------------------------- | -------------------------------------------------- |
| login                   | 404  | `ACCOUNT_NOT_FOUND`                    | "No account found with this email." + Sign up link |
| login                   | 401  | `INVALID_PASSWORD`                     | "Incorrect password. Try again or reset it."       |
| login                   | 429  | `TOO_MANY_ATTEMPTS`                    | Red banner "Too many attempts"                     |
| signup                  | 409  | `EMAIL_TAKEN`                          | "This email is already registered." + Log in link  |
| signup                  | 422  | `WEAK_PASSWORD`                        | "Use 8+ characters with a number."                 |
| any                     | 422  | `VALIDATION_ERROR`                     | Banner "Check your details"                        |
| forgot                  | 429  | `TOO_MANY_ATTEMPTS`                    | Red banner "Too many requests"                     |
| reset                   | 410  | `INVALID_TOKEN`                        | "Link expired" screen + request a new link         |
| reset                   | 422  | `WEAK_PASSWORD`                        | "Use 8+ characters with a number."                 |
| /me                     | 401  | `UNAUTHORIZED`                         | Token cleared, user sent to /login                 |
| any                     | 5xx  | anything                               | Banner "Something went wrong" + Retry              |
| (no answer from server) | —    | `NETWORK_ERROR` (made by the frontend) | Amber banner "Network error" + Retry               |

If `code` is missing, the frontend falls back to the HTTP status (401, 404, 409, 422, 429 as above).

## Forgot password flow

1. User submits their email -> `POST /auth/forgot-password`. Always answer `200 {}`, so attackers can't learn which emails exist.
2. If the account exists, email a link: `<FRONTEND_URL>/reset-password?token=<token>`. The token is random, single use and expires in 30 minutes.
3. The reset page sends `POST /auth/reset-password { token, password }`. Used or expired token -> `410 INVALID_TOKEN`.

## Rules for the backend

- Password: min 8 characters and at least one number (same rule as the frontend; the server must enforce it too).
- Emails: store lowercase, unique.
- Hash passwords (bcrypt/argon2). Never return the password.
- Enable CORS for the frontend origin (see below) or use the dev proxy.
- Rate-limit login (e.g. 5 failed attempts → `429 TOO_MANY_ATTEMPTS`).

## Example (Express, 15 lines)

```js
app.use(cors({ origin: process.env.FRONTEND_URL })); // e.g. https://hackmate.vercel.app
app.post("/api/auth/login", async (req, res) => {
  const user = await db.users.findByEmail(req.body.email.toLowerCase());
  if (!user)
    return res
      .status(404)
      .json({ code: "ACCOUNT_NOT_FOUND", message: "No account found" });
  if (!(await bcrypt.compare(req.body.password, user.passwordHash)))
    return res
      .status(401)
      .json({ code: "INVALID_PASSWORD", message: "Incorrect password" });
  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email },
  });
});
```
