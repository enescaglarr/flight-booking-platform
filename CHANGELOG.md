# Changelog

All notable changes to this project (post-CS308-baseline) are documented here.
This log starts from the initial baseline commit; it is also the record of
Enes Caglar's contributions on top of the original 10-person CS308 team project.

## 2026-08-07 - Baseline commit

- Initial commit (`8911d4e`): baseline import of the CS308 Software Engineering
  team project (Flight Booking Platform), plus local-run fixes to get it
  working on this machine.
- Stack: Node.js/Express backend (MySQL via `mysql2` + MongoDB via `mongoose`,
  Firebase Admin for auth verification) and a Create React App frontend
  (Tailwind/DaisyUI, Firebase client auth, axios).
- Original team roles: Enes Caglar - frontend and testing. This changelog
  tracks only work done from this baseline onward.

## 2026-08-07 - Login page background image

- Added a full-bleed background photo (`frontend/src/assets/login-background.jpg`)
  to the Login/Signup page; card background switched to translucent white
  (`bg-white/90`) so it stays legible over the image.

## 2026-08-07 - Fix broken backend start script

- `Backend/package.json` `start` script pointed at a nonexistent
  `ApiManager/testServer.js` (a leftover test-only file lived under
  `UnitTest_wClone/`). Fixed to run the real entry point,
  `ApiManager/server.js`. `npm start` now correctly connects to MySQL +
  MongoDB and serves on `:3000`.

## 2026-08-07 - Swap login background image

- Replaced `frontend/src/assets/login-background.jpg` with a different
  photo (wing-over-clouds, deeper blue tone) after comparing options.

## 2026-08-07 - Login page visual polish

- Removed the solid blue navbar background on the login page: `Header`
  now takes an optional `transparent` prop (default off, so other pages
  are unaffected) and the background photo now extends behind it, with
  "SuFlight" as white text over the image.
- Repositioned the login card slightly above vertical center.
- Restyled the Login/Sign Up buttons: solid primary for Login, outlined
  primary-on-white for the Sign Up toggle, for better contrast against
  the photo background.
- Restyled the login card itself: dropped the mismatched beige
  (`border-dune`) border and flat `shadow-lg`, switched to a frosted-glass
  look (`backdrop-blur-md`, translucent white, soft white edge, larger
  rounded corners, deeper shadow) to sit better on the photo background.

## 2026-08-07 - Fix signup form overflow + compact layout

- Fixed a bug where the page was pinned to `h-screen` (exactly one
  viewport tall): the longer Signup form overflowed past it, and since
  the background image didn't extend past that fixed height, scrolling
  revealed blank white space below the card. Switched to `min-h-screen`
  with `bg-fixed bg-no-repeat` so the photo always fills the page.
- Compacted the Signup form (Name/Age and Gender/Nationality now pair
  up in a 2-column grid, tighter spacing/padding) so it fits in one
  viewport without scrolling on typical screens.
- Nudged the card position up slightly for both Login and Signup.

## 2026-08-07 - Dashboard background + polish, logout, bug fixes

- Added a background photo (`frontend/src/assets/dashboard-background.jpg`)
  to `UserDashboard.jsx` (shared by passenger/crew/pilot roles) and
  `Admin.jsx`, wrapped in the same frosted-glass panel style as the
  login page.
- Restyled dashboard buttons/dropdowns/balance display for visual
  consistency (primary/outline button pairs, badge-style balance),
  added an empty-state message + "Book a Flight" CTA when there are no
  upcoming flights, cleaned up a stray `m-8 ...` typo in `Admin.jsx`.
- Fixed a real bug: `AddBalanceModal` and `ToastContainer` use
  `position: fixed`, but `backdrop-filter` on an ancestor (our new
  frosted panel) creates a new CSS containing block, so both were
  rendering confined to the panel instead of centered on the real
  viewport. Fixed by portalling the modal to `document.body` and
  moving `ToastContainer` outside the blurred container (also moved
  its position to `top-center` so success/error toasts stop covering
  the header buttons).
- Restyled `AddBalanceModal`: icon badge, amount input with a "TL"
  suffix, quick preset amount chips (100/250/500/1000), single primary
  CTA instead of a plain Add/Close button pair.
- Added a Logout button (clears `authToken`/`userRole`/`userName`,
  navigates to `/login`) to both dashboards, styled distinctly
  (`btn-error` outline) from the primary actions.
