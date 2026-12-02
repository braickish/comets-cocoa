# Comet's Cocoa

A family order-up game set in Santa's Workshop: you're Comet the reindeer, running the snack counter.
Elves order hot cocoa (mug size, flavor, fill to the line, toppings); reindeer order candy pasta
(noodles boiled just right, sauce, candy toppings). Serve them fast and right or the workshop's
**prep schedule** falls behind. Started 2026-11-16. It's in the order-up / time-management genre, but an
original game: don't copy any existing game's look, characters, stations or names.
Kid-friendly; must work on phones and computers. Look (2026-11-16 restyle, the user asked for an animated-
holiday-movie storybook feel, less cheesy; 2026-11-28, brighter, more saturated and a bit edgier): jewel
teal, crimson, chartreuse, gold and cream with near-black ink outlines and hard offset shadows; crooked,
hand-cut shapes; Londrina Solid (uppercase) for display type, Fredoka for text. Characters (2026-11-28, after many
tries) are felt toys: reindeer as stitched felt pieces with big white felt eyes (iris low and a little in, two shines:
big upper left, small lower right), elves as little kawaii felt dolls (solid dark eyes with lashes, felt bangs, rosy
cheeks, a cuffed cap with a floppy tip and pom-pom, no white hats, round body). Elves' moods stay mild (worst: a small
pout). Felt elsewhere too (same day): the title (white felt letters on a red felt banner, art.js `logo()`), the phone
tabs (felt banners, CSS `--felt`), the front room (felt wall, sky, moon, hills, houses, garland, bulbs), the kitchen
walls, and the toppings (icons, jars, on the mug and bowl). Hard and shiny things stay smooth: glass, the brass cocoa
machine, the pot, coins, the meter. Felt is drawn with no filters (2026-11-28: noise filters made it slow on phones): felt.js draws a piece as a
soft offset shadow, the piece, and the grain pattern laid over it (index.html `#grain`, the tile `felt.png`, made by
`tools/grain.mjs`); `feltGroup()` for a group, and `expandFelt()` turns shapes marked `filter="url(#felt)"` /
`url(#felt-flat)` into that (characters.js). Big surfaces just get a `#grain` rect over them. Check the frame rate with
`MOBILE=1 tools/fps.sh <name>` (60 fps: mean 16.6 ms). Inspired by film/toy styles only: no characters, places or designs from any film.
`tools/recolor.mjs` was the one-off script that pushed every colour more saturated.

## Run

```sh
python3 -m http.server 8770 --bind 127.0.0.1   # then open http://127.0.0.1:8770/
npm test                                        # logic tests (node --test)
node tools/drive.mjs tools/out/<name> "<query>" <ms,...> ['<input json>']   # headless Chrome screenshots
MOBILE=1 node tools/drive.mjs ...               # same, as a phone (390x844, touch)
```

`tools/drive.mjs` is Ry's Rad Waves' driver without WebGPU (port from `PORT`, default 8770). Input json
entries: `[ms, 'eval', '<js>']` is the handy one (click buttons, set `window.__S` state, call
`window.__serve(seat)`). URL options: `?day=N` opens that day's intro, `&go` starts it, `&seed=N` fixes
the random orders.

## Files

Static site, ES modules, no build step, no dependencies.
- `data.js`: **the menu and the difficulty, meant to be edited by hand.** Mug sizes, flavors, toppings,
  noodles, sauces (each with `from`: the first day it can be ordered), the customers (elves; the eight
  reindeer from the 1823 poem plus cousins; no Rudolph), and `dayRules(day)`: shift length, how often
  customers come, patience, share of reindeer, topping counts, schedule drain.
- `logic.js`: pure rules (tested): seeded rng, `makeOrder`, building (`newMug`, `pour`, `newBowl`,
  `addTopping`), `cookState` (crunchy → perfect → mushy), `grade` (score 0..1 plus friendly notes on
  what was wrong), the schedule (`serveBoost`, `LEAVE_PENALTY`, `drainPerSecond`, `starsFor`), coins.
- `characters.js`: the customers in felt, `elf(look, mood)` / `reindeer(look, mood)` (SVG strings, class `char`).
  Worked out in `tools/variants/` (sheets of directions and tweaks; `compare.html`, `felt.html`, `together.html`).
- `art.js`: all other drawing as SVG strings (re-exports `elf`/`reindeer`): the glass mug (so you can see the fill line), the bowl, the pot, ticket icons,
  toys for the belt. `mug`/`bowl`/`pot` take `{ bare: true }` to return shapes for a scene.
