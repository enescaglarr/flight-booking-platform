# Flight Ticket Booking Platform

A THY-style ("Turkish Airlines"-style) flight booking system: passengers search flights, pick
seats on an interactive cabin map, book tickets, and manage a wallet balance, while pilots,
cabin crew, and admins get role-specific dashboards. Express API backed by both MongoDB (primary
read/write) and MySQL (relational integrity), with Firebase-based auth and role resolution.

**Attribution**: built as a team project for a software engineering course (CS308). I don't have
a record of exact team member names or an individual contribution split.

## What it does

- **Passengers**: search flights by origin/destination/date, pick a specific seat (or get a
  random one in their class) on an interactive business/economy seat map, book with wallet
  balance, book a child under their own booking ("affiliated passenger"), and cancel bookings.
- **Pilots / cabin crew / admins**: role-specific dashboards resolved dynamically from which
  Mongo collection a Firebase UID belongs to.
- **Dual-database writes**: booking/cancellation routes write to both MongoDB (the primary,
  denormalized read/write path) and MySQL (the relational schema — 13 tables, foreign-key
  integrity) in the same request.

## Known issues — found and fixed while packaging this repo

See [`docs/known-issues.md`](docs/known-issues.md) for full details:

1. `cancelFlight.js` threw a real `ReferenceError` on one cancellation path (a bare `connection`
   variable that's never defined) — fixed to use `req.mysqlConnection` like every other call in
   the file.
2. `Backend/package.json`'s `start` script pointed at a nonexistent file — fixed to point at the
   real production entrypoint, `ApiManager/server.js`.
3. A stale, non-functional root-level `Backend/app.js` prototype (hardcoded test data, broken
   `require`s) is excluded from this repo rather than carried forward.

Also corrected: the real schema has 13 tables (not 10), and the API has 37 route handlers across
17 files (not "15+").

## Architecture

- **Backend** (`Backend/`): Express API. `ApiManager/server.js` is the real entrypoint — it
  attaches a MySQL connection to every request (`req.mysqlConnection`) and mounts every route
  (`passengers`, `cabinCrew`, `pilot`, `plane`, `flight`, `bookTicket`, `cancelFlight`, `login`,
  `signUp`, the view routes, etc). `DatabaseConnection/CreateTables.sql` is the MySQL schema;
  `Models/` are the Mongoose schemas. `ApiAuthentication/verifyToken.js` verifies Firebase ID
  tokens; `ApiAuthorization/authorization.js` provides the `adminAccess`/`crewAccess`/
  `passengerAccess` middleware.
- **Frontend** (`frontend/`): Create React App + Tailwind/daisyUI. `components/Plane.jsx` is the
  seat-map component (business/economy split, click-to-select, real-time seat availability).
  `pages/` covers login, booking flow, user dashboard, and admin views.
- **Testing**: `Backend/ApiManager/UnitTesting/` (Jest + Supertest, mocked Mongoose models) and
  `Backend/ApiManager/UnitTest_wClone/` (a live test server hitting real Mongo/MySQL with real
  Firebase JWTs). `frontend/src/tests/` has Selenium/chromedriver end-to-end scripts.

## How to run

```bash
cd Backend && npm install
cd ../frontend && npm install
```

Backend needs a `.env` file (not included) with `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`,
`DB_NAME` (MySQL) and `URI` (MongoDB connection string), plus a real Firebase
`serviceAccount.json` in `Backend/ApiManager/ApiAuthentication/` (never committed, see
`.gitignore`). Run `DatabaseConnection/CreateTables.sql` against your MySQL instance first.

```bash
cd Backend && npm start        # starts the Express API on :3000
cd frontend && npm start       # starts the React dev server
```

## Honesty notes

- No `.env` or `serviceAccount.json` exists in the source materials this repo was packaged
  from — both are required to actually run the backend, and neither is included here.
- `frontend/src/firebase/auth.jsx` had a real Firebase Web API key hardcoded in the original
  source. Replaced here with `process.env.REACT_APP_FIREBASE_API_KEY` — set that in a `.env`
  file to run the frontend's auth flow yourself.
- `frontend/src/assets/` includes real (non-sensitive) UI images from the original project.

## What I'd improve

- Fix the cancellation-path bug and broken start script upstream (done here, not yet in the
  original project).
- Add integration coverage for the three-way `cancelFlight.js` branches — the bug above shipped
  because that specific branch had no test exercising it.

## License

MIT — see `LICENSE`.