- Fixed the `<details>`-based dropdowns (flight type filter on the
  user dashboard, entity selector on the admin page) not closing after
  a selection was made — now closed via a ref on selection.

## 2026-08-07 - Book Flight page background

- Added a background photo (`frontend/src/assets/book-flight-background.jpg`,
  an airplane-window shot) to `BookFlight.jsx`, wrapped in the same
  frosted-glass panel used on the other pages. Added a soft
  `bg-sky-900/25` tint over the photo so its dark window bezel reads as
  navy rather than clashing black against the bright sky photos used
  elsewhere. Restyled the "Go to Dashboard" button and moved
  `ToastContainer` to `top-center` for consistency with the other pages.

## 2026-08-07 - Auto-seeded demo flight data

- The From/To dropdowns and flight search on the Book Flight page had
  no data to show because nothing populates the database by default —
  the existing `Backend/DataGeneration/*.js` scripts are one-off, manual,
  faker-random, and not idempotent (re-running them duplicates rows).
- Added `Backend/DataGeneration/seedData.js`: a small hardcoded dataset
  (4 airports, 3 planes, an Istanbul hub-and-spoke network of 6 routes)
  and an idempotent seed routine that runs automatically every time the
  backend starts (hooked into `mongo-connection.js`, writes to both
  MongoDB and MySQL to satisfy the SQL foreign keys booking relies on).
  Flight dates are a rolling 10-day-ahead window recomputed on every
  start; existing bookings/crew/pilot assignments on a seeded flight are
  never overwritten (`$setOnInsert` in Mongo, and the SQL side has no
  live-mutated columns to protect).
- Restyled `FTable`'s Book column: centered instead of right-aligned,
  proper primary button instead of a plain text link.
- Flight duration now renders as "3h 54m" instead of a raw decimal
  ("3.9 hours").

## 2026-08-07 - Dynamic ticket pricing + Flight Details redesign

- Replaced the flat "Economy 1000 TL / Business 2000 TL" pricing with a
  real formula: base fare scales with the flight's distance, business
  class is a multiplier on that, plus add-ons for extra checked baggage
  and seat selection (window/aisle/middle, with an extra fee for the
  two exit rows).
- Security fix: `bookTicket.js` used to trust whatever `totalPrice` the
  client sent in the request body — a client could submit any price.
  It's now always computed server-side from the flight's stored
  distance, class, seat, and baggage count; the client no longer sends
  a price at all. Also fixed a gap where the balance check only ran
  when a specific seat was picked, not on the random-seat path.
- Added `frontend/src/utils/pricing.js`: the same formula mirrored on
  the frontend for a live "before you submit" price estimate (backend
  stays authoritative and returns the real charged total on success).
- Redesigned `SelectFlightDetails`: cabin class is now two side-by-side
  price cards (Economy vs Business) instead of a `<select>`, and seat
  selection is an explicit "Random seat (free)" vs "Pick my seat (from
  50 TL)" choice instead of an easy-to-miss checkbox. Added a Price
  Summary breakdown (fare / seat fee / baggage fee / total) above the
  Submit button.
- Bug fix in `Plane.jsx`: MySQL returns `passengerCapacity / 6` as a
  decimal string (e.g. `"40.0000"`), and `new Array("40.0000")`
  produces a 1-element array in JS (not a 40-length one), while
  `Array.from({length: "40.0000"})` correctly coerces it — the mismatch
  crashed the seat map on every flight that actually had seed data to
  render. This was invisible before because there was never real
  plane/flight data to exercise the path; fixed with a `parseInt` on
  the row count.
- Added a background photo to the Flight Details page
  (`frontend/src/assets/flight-details-background.jpg`), matching the
  frosted-glass panel treatment used everywhere else.

## 2026-08-07 - Flight Details polish: baggage cap, layout, balance

- Capped extra baggage at 3 bags per passenger (matches real airlines'
  online-booking caps, e.g. American Airlines) and replaced the raw
  number input with a +/- stepper, enforced both client-side and
  server-side (`MAX_EXTRA_BAGGAGE` in `bookTicket.js` and
  `frontend/src/utils/pricing.js`).
- Moved the seat map to sit beside the details card (in its own
  matching card) instead of stacked below it.
- Added a visible balance badge to the Flight Details header (it was
  already being fetched for the pre-submit balance check, just never
  shown).