- `scene.js`: the two stations as illustrated SVG scenes (520 x 356, counter top at y 330, nothing below the counter's edge): the cocoa
  station (mug shelf, brass cocoa machine with a lever per flavor, topping containers on the counter
  and a shelf) and the pasta station (noodle canisters, stove + pot + cook dial, sauce bottles, candy
  jars, bowl). Tappable things are `<g class="hit" data-act="kind:id">`; game.js listens on the SVG.
  Items not unlocked yet show greyed with their day. Also `frontRoom()`, the backdrop behind the
  customers (arched window on a snowy village, garland, lamps).
- `sound.js`: Web Audio synth, no files (iPhone unlock copied from GGROBAR / Witch's Brew).
- `game.js`: state, loop, counter, stations, screens. `style.css`, `index.html`.

## How it plays

- Dec 1 to Dec 24, one 2-minute shift a day. Dec 1 is cocoa only (the pasta station is hidden);
  reindeer and pasta arrive Dec 2. New items unlock on set days and are shown on the day's intro card.
- Up to 3 customers at the counter, each with a pinned order slip (icons, red badge = how many) and a
  patience bar. Counted toppings (marshmallows, gumdrops, peppermints) always show their number, 1 too. Patience is `dayRules().patience` (58 s on Dec 1 down to 30 s); faces turn impatient
  at `moodAt.waiting` and grumpy (scowl, shaking, steam, grumble sound) at `moodAt.grumpy` of patience
  left. Run out and they leave (schedule penalty).
- **Cocoa:** tap a mug on the shelf (a non-empty mug must be served or tossed first), **hold** a lever
  on the cocoa machine to pour (big levers, 2026-11-28: a held lever looks pulled toward you; no glass globe on top) (`POUR_RATE`), stop between the dashed line (`FILL_OK`) and the brim;
  past `FILL_SPILL` it overflows and has to be tossed (bin under the counter). Two flavors = "mixed".
  Tap topping containers to add (badge shows count / tick). Toppings need cocoa in first.
- **Pasta:** tap a noodle canister to start the pot (one batch at a time), tap the pot to drain while
  the cook dial is green (`COOK_PERFECT` seconds), then tap a sauce bottle (one) and candy jars. The
  pot keeps going while you're at the cocoa station; on phones the Pasta tab shows its countdown.
- **Serve:** tap the customer. Whatever matches their kind (mug for elves, bowl for reindeer) goes to
  them; customers you could serve glow. They react (perfect / good / yuck with what was wrong),
  coins pop up.
- **Prep schedule** (HUD meter, was "Toy schedule", out of 100, starts at 70): drains with time and faster for each
  customer waiting; served orders refill it, more for better and quicker ones. Empty = "The workshop
  fell behind!" (retry the day). Survive the shift for 1-3 stars (by how full it is). The toy belt
  under the HUD runs at a speed set by the meter.
- Progress (next day, total coins) in localStorage `comets-cocoa`. Coins aren't spent on anything yet.

All the balance numbers are first guesses, to be tuned after the family plays it.

## Ideas not done yet

Spending coins (decorations, faster taps), a third station (cookies?), Mrs. Claus or Santa as a
special customer, a combo order (cocoa + pasta), a leaderboard (Witch's Brew's Supabase pattern),
kids' art.

## Hard mode
Toggle on the title screen (saved as `save.hard`; `?hard=1` / `?hard=0` for testing). Each order slip types the order out in words (`orderText` in logic.js, `TYPE_CPS` in game.js), stays up for `readFor(text)` seconds, then shrinks to just the name. The reading time is added to that customer's patience. Spoken names come from the `say` / `one` / `with` fields in data.js.

## Difficulty
`node tools/sim.mjs [runs]` plays whole shifts with simulated players (careful / average / new, waiting by the pot or cooking noodles while making cocoa) using the real rules, and prints win % and 3-star % per day. Run it after changing `dayRules`, `serveBoost` or `leavePenalty`. Scoring: a near miss earns little (+4-6 on Dec 1, +7-12 by Dec 24) and a bad order always costs (-6 easing to -4); early days drain faster (0.95/s on Dec 1, 1.39/s on Dec 24).

## Christmas Eve ending
Winning Dec 24 shows Santa's thank-you page (`#santa` in index.html, `showSanta` in game.js) instead of the end card: a felt Santa (`santa()` in characters.js) waving between an elf and a reindeer, his message, the night's stars and totals, and Replay / Start over. `?santa` opens it directly for testing.

## App Store materials
`store/`: the listing text and checklist (`listing.md`), the icon (`icon-1024.png`: the felt title banner and Comet on a snowy night, the user's pick; other options in `icon-options/`), and iPhone 6.9" / 6.3" and iPad 13" screenshots (`screenshots/`; the 6.3" set is the 6.9" one scaled with `sips -z 2622 1206`). Re-render with `node tools/store/capture.mjs [icon|shots|ipad|all]` (local server running): `tools/store/icon.html` draws the icon, `frame.html?n=1..6` (`&ipad=1` for the iPad frame) drives the real game into each screenshot scene under a felt caption, `icons.html` compares icon options, `header.html?v=1..3` draws the product page header (`header-3840.png`, v1: through the window, the user's pick; `capture.mjs header`). Support and privacy pages: `support.html`, `privacy.html` in the root (braickish.com/comets-cocoa/...).

## iOS app
`app/`: a Capacitor 8 shell (iPhone in portrait, iPad any orientation, bundle ID `com.braickish.cometscocoa`). `npm run sync` there runs `build-web.mjs`, which copies the game into `app/www` with the Google Fonts links swapped for the bundled `app/fonts/` (it fails if anything in the copy links out), then copies it into `app/ios`. Edit the game in the root as usual and re-sync; never edit `www/` or `ios/App/App/public/`. Building needs Xcode (see `app/README.md`). The app folder is also served by Pages, which is harmless.
