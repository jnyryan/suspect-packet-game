# Suspect Packet

Browser game teaching networking to a 9-to-10-year-old (Recruit mode) and a 12-year-old (Operator mode). Read `docs/null-signal.md` for the design and `docs/original-spec.md` for the 24-level plan.

## Commands

- Build: `python3 build.py` writes `dist/index.html`
- Test: `python3 tests/run.py` (all) or `python3 tests/run.py doors` (one of playthrough, doors, network, keyboard). Build first.
- Format: `npx prettier@3.6.2 --print-width 120 --single-quote --write src/js/*.js src/*.css`

Edit `src/`, never `dist/`. Leave `classic/` alone unless asked.

## How the code fits together

- `src/js/*.js` are joined in filename order into ONE shared block scope. There are no modules or imports: every top-level name is visible to every file, and must be unique. A `const` used at load time must be in an earlier file.
- The output must stay a single HTML file with no libraries or image files. Everything is drawn on Canvas 2D; panels are DOM.
- `S` is the whole game state and must stay plain JSON. `S.c` is the case (culprit, victim, addresses).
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

## Easy things to break

- **Doors:** `DOORS`/`HDOORS` draw them and `WALK` decides where you can walk. Change both together, then run the doors check. Furniture has a drawing (`DECOR`) and a separate collision box (`SOLID`/`BLOCK`).
- **Cables:** `CABLE` routes are ordered so they never cross. Each device has its own cable to the switch, because a shared line teaches the wrong idea.
- **Anything that uses the network** needs a cable or radio link, an address in `FIXED` or `S.c.addr`, and a line in `arp-scan` and the lease log.
- **Taps:** clicks in a panel are ignored for 400 ms after a tap opens it, or one tap would also press a button inside.
- **Keyboard in a frame:** `wake()` asks for focus back after the player clicks elsewhere.
- **Saves** live in localStorage under `suspect-packet-null-v1`. Keep old saves loading if you change their shape.

## Content rules

- Teach things that are true. If the game simplifies something, say so in Operator mode.
- Plain words first, then the real term. Recruit text stays short.
- A bit of edge, never nasty. Null is cheeky, in lower case. Nobody gets hurt, and players defend and fix, never attack.
- The culprit is always a device or setting, never a crew member.
- Use shape or text as well as colour, and respect `prefers-reduced-motion`.
- Must work with touch and keyboard, at tablet and laptop sizes.
