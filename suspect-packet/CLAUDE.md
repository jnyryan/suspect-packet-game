# Suspect Packet

Browser game teaching networking to a 9-to-10-year-old (Recruit mode) and a 12-year-old (Operator mode). Read `docs/levels.md` for the level plan, `docs/null-signal.md` for the design and `docs/original-spec.md` for where it started.

## Commands

- Build: `python3 build.py` writes `dist/index.html`
- Test: `python3 tests/run.py` (all) or `python3 tests/run.py doors` (one of playthrough, doors, network, keyboard, saves, missions). Build first.
- Format: `npx prettier@3.6.2 --print-width 120 --single-quote --write src/js/*.js src/*.css tests/*.js`

Edit `src/`, never `dist/`. Leave `classic/` alone unless asked.

## How the code fits together

- `src/js/*.js` are joined in filename order into ONE shared block scope. There are no modules or imports: every top-level name is visible to every file, and must be unique. A `const` used at load time must be in an earlier file.
- The output must stay a single HTML file with no libraries or image files. Everything is drawn on Canvas 2D; panels are DOM.
- `S` is the whole game state and must stay plain JSON. `S.mission` says which mission it is. `S.c` is the case: addresses, plus a culprit and victim if there is one. `S.off` lists what is unplugged.
- Every clue is worked out from `S.c`, so the terminal, lease log, switch and crew can never disagree. Do not hard-code a culprit in text.
- `STUFF` (30-ship-layout.js) lists everything you can interact with. `GEAR` draws devices, `CREW` draws the squad. `use(id)` in 52-panels.js and `extra(id)` in 71 decide what happens.
- `mode` is one of title, play, panel, watch, float.

Some ids are older than their names:

| id | On screen |
| --- | --- |
| `scanner` | Terminal |
| `plates` | Switch |
| `book` | Lease log |
| `core` / `server` | Vega / AI server |
| `ap` / `bots` | Wi-Fi access point / Killbots |

## Adding a mission

Shared code never names a mission. It asks `mission()`, the entry in `MISSIONS` for `S.mission`. To add one, write `src/js/80-mission-NN-name.js`, where NN is the level number in `docs/levels.md` (the title screen follows file order), and set `MISSIONS.<id> = { ... }`. Wrap the file in `{ }` so its helpers stay private. Never change an id once it ships: saves use it. `tests/loose-cable.js` is the smallest example.

Every mission needs:

| | |
| --- | --- |
| `name` | Shown on the title screen and over the to-do list |
| `state()` | What differs from `fresh()` in 13-missions.js: start `x`, `y`, `tasks`, `off`, `c`, or anything of its own |
| `open()` | Shows the opening panel. `CONTROLS` is the how-to-move list |
| `todo()` | The to-do list, as `[done, text]` pairs |
| `card()` | The win card: `patch`, `learned` and, if wanted, `home` (something to try at home) |

The rest is optional. Leave it out and the ship behaves as if nothing is wrong:

| | |
| --- | --- |
| `use(id)` | Player used something. Return true if you handled it, or the ship's usual panel opens |
| `about(id)` | `{ status, tip }` for the usual panels: devices, router, terminal (`scanner`), Vega (`core`) |
| `crew()` | What each squad member says, by id |
| `mark(id)` | Whether a red ! points at something. Without it, everything not yet looked at gets one |
| `step(dt)` | Runs every frame while the player can walk |
| `taskDone(k)` | Runs after `taskDone('k')` ticks off `S.tasks.k` |
| `clue(id)` | The text of a clue. Without it there are no clues |
| `hints()` | What "Ask Pip" says, in order. Needs clues |
| `debrief` | `ask`, `suspects`, `need()` (what is still to do), `problem()`, `alibi(d)`, `weak(clues)` (why they are not proof, or empty), `solved()`, `fix()` |

Call `finish('tv')` with whatever was repaired to win. It saves the best time, play count and XP for that mission. `S.c.culprit` is what brings Null in: without one there is no red alert and Null says nothing.

## Easy things to break

- **Doors:** `DOORS`/`HDOORS` draw them and `WALK` decides where you can walk. Change both together, then run the doors check. Furniture has a drawing (`DECOR`) and a separate collision box (`SOLID`/`BLOCK`).
- **Cables:** `CABLE` routes are ordered so they never cross. Each device has its own cable to the switch, because a shared line teaches the wrong idea.
- **Anything that uses the network** needs a cable or radio link, an address in `FIXED` or `S.c.addr`, and a line in `arp-scan` and the lease log.
- **Taps:** clicks in a panel are ignored for 400 ms after a tap opens it, or one tap would also press a button inside.
- **Keyboard in a frame:** `wake()` asks for focus back after the player clicks elsewhere.
- **Saves** live in localStorage under `suspect-packet-null-v1`. Best times and play counts are per mission, in each player's `done`. Keep old saves loading if you change their shape.

## Content rules

- Teach things that are true. If the game simplifies something, say so in Operator mode.
- Plain words first, then the real term. Recruit text stays short.
- A bit of edge, never nasty. Null is cheeky, in lower case. Nobody gets hurt, and players defend and fix, never attack.
- The culprit is always a device or setting, never a crew member.
- Use shape or text as well as colour, and respect `prefers-reduced-motion`.
- Must work with touch and keyboard, at tablet and laptop sizes.
