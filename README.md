# Model Lab

Phone game for the Day 3 workshop. Players pick a job, cross a branching map (44 rows, a boss game closing each region) in four regions (Data, Build, Post-processing, Application), build a pneumothorax model, hand it to an agent, and finish with a reading-room case. A short story runs alongside as a group chat: each job has its own opening and endings, and the four acts in between are shared. Static files, no build. Open `index.html` directly or serve the folder. Add `?dev=1` for the review toolbar (desktop width) and `?theme=edu` (or `att`, `res`, `mgr`, `arcade`) to preview a theme. Add `?host=1` for the host panel (left-edge tab: resets, job switch, world jump, story replays).

First run: the title, the job pick (with a theme picker; theme is separate from the job, also in Settings), then the look page (head fixed at the top, only the options scroll, a labeled Randomize look button) and the nickname page. Start on the nickname page begins the intro: the job's group chat (drawn heads, a reply choice), a mission brief card, a comic walk to the Model Lab, the project window (four stage folders), the Act 1 comic and chat (with an optional "What is a model?" branch), then the map zooms in and a short six-step tour runs (every new run; replay from Help). Act 1 ends with Jordan heading to the archive; build stop 1 (the archive) opens with a chat on why the number of films and label quality matter and the data source card, then the pick (vendor, own images small or large, public dataset). After each world the project window comes back (check mark, next folder opens), then the next act: a comic, a "So far" recap card, an optional explainer (training, testing, agents), then the act chat. The Clean the data stop opens with its own chat the first time. Settings has Switch job (starts a fresh run).

## Where to edit (most changes are content only)
| I want to change... | Edit |
|---|---|
| Any game text, numbers, Compute values | `js/content/` |
| The shared Acts 1-4 (lines, cast, choices) | `js/content/story/shared.js` |
| A job's story opening and endings | `js/content/story/<job>.js` |
| Act comics, explainer cards, recap, the Clean the data chat | `comic`, `{card}`, `{recap: true}` and `'stop:clean'` in `js/content/story/shared.js`; comic drawings in `BG` in `js/intro.js` |
| Player screens (look page, then nickname page) | `ML.screens.nick` in `js/shell.js` (`draft.page`); look saved in `ML.st.look` |
| Map cartoons per theme (pines and skiers, moon and ambulance, ...) | `ART` in `js/layouts/decor.js` (placement keeps off rooms and trails) |
| What counts as a safe call, ending thresholds | `js/content/story.js` |
| A theme's colors and fonts | `css/themes/<id>.css` (+ `themes` in `js/content/config.js` for fonts) |
| A mini-game's cards or questions | its entry in `js/content/tasks.js` |
| How a mini-game plays | `js/tasks/<mechanic>.js` |
| The full-screen play frame | `css/play.css` and `kit.stage` in `js/tasks/kit.js` |
| Story chat look | `css/story.css` |
| Character looks (heads) | `look` on each cast entry, `you` in each job file; drawing in `js/heads.js` (styles short, crop, curly, bald, long, bun, ponytail, bob; `face` beard/stubble/mustache; `glasses`) |
| Mission brief, walk captions | `brief`, `walkText` in `js/content/story/<job>.js`; panels, window lines (`desk`) in `story/shared.js` |
| Brief, comic, project window, map tour | `js/intro.js`, `css/intro.css` |
| A job's room icons | `js/content/icons.js` |
| Host panel | `js/host.js`, `css/host.css` |

