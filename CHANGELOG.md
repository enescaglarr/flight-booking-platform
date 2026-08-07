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
