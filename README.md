# Flight Booking Platform

**Live demo:** https://enescaglar.com/#/demo/flight — on my [portfolio](https://enescaglar.com).

A full-stack airline operations platform: passengers search and book flights with
server-authoritative dynamic pricing and an interactive seat map, while admins create
flights, auto-assign pilots/cabin crew, and browse the full flight manifest (tabular,
extended, and plane-view). Originally built as a 10-person team project for Sabancı
University's CS308 Software Engineering course; see [Credits](#credits) below.

**Stack:** Node.js/Express backend with a dual-database design (MySQL via `mysql2` for
relational/structured data, MongoDB via Mongoose for flexible/nested documents),
Firebase Authentication for login, and a Create React App frontend (React Router,
Tailwind CSS + daisyUI, axios).

## Quick Start

For anyone who just wants the commands — see the [Detailed Setup Guide](#detailed-setup-guide)
below for explanations, verification steps, and troubleshooting.

```bash
# 1. Clone and install
git clone https://github.com/enescaglarr/Flight-Booking-Platform-Project.git
cd Flight-Booking-Platform-Project
cd Backend && npm install
cd ../frontend && npm install
cd ..

# 2. Create the MySQL schema (creates the database itself)
mysql -u root -p < Backend/DatabaseConnection/CreateTables.sql

# 3. Configure the backend environment
cp .env.example .env
# open .env and fill in your MySQL credentials + Mongo URI

# 4. Add your Firebase Admin SDK credentials (see Firebase Setup Guide below)
# save the downloaded key as:
#   Backend/ApiManager/ApiAuthentication/serviceAccount.json

# 5. Configure the frontend environment
cp frontend/.env.example frontend/.env
# open frontend/.env and fill in your Firebase Web API key

# 6. Run the backend (make sure MongoDB is running locally first)
cd Backend && npm start

# 7. In a second terminal, run the frontend
cd frontend && npm start
```

Open `http://localhost:3001`. On first backend start it auto-connects to both
databases and seeds demo airports, planes, flights, passengers, pilots, and cabin
crew — the app isn't empty on first run, and it's safe to restart any time (seeding
never overwrites existing data).

## Detailed Setup Guide

### 1. Install prerequisites

You need Node.js, MySQL Server, MongoDB, and Git.

| Tool | Check if installed | Install if missing |
|---|---|---|
| Node.js (v18+) | `node -v` | [nodejs.org/download](https://nodejs.org/en/download) |
| MySQL Server | `mysql --version` | macOS: `brew install mysql && brew services start mysql` · Windows/Linux: [dev.mysql.com/downloads](https://dev.mysql.com/downloads) |
| MongoDB | `mongod --version` | macOS: `brew tap mongodb/brew && brew install mongodb-community && brew services start mongodb-community` · Windows/Linux: [mongodb.com/try/download/community](https://www.mongodb.com/try/download/community) |
| Git | `git --version` | [git-scm.com/downloads](https://git-scm.com/downloads) |

On macOS, if MySQL or MongoDB were installed via Homebrew but aren't running, use
`brew services start mysql` / `brew services start mongodb-community`.

### 2. Clone the repo and install dependencies

```bash
git clone https://github.com/enescaglarr/Flight-Booking-Platform-Project.git
cd Flight-Booking-Platform-Project
cd Backend && npm install
cd ../frontend && npm install
```

This installs the Express/Mongoose/mysql2/Firebase-Admin backend dependencies and
the React/Tailwind/axios frontend dependencies separately (this is a two-`package.json`
project — there's no root-level install).

### 3. Create the MySQL schema

```bash
mysql -u root -p < Backend/DatabaseConnection/CreateTables.sql
```

You'll be prompted for your MySQL root password. This creates the
`CS308_MAIN_SQL_DATABASE` database and all 13 tables (Personels, Pilots, CabinCrew,
Locations, Planes, Flights, Menus, Passengers, Seats, FlightCrew, Admins, and more) —
no manual `CREATE DATABASE` step needed. It does not seed any data; that happens
automatically the first time the backend starts (step 6).

Verify it worked:

```bash
mysql -u root -p -e "SHOW TABLES FROM CS308_MAIN_SQL_DATABASE;"
```

### 4. Configure the backend environment

```bash
cp .env.example .env
```

Open the new root `.env` and fill in:

| Variable | What it is | Required? |
|---|---|---|
| `DB_HOST` | Usually `localhost` | Yes |
| `DB_PORT` | Usually `3306` | Yes |
| `DB_USER` | Your MySQL username, usually `root` | Yes |
| `DB_PASSWORD` | Your MySQL password | Yes |
| `DB_NAME` | Must match the schema above: `CS308_MAIN_SQL_DATABASE` | Yes |
| `URI` | Your MongoDB connection string, e.g. `mongodb://localhost:27017/CS308_MAIN_MONGO_DATABASE` | Yes |

`.env` is gitignored — your real credentials never get committed. `.env.example`
(with placeholder values) is the template that ships in the repo.

### 5. Set up Firebase (Authentication)

This app uses Firebase for login/signup, both on the backend (Admin SDK, to verify
tokens) and the frontend (Web API, to authenticate users). See the
[Firebase Setup Guide](#firebase-setup-guide) below for the full walkthrough.

### 6. Run the backend

Make sure MongoDB is running locally, then:

```bash
cd Backend
npm start
```

You should see `Connected to database`, `Connected to MongoDB Database`, and
`Server Started` in the terminal. On this first connection, the backend
automatically seeds demo airports, planes, flights (spread over the next 10 days),
8 demo passengers, 4 pilots, and 6 cabin crew into both databases — this is
idempotent, so it's safe to restart the server repeatedly without duplicating or
overwriting data.

### 7. Run the frontend

In a second terminal:

```bash
cd frontend
npm start
```

`frontend/.env`'s `PORT=3001` keeps it off port 3000, which the backend already
occupies. Open `http://localhost:3001`.

### 8. Create your account (and, optionally, admin access)

The demo passengers/pilots/crew seeded in step 6 exist so Admin views and flight
manifests aren't empty, but they aren't real logins (they have no linked Firebase
account). To actually use the app:

1. Go to `http://localhost:3001/login` and sign up with a real email/password —
   this creates both a Firebase Auth account and a matching Passenger record with a
   starting budget of 1000.
2. To make that account an admin instead of a regular passenger, find its Firebase
   UID (Firebase Console → Authentication → Users), then run:
   ```bash
   node Backend/DataGeneration/AdminData.js <your-firebase-uid>
   ```
   Log out and back in — you'll land on the Admin dashboard instead of the
   passenger one.

### Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `Error connecting to database` | MySQL isn't running, or `.env` credentials are wrong | Confirm `mysql -u root -p` works with those credentials; check `brew services list` |
| `Error connecting to MongoDB` | MongoDB isn't running, or `URI` is wrong | Confirm `mongod` is running; check `brew services list` |
| Backend crashes with a Firebase credential error | `serviceAccount.json` is missing or malformed | Re-download it from Firebase Console → Project Settings → Service Accounts (see Firebase guide) |
| Login/signup does nothing, console shows a Firebase API key error | `REACT_APP_FIREBASE_API_KEY` in `frontend/.env` is missing, wrong, or you forgot to restart `npm start` after editing it | Re-copy the Web API key from Firebase Console (Project Settings → General → Your apps); CRA only reads `.env` at startup |
| Frontend can't reach the backend (network errors on every page) | Backend isn't running, or isn't on port 3000 | The frontend's API calls are hardcoded to `http://localhost:3000` — make sure the backend is running there |
| `Address already in use` on port 3000 | A previous backend process is still running | `lsof -i :3000` to find the PID, then `kill <pid>` |

## Firebase Setup Guide

This app needs a Firebase project for authentication — both the backend (verifying
who's making each API request) and the frontend (the actual login/signup forms).

### Step 1 — Create a Firebase project

1. Go to [console.firebase.google.com](https://console.firebase.google.com) and sign
   in with a Google account.
2. Click **Add project**, give it a name, and finish the wizard (Google Analytics
   isn't used, so you can disable it).

### Step 2 — Enable Email/Password authentication

1. In the left sidebar: **Build → Authentication → Get started**.
2. Open the **Sign-in method** tab and enable **Email/Password** — this is the only
   sign-in method the login/signup pages use.

### Step 3 — Generate the backend's Admin SDK key

1. **Project settings** (gear icon) → **Service accounts**.
2. Click **Generate new private key**. This downloads a JSON file.
3. Rename/move it to `Backend/ApiManager/ApiAuthentication/serviceAccount.json`.

This file is how the backend verifies login tokens server-side. It's gitignored —
never commit it. It is a real secret (unlike the web API key below), so don't share
it or paste it anywhere public.

### Step 4 — Get the frontend's web API key

1. Still in **Project settings**, scroll to **Your apps** and click the `</>` (Web)
   icon to register a new web app (any nickname works).
2. Firebase shows a `firebaseConfig` object; copy the `apiKey` value into
   `frontend/.env`'s `REACT_APP_FIREBASE_API_KEY`.

This key isn't secret the way the service account file is — Firebase's own docs
note the web `apiKey` is safe to expose client-side, since real protection comes
from your project's auth settings, not from hiding this value. This project still
keeps it out of source control via `.env`, mainly so a fresh clone doesn't
accidentally authenticate against someone else's Firebase project.

### Step 5 — Test it

Restart both servers if they were already running, then go to
`http://localhost:3001/login`, switch to the sign-up tab, and create an account.
If it redirects to the passenger dashboard, everything's wired up correctly.

## Project Structure

```
Backend/
  ApiManager/
    ApiAuthentication/   Firebase Admin init + token verification middleware
    ApiAuthorization/    role-based access checks (admin / crew / passenger)
    ApiTests/            .rest files for manual endpoint testing
    UnitTest_wClone/      UnitTesting/  Jest test suites
    routes/              Express routers, grouped by resource
    server.js            app entry point (port 3000)
  DatabaseConnection/     MySQL + MongoDB connection setup, CreateTables.sql
  DataGeneration/         seedData.js (auto-seed) + legacy one-off data scripts
  Models/                 Mongoose schemas
frontend/
  src/
    api/                  axios calls to the backend
    components/           reusable UI (seat map, tables, modals, search)
    pages/                routed pages (Login, BookFlight, Admin, ...)
    firebase/             Firebase Web SDK auth helpers
    utils/pricing.js       client-side mirror of the server's pricing formula
CHANGELOG.md              dated log of changes made on top of the CS308 baseline
```

## Features

- **Passenger booking** — search flights by route/date, pick economy or business,
  choose a seat on an interactive cabin map (or auto-assign), add checked baggage,
  and see a live price breakdown before paying — pricing is computed server-side
  (distance, cabin class, seat type, baggage) so it can't be tampered with
  client-side.
- **Flight manifest views** — tabular, extended (passengers/crew/pilots), and a
  visual plane/seat-map view, exportable as JSON.
- **Admin flight creation** — pick source/destination/date/aircraft level, and the
  backend finds an available plane plus enough qualified pilots and cabin crew for
  that route and time window (or tells you why it can't).
- **Role-based access** — admin / cabin crew / pilot / passenger permissions
  enforced on the backend, not just hidden in the UI.

## Credits

Originally built as a team project for Sabancı University's CS308 Software
Engineering course. This repository continues from that team baseline (see
`CHANGELOG.md`); commits from the baseline onward are Enes Çağlar's individual
work, extending a project originally scoped as frontend/testing within the team.

**Original team:**

- [@damlaydin](https://github.com/damlaydin)
- [@ecetsn](https://github.com/ecetsn)
- [@EfeBallar](https://github.com/EfeBallar)
- [@EmreTuygan](https://github.com/EmreTuygan)
- [@enescaglarr](https://github.com/enescaglarr)
- [@goktug-aygun](https://github.com/goktug-aygun)
- [@kayraozerk](https://github.com/kayraozerk)
- [@mertrodop](https://github.com/mertrodop)
- [@timurturut](https://github.com/timurturut)
- [@yucezek](https://github.com/yucezek)
