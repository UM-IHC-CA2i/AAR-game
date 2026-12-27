# Model Lab

Phone game for the Day 3 workshop. Players pick a job, cross a branching map in four regions (Data, Build, Post-processing, Application), build a pneumothorax model, hand it to an agent, and finish with a reading-room case. Static files, no build. Open `index.html` directly or serve the folder. Add `?dev=1` to show the review toolbar (desktop width) and `?look=arcade` (or `blueprint`, `fieldkit`) to pick a look.

First run: 4-slide tutorial (skippable), nickname, then the job pick. A side rail at the top right opens Settings, Help and Leaderboard.

## Files
```
index.html            loads everything in order
css/base.css          layout and components (uses look variables only)
css/themes/<look>.css one file per look: variables + rules scoped under [data-look=<id>]
js/core.js            namespace, helpers, saved state, Compute
js/content/           all text and numbers (edit these first)
  config.js           title, Compute values, looks, leaderboard, dev toolbar, cache tag
  jobs.js             the four jobs + the final case
  map.js              regions, build stops, map rows, room mix
  rooms.js            events and hazards per region
  tasks.js            mini-task catalog: each task names its mechanic (play) and holds its cards
  questions.js        recharge questions
js/tasks/             mini-game mechanics: kit.js (intro card, stage, result, drag, timer) + one file per mechanic
js/loot.js            chest, mystery and vendor rooms; power-ups (Shield, Retry, Double)
js/ui.js              sheet, toast, one-tap question, header parts
js/fx.js              WebAudio blips and vibration (follow Settings)
js/leaderboard.js     ML.lb.submit / ML.lb.top adapter (local or http + offline queue)
js/map.js             builds the map graph from content and draws it
js/rooms.js           what each room kind does; stops; reading room; recharge
js/score.js           scoring (placeholder numbers until results.json)
js/screens.js         shared home, map, score, room catalog
js/shell.js           top bar, tutorial, nickname, Settings / Help / Leaderboard sheets
js/layouts/<look>.js  a look's own home and map (arcade.js, fieldkit.js)
js/dev.js             review toolbar (?dev=1)
js/main.js            render, screen switching, looks, side rail
```

## Common changes
- **Text or numbers:** edit `js/content/`. Compute values are in `config.js`.
- **Add a task:** add an entry to `tasks.js` with `play` set to a mechanic (swipe, tap, hold, stop, dial, slider, drag, catch, match) and its cards. No code. `type: 'quick'` makes it a speed round (Compute per card).
- **New mechanic:** create `js/tasks/<name>.js` with `ML.tasks['<name>'] = {run(ctx) {...}}`; draw with `ML.kit.stage(ctx, html)` and end with `ML.kit.result(ctx, {right, total, misses})`. Add a `<script>` line in `index.html`. A file named after a task id overrides its mechanic.
- **Loot and power-ups:** loot tables and prices are at the top of `js/loot.js`; room mix per region in `content/map.js` (`roomMix`).
- **Add an event, hazard or recharge question:** add an object to `rooms.js` or `questions.js`. The first option is the right one; the screen shuffles them.
- **Change the map:** edit `plan` in `map.js` (`'stop:id'`, `'hazard'`, or `2`/`3` for a row of rooms) and `roomMix`.
- **Add a job:** add an entry to `jobs.js`.
- **Add a look:** copy a file in `css/themes/`, change the values, add `{id, name, css, layout}` to `looks` in `config.js`. For its own home or map, create `js/layouts/<layout>.js` with `ML.layouts['<layout>'] = {home, map}` (each returns HTML) and add a `<script>` line; missing screens fall back to the shared ones in `screens.js`.
- **After CSS/JS changes:** bump `?v=` in `index.html` and `ver` in `config.js` so phones reload.

## Looks
- **A. Blueprint**: light grid paper. Shared home (job swipe carousel) and scrolling branching map.
- **B. Arcade (default, chosen)**: warm black, cream type, Bungee signage display + Atkinson Hyperlegible body; the four world colors double as marquee stripes. Title with an animated chest-film scan, character-select job screen, its own tutorial (slides show real map nodes, the Compute meter, a sample board), and a level map with one color band per world, faint road ahead, passed branches dropped.
- **C. Field Kit**: warm cardstock, Fraunces serif headings. Stacked job cards to swipe; "choose your next door" map showing the next 2-3 rooms as large cards with reward and risk, a compact progress track, and the full map in a sheet.
Region colors (Data blue, Build green, Post-processing amber, Application purple) are kept in every look; text colors pass WCAG AA.

## Leaderboard hookup
`js/leaderboard.js` exposes `ML.lb.submit(entry)` and `ML.lb.top(n)` (both promises). The score is sent once per run when the score screen first appears. Default `leaderboard: {mode: 'local', ...}` in `config.js` keeps scores in the browser and labels the board "Local preview". For the live board set `mode: 'http'` and `url`. The endpoint needs:
- `POST url` with a JSON body (sent as `text/plain` to skip the CORS preflight): `{id, run, nick, job, look, score, parts: {data, b, goal, safe, read, left}, compute, finishedAt, event}`. `id` is random per device, `run` random per run (for ignoring retries). Any 2xx = saved.
- `GET url?event=day3-2026&n=100` returning a JSON array of the same entries, best first (keep the best per `id`).
Google Apps Script (web app `doPost`/`doGet` on a Sheet), Supabase (edge function or REST table) and Firebase (HTTP function) all fit. Failed posts wait in an offline queue in localStorage and retry on the next load and on the `online` event. No backend is chosen yet.

## Rules
Phone first, taps and swipes only, tasks 60 s or less. Animate only transform/opacity; respect reduced motion. No emojis. Define terms on first use. Missing images use `ML.ph('label')` and go in `MEDIA.md`. Fake PHI only. Compute never changes real model results.