## Files
```
index.html            loads everything in order (one line per file)
css/base.css          layout and components (uses theme variables only)
css/games.css         mini-game pieces (cards, sheets, each mechanic)
css/play.css          the full-screen play stage (Cabinet frame; viewer and split modes)
css/story.css         story chat
css/intro.css         heads, brief, comic walk, project window, map tour, map token and pops
css/host.css          host panel (?host=1)
css/themes/arcade.css base look for everyone (variables + arcade rules)
css/themes/<id>.css   picked theme on top of arcade: att Night Shift, res Lab Notebook, edu Slope Trail, mgr Control Room
js/core.js            namespace, helpers, saved state, Compute
js/content/           all text and numbers (edit these first)
  config.js           title, Compute values, themes, leaderboard, dev toolbar, cache tag
  jobs.js             the four jobs + the final case
  map.js              regions, build stops, map rows, room mix
  rooms.js            events and hazards per region
  tasks.js            mini-game catalog: each task names its mechanic (play), stage mode, and holds its cards
  questions.js        recharge questions
  icons.js            room icons per job theme
  story.js            story rules: safe calls and endings
  story/<job>.js      one job's story: your look, cast, opening (with a reply choice), brief, walk captions, three endings
js/tasks/             mini-game mechanics: kit.js (intro card, full-screen stage, result, drag, timer, stand-in film) + one file per mechanic
js/heads.js           drawn character heads (look + mood)
js/story.js           story chat player (plays scenes, reply lines, sets flags, picks the ending)
js/intro.js           mission brief, comic walk, project window, map zoom-in, guided map tour
js/loot.js            chest, mystery and vendor rooms; power-ups (Shield, Retry, Double)
js/ui.js              sheet, toast, one-tap question, header parts
js/fx.js              WebAudio blips and vibration (follow Settings)
js/leaderboard.js     ML.lb.submit / ML.lb.top adapter (local or http + offline queue)
js/map.js             builds the map graph from content and draws it
js/rooms.js           what each room kind does; stops; reading room; recharge
js/score.js           scoring (placeholder numbers until results.json)
js/screens.js         shared home, map, score, room catalog
js/shell.js           top bar, nickname, Settings / Help / Leaderboard sheets
js/layouts/arcade.js  arcade's own home and map (YOU token hop, reward pops)
js/layouts/decor.js   theme cartoons placed in the empty map space
js/dev.js             review toolbar (?dev=1)
js/host.js            host panel (?host=1)
js/main.js            render, screen switching, job themes, side rail
```

## Recipes
- **Text or numbers:** edit `js/content/`. Compute values are in `config.js`.
- **Add a mini-game using an existing mechanic:** add an entry to `tasks.js` with `play` set to a mechanic (swipe, tap, hold, stop, dial, slider, drag, catch, match, window, trace, balance, alerts, pick, belt, box, darts, grid, order, groups, shift) and its cards. No code. `type: 'quick'` makes it a speed round (Compute per card). `mode: 'viewer'` shows the film edge to edge.
- **Add a multiple-choice game:** `play: 'pick'`, `items: [{img, q, options, why}]`. The first option is the right one; the screen shuffles them. `img` is optional (a labeled placeholder).
- **New mechanic:** create `js/tasks/<name>.js` with `ML.tasks['<name>'] = {run(ctx) {...}}`; draw with `ML.kit.stage(ctx, html)` (full screen) and end with `ML.kit.result(ctx, {right, total, misses})`. Add a `<script>` line in `index.html`. For the full-screen frame to stretch your main surface, add its class to the grow list in `css/play.css`. A file named after a task id overrides its mechanic.
- **Edit the story:** open `js/content/story/<job>.js`. Each scene is `{time, title, where, lines, choice}`. A line is `{who, text}`; `who` is a cast key, `'you'`, or left out for the narrator. Add `when: 'tested'` or `unless: 'tested'` to show a line only if a flag is (not) set. A choice option is `{text, note, flag, compute, reply: [lines]}`. Keep the four flag names, or add new ones to `safeFlags` in `content/story.js`.
- **Add a job:** add an entry to `jobs.js`, a story file `js/content/story/<id>.js` (copy one), a theme `css/themes/<id>.css` (copy one, change `[data-theme=<id>]`), add it to `themes` in `config.js`, and add the story `<script>` line in `index.html`.
- **Loot and power-ups:** loot tables and prices are at the top of `js/loot.js`; room mix per region in `content/map.js` (`roomMix`).
- **Add an event, hazard or recharge question:** add an object to `rooms.js` or `questions.js`. The first option is the right one; the screen shuffles them.
- **Change the map:** edit `plan` in `map.js` (`'stop:id'`, `'hazard'`, `'game:id'` for a region boss game, or `2`/`3` for a row of rooms) and `roomMix`. Reward rooms (chest, mystery, cache, vendor) are capped by `rewardCap` per region, one per row, never in back-to-back rows (`js/map.js`). Bump `mapVer` when the layout changes without a `plan` change so old saves restart.
- **Cleaning stretch:** Data tasks with `clean: true` appear only after the Clean the data stop; the other Data games only before it.
- **Region boss games:** a task with `boss: true` (and optional `win`/`lose` Compute) placed with `'game:id'` in `plan`. Bosses never show up in the random room pools. Now: Data conveyor, Live loss curve, Fair cutoff, Night shift dash.
- **Three-round games:** a mechanic calls `ML.kit.rounds(ctx, (n, api) => {...})` (`js/tasks/rounds.js`); the task has `steps` (round titles) and `levels` (one per round). Mechanics: hall, dash, ski, sneak, split, paint, spot, lanes, fixer, conf, measure, std, lines, hang (each file documents its level fields). `ML.kit.chart(c)` draws a patient chart, `ML.kit.cxr(o)` the newer stand-in film. Styles in `css/rounds.css`.
- **Stand-in films:** `ML.kit.film({air, big, faint, tube, phi, crop, flip, knee, dim, heat, label})` draws an SVG chest film for the image games until real images exist.
- **After CSS/JS changes:** bump `?v=` in `index.html` and `ver` in `config.js` so phones reload (`grep -rl 20261229b . | xargs sed -i 's/20261229b/<new>/g'`).