- Restyled `SelectFlightDetails` and the price summary to match the
  app's white rounded-2xl card language (checkmark badges on selected
  choice cards, consistent section labels, Submit built into the price
  card) instead of the old plain bordered box.

## 2026-08-08 - Fix booking crash (real end-to-end test caught this)

- `bookTicket.js` crashed the entire backend process on the most common
  booking case (no affiliated child passenger): `isChildSittingWithParent`
  is `NOT NULL` in MySQL, but the code passed `affPassExists` straight
  through, which is `null` in that case — a `ER_BAD_NULL_ERROR`. Fixed
  by coercing it to a real boolean (`Boolean(affPassExists)`) before
  writing to both Mongo and MySQL.
- That error then crashed the whole Node process (`ERR_HTTP_HEADERS_SENT`,
  taking the backend down until a manual restart): the MySQL error
  handlers called `res.status(500).json(...)` *and* passed that as the
  promise rejection value, so the outer `catch` tried to send a second
  response for the same request. Fixed by rejecting with the actual
  `err` and letting the single outer `catch` respond.

## 2026-08-09 - Fix hardcoded seat price + layout complaints

- `Plane.jsx`'s seat-hover tooltip showed a hardcoded "Price: 100TL"
  for every seat, left over from before the dynamic pricing work — so
  every seat looked like it cost the same regardless of window/aisle/
  middle/exit-row. Now computed live via `seatFeeFor()` from
  `utils/pricing.js`, matching what's actually charged.
- Capped the seat map card's height (`max-h-[520px] overflow-y-auto`)
  so a 30-40 row plane no longer stretches the whole page — it scrolls
  inside its own card instead, staying proportional to the details
  card next to it.
- Tightened the outer panel from `container` (very wide on large
  screens) to `max-w-6xl`, removing the large empty gap that showed up
  before a seat-selection mode was chosen and only one card was on screen.

## 2026-08-09 - Modal seat picker, horizontal cabin, and realistic seed data

- Replaced the inline seat map with a full-screen modal (blurred
  backdrop, portalled to `document.body` to avoid the same
  containing-block issue fixed earlier for other modals): "Pick my
  seat" now opens it, with a close button and a "Submit Selection"
  button that's disabled until a seat is actually chosen.
