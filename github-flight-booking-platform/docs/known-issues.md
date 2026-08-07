# Known issues found while packaging this repo

## 1. `cancelFlight.js` crashes on one cancellation path (fixed here)

The route handler covers three cases depending on how a passenger's seat relates to a
parent/child pairing. In the third case — a child passenger who was sitting *with* their
parent cancels their own seat — the code calls:

```js
const updateParentSQL = updateSeatInfo(flightId, passengerId, connection, (error, results) => {...});
```

`connection` is never defined anywhere in this file. Every other database call in the same
file correctly uses `req.mysqlConnection` (the connection Express attaches to every request in
`server.js`). This specific call is the only one that doesn't, so it throws
`ReferenceError: connection is not defined` the moment this branch runs, and the request never
gets a response.

**Fix applied in this repo**: changed `connection` to `req.mysqlConnection` in that call, with a
`# FIX:` comment explaining why.

## 2. `npm start` doesn't work as shipped (fixed here)

`Backend/package.json`'s `start` script is:

```json
"start": "nodemon ApiManager/testServer.js"
```

No file exists at `ApiManager/testServer.js`. The real `testServer.js` lives at
`ApiManager/UnitTest_wClone/testServer.js`, and it's a test harness for hitting a live
Mongo/MySQL/Firebase setup during automated tests — not meant to be the production entrypoint
either way. The actual production server, which mounts every real route
(`passengers`, `cabinCrew`, `pilot`, `plane`, `flight`, the view routes, `login`, `signUp`,
`addToBalance`, `getUserBalance`, `getUserFlights`, `location`, `getFlightsFromToOn`,
`bookTicket`, `cancelFlight`) and sets up the real MySQL/Mongo connections, is
`ApiManager/server.js`.

**Fix applied in this repo**: changed the `start` script to `nodemon ApiManager/server.js`.

## 3. Stale root-level `Backend/app.js` (excluded from this repo)

The original project folder has a `Backend/app.js` at the repo root, separate from
`Backend/ApiManager/server.js`. It's leftover early-prototype code: it hardcodes test data
(`var mode = "goktug"`, a fake pilot named after what looks like a team member), and
`require`s `./Pilot` and `./InfoPassenger`, neither of which exist anywhere in the current
`Models/` structure — this file can't even run. It isn't imported or referenced by
`server.js` or anything else. Excluded from this repo rather than silently carried forward.

## 4. A real Firebase Web API key was hardcoded in the frontend (fixed here)

`frontend/src/firebase/auth.jsx` had `const API_KEY = "AIzaSy...";` — a real, live Firebase Web
API key used to call Google's Identity Toolkit REST API directly for email/password auth.
Firebase web API keys aren't secret in the way a server-side key is (Google's own docs say so —
they identify a project, not authorize access; real security comes from Firebase Security Rules
and App Check), but hardcoding any real key in a public repo is still worth fixing, and no real
key should ship in this packaged repo regardless.

**Fix applied in this repo**: replaced the hardcoded value with
`process.env.REACT_APP_FIREBASE_API_KEY`.

## Other findings (not bugs, just corrections to prior descriptions)

- The real schema has **13** tables (Personels, Pilots, CabinCrew, KnownLanguages, Locations,
  Planes, Flights, Menus, ChefsMenus, Passengers, Seats, FlightCrew, Admins), not the 10 an
  earlier description named.
- The API has **37** route handlers across 17 route files, counted directly from
  `router.get/post/put/delete(...)` calls — more than the vague "15+" an earlier description
  used.