## Themes
Arcade is the base for everyone: warm black, cream type, Bungee signage display + Atkinson Hyperlegible body, the four world colors as marquee stripes, its own title, job select, tutorial and level map. The home, tutorial and nickname screens stay plain Arcade. Once a job is picked its theme loads on top and only changes variables (colors, fonts, textures):
- **Night Shift** (Attending): navy, monitor amber.
- **Lab Notebook** (Research Fellow): graph paper, pen blue, Kalam handwriting headings.
- **Slope Trail** (Educator): snowy peaks, alpine blue, ski-patrol red, Archivo Black.
- **Control Room** (Manager): graphite, signal orange, Chakra Petch.
Region colors (Data blue, Build green, Post-processing amber, Application purple) stay in every theme. Retired looks (Blueprint, Field Kit) are in `../../archive/session-old/model-lab-looks/`.

## Story
One night, four acts. Prologue after the job pick; one act the first time each region is entered (7 PM, 10 PM, 1 AM, 4 AM); one ending at 7 AM before the score. Each act ends with one choice: a safe option (sets a flag) or a risky one (+10 Compute). The ending counts safe calls: the four flags plus three build picks (Hospital B retrain, calibration, agent not acting alone). Skip jumps to the choice; choices cannot be skipped. Endings never change the score.

## Leaderboard hookup
Plan for the live board (backend choice, room code, projector page): `../leaderboard-plan.md`.
`js/leaderboard.js` exposes `ML.lb.submit(entry)` and `ML.lb.top(n)` (both promises). The score is sent once per run when the score screen first appears. Default `leaderboard: {mode: 'local', ...}` in `config.js` keeps scores in the browser and labels the board "Local preview". For the live board set `mode: 'http'` and `url`. The endpoint needs:
- `POST url` with a JSON body (sent as `text/plain` to skip the CORS preflight): `{id, run, nick, job, look, score, parts: {data, b, goal, safe, read, left}, compute, finishedAt, event}`. `id` is random per device, `run` random per run (for ignoring retries). Any 2xx = saved.
- `GET url?event=day3-2026&n=100` returning a JSON array of the same entries, best first (keep the best per `id`).
Google Apps Script (web app `doPost`/`doGet` on a Sheet), Supabase (edge function or REST table) and Firebase (HTTP function) all fit. Failed posts wait in an offline queue in localStorage and retry on the next load and on the `online` event. No backend is chosen yet.

## Rules
Phone first, taps and swipes only, tasks 60 s or less. Animate only transform/opacity; respect reduced motion. No emojis. Define terms on first use. Missing images use `ML.ph('label')` and go in `MEDIA.md`. Fake PHI only. Compute never changes real model results.