- Added a horizontal cabin layout (`Plane.jsx`, `orientation="horizontal"`,
  opt-in so `AllViews.jsx`'s existing vertical usage is unaffected) so
  the whole plane fits on one screen instead of a tall scrolling column.
  Includes the nose/tail artwork (rotated to match) and a live "Seat
  12A · extra fee: 150 TL" readout in the modal as soon as a seat is
  picked, instead of only seeing the price after closing the modal.
- Fixed a real selection bug: clicking a business-cabin seat while
  Economy was selected (or vice versa) still selected it — the click
  handler didn't check class eligibility, only the styling did.
- Selected seats show a plain SVG person silhouette (no emoji, and
  only on the seat you picked — taken seats stay a plain red square).
- Seeded a handful of realistic "taken" seats (fake demo passengers +
  matching Mongo/MySQL rows) onto otherwise-empty flights so the seat
  map isn't completely blank. Skips any flight that already has a real
  booking so it can never double-book or corrupt real test data.
- Found and cleaned up leftover corruption from the pre-fix crash bug:
  failed booking attempts had left phantom seat entries in MongoDB
  (the Mongo write happens before the MySQL write in `bookTicket.js`,
  so a MySQL failure left an orphaned Mongo-only "booking") on the
  flight used for testing.
- Price Summary now sits beside the cabin-class card (not centered
  below), vertically centered against it; fixed the summary card
  spilling outside the frosted panel at some widths.
- Booking no longer waits on an artificial delay before navigating —
  the Submit button shows "Processing your reservation..." during the
  actual API call, then navigates to the dashboard immediately, where
  the success toast now shows instead.

## 2026-08-12 - AllViews redesign, cancel-flight bug fix, drop child/parent booking

- Redesigned `AllViews.jsx` ("See Details" from a flight card) to match
  the rest of the app: background photo + frosted panel, consistent
  button styling (active/inactive toggle for the view tabs, red "Back
  to Dashboard", green "Export").
- Backend now seeds demo pilots and cabin crew, assigned to every
  flight, so Tabular/Extended View actually has crew/pilot rows —
  previously both tables were empty since nothing populated them.
  Extended View now defaults to "All" (passengers + crew + pilots
  stacked) instead of silently defaulting to passengers-only.
- Switched "Plane View" to the horizontal cabin orientation so it fits
  without vertical scrolling, fixed the nose/tail artwork spilling
  outside the card (the outer `items-center` was centering content
  wider than its container, overflowing symmetrically on both sides),
  softened the harsh solid-black "Empty" seat color to a light
  neutral, and restored the passenger-name-on-hover tooltip that the
  horizontal rewrite had dropped.
- Fixed a real bug in `cancelFlight.js`: an undefined `connection`
  variable reference, and — the likely cause of "cancelling a flight
  made other previous flights disappear until reload" — the response
  was sent back to the client before the MongoDB writes (removing the
  flight from the passenger's list) had actually finished, so the
  immediate re-fetch could read stale data. Rewrote it with proper
  `await`s and a single response, and fixed a `$pull` that could never
  have matched (querying an array-of-arrays field with `$in` doesn't
  match on the inner arrays) by filtering and writing back instead.
- Removed the "traveling with a child under 2" step from the booking
  flow and the Parent1/Parent2 columns from the Extended View
  passenger table, per request — simplified `bookTicket.js` to drop
  the affiliated-passenger/child-seat branch it fed, since nothing
  sends that data anymore.

## 2026-08-12 - Admin page: fix Create Flight modal, Load More, drop Parent Name column

- Removed the "Parent Name" column from the Admin passenger table
  (`Admin.jsx`), matching the earlier removal from Extended View.
- Fixed "Load More": it always compared the visible row count against
  `flights.length` regardless of which tab (Passenger/Cabin Crew/Flight
  Crew) was selected, so it could show (and do nothing on click) even
  when every row for the active tab was already displayed. Now tracks
  the actual filtered row count for the current tab.
- Found and fixed the real cause of "Create Flight" appearing to
  freeze: `CreateModals.jsx`'s two-step form fetched `/flight/first`
  and `/flight/second` but never checked `response.ok` — when the
  backend legitimately rejects the request (e.g. "no available pilot
  for these conditions"), it responds with a non-2xx status and an
  `error` message, which the form silently swallowed via
  `console.error`, leaving the user stuck on step 1 with no feedback.
  Now surfaces the backend's error message in the form.
- Also rebuilt the modal itself: it was a native `<dialog open>`
  rendered via JSX, which never actually calls the browser's
  `.showModal()` — so it had no backdrop, wasn't centered, and
  rendered inline in the page's normal flow (visible mid-table).
  Replaced with the same `createPortal`-to-`document.body` overlay
  pattern used elsewhere in the app (seat picker, add-balance modal),
  and added a loading state on the Next/Submit buttons.

## 2026-08-12 - Remove stale prototype file, stop hardcoding test credentials

- Removed `Backend/app.js`, a leftover early-prototype file (hardcoded
  test data, `require`s of files that no longer exist) never wired
  into the real server.
- `frontend/src/tests/adminDashboardTests.py` and
  `userDashboardTests.py` (Selenium E2E tests) had real-looking login
  credentials hardcoded in plaintext. Moved both to required
  environment variables (`TEST_ADMIN_EMAIL`/`TEST_ADMIN_PASSWORD`,
  `TEST_PASSENGER_EMAIL`/`TEST_PASSENGER_PASSWORD`) instead.

## 2026-08-12 - Fix dotenv path resolution (broke a fresh clone's admin setup)

- Found by actually testing the README's setup steps on a fresh
  clone: `dotenv.config({ path: '../.env' })` in `mongo-connection.js`
  and `sql-connection.js` resolves relative to `process.cwd()`, not
  the file's own location — it only worked by accident when starting
  the server from inside `Backend/`. Running `node
  Backend/DataGeneration/AdminData.js <uid>` from the repo root (as
  the README instructs, to promote a user to admin) has a different
  cwd, so `DB_HOST`/`DB_NAME`/etc. all came back `undefined` and the
  script failed. Fixed both to resolve from `__dirname` instead, so
  it works regardless of which directory the command is run from.
  `server.js` had the same fragile pattern (plus a typo, `'../env'`
  missing the dot) — only silently working because
  `mongo-connection.js` happened to populate `process.env` first;
  fixed the same way for consistency and to remove the latent bug.
