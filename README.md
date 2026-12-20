# Suspect Packet

A mystery game that teaches kids how networks work. Walk the ship, gather clues, then prove which device broke the network.

## How it was made

A parent wanted to teach their two children, aged 10 and 12, how networks work, so they described a game to Claude and built it a level at a time, with the children's reactions steering what came next. The request it all started from is in [`docs/original-prompt.md`](docs/original-prompt.md), word for word, along with what it grew into and the feedback that changed it.

## The game

There are two versions:

- **Null Signal** (`src/`): the one being developed. It starts in a hangar with the squad, and up to four players each keep a game. The ship page shows the three ships from Earth, with every mission as a numbered circle, counted from 1 on each ship, and one short line about it. Three ships at night, a virus called Null that keeps changing settings, and a real terminal. There is one version of every mission, in short words, with the detail behind a **Tell me more** button. Extra suspects and false leads come when a cleared mission is played again. All 17 missions are built: First Hello and Come In, Earth on a small shuttle with one box, Two Boxes, No Strings, Plug It In and Autopilot Offline on a broken-down cargo ship, and The Sorting Room, Noisy Neighbours, Nobody Asked, House Numbers, Take a Ticket, Stolen Address, The Way Out, Stowaway, Full Bars, No Internet and Lights Out on the Star Cruiser, with Clean Sweep played back on board the shuttle.
  **What comes next:** the plan has 17 missions on three ships that grow: the shuttle, a cargo ship and the Star Cruiser. It is written down in `docs/levels.md`. All of it is built.
- **Classic** (`classic/index.html`): the first, brighter version, with one level. Kept as it was.

## Play it

    python3 build.py
    open dist/index.html

The build joins `src/` into one HTML file. There are no dependencies. Fonts come from Google Fonts and fall back if offline.

To let other devices on your network play:

    cd dist && python3 -m http.server 8000

then open `http://<this computer's address>:8000` on the tablet.

## Test it

    pip install playwright && playwright install chromium
    python3 build.py && python3 tests/run.py

This plays every level from start to finish, on screens from phone to laptop, by touch and by keyboard. It walks through every door and tries the modem, the airlock and the prompts. It also checks that the first levels never use a word too early, that Tell me more never does either, that old saves still load, and that another mission can be added. Several checks run side by side, half as many as the computer has cores, so it takes about 40 minutes on a 10-core Mac. On a slow or busy computer, `JOBS=1 python3 tests/run.py` plays them one at a time. Screenshots land in `tests/shots/`.

To run just one check, name it. For example, `python3 tests/run.py doors`.

| Check | What it does |
| --- | --- |
| `playthrough` | All of Stolen Address |
| `welcome`, `quiet` | All of First Hello, then everything in it poked in the wrong order |
| `orders` | All of Come In, Earth, with wrong turns, a replay and reloads in the middle |
| `boxes`, `cockpit` | The same for Two Boxes |
| `strings`, `radio` | The same for No Strings |
| `plug`, `swaps` | The same for Plug It In |
| `faults` | Plug It In again, with each of three parts broken on each of three devices |
| `autopilot`, `hurry` | All of Autopilot Offline with wrong turns, then the impatient way, with reloads at every step and during the flight |
| `settings` | Autopilot Offline again: the wrong setting on the autopilot or the helm, set to either wrong Wi-Fi |
| `sorting` | All of The Sorting Room, the first time and again, at five sizes, with wrong turns, and both faults and both false leads on replay |
| `noisy` | All of Noisy Neighbours, the first time and again, with wrong turns, the wrong spots, and both noisy things on replay |
| `firewall` | All of Nobody Asked, the first time and again, with every wrong setting tried, every device the stranger writes to, wrong turns, reduced motion, and reloads at every step |
| `numbers` | All of House Numbers, the first time and again, with commands tapped and typed, at five sizes, with each way of proving it, wrong turns, replays and reloads |
| `tickets` | All of Take a Ticket, the first time and again, with commands tapped and typed, at five sizes, with every ticket that must not be freed, each device asleep, and reloads |
| `wayout` | All of The Way Out, the first time and again, with each kind of wrong setting on each device, every wrong call and number, and reloads |
| `stowaway` | All of Stowaway, the first time and again, with each of the three old machines, the meter all over the ship, bad passwords, the wrong Wi-Fi, and reloads |
| `fullbars` | All of Full Bars, No Internet, with the fault at each of the five places it can be, every test from the tablet and the terminal, and reloads |
| `sweep` | All of Clean Sweep, the first time and again, with cleaning in the wrong order, every wrong call and reloads |
| `blackout` | All of Lights Out, with each fault and each setting, every wrong call and repair, reloads, and what happens once all 17 are done |
| `culprits` | The shared parts of a mystery, with two things broken at once |
| `doors` | Every doorway, from all across it |
| `network` | The modem, the hub and the airlock |
| `keyboard`, `prompts` | Playing without a mouse, and the labels that say what you can do |
| `wins` | That a win is kept once, and only once, whenever the page is loaded again, in every mission |
| `saves`, `missions` | Old saves, with either of the old modes in them, one to four saves, Delete, an older page in another tab, and adding a mission |
| `adding` | That a new mission can go in the middle without moving any other: its id, its words, its hints or its place in the order |
| `waits` | That Clean Sweep, which is on the shuttle but played near the end, says when to come back to it |
| `title` | The start page and the ship page: every mission, Continue, My words, the name and look, the keyboard |
| `detail` | Tell me more: by touch, mouse and keyboard, at every size, for a screen reader and for Read aloud |
| `explore` | Walking round each of the three ships with no mission, with and without a save |
| `ships` | The same zoom on all three ships, and the cargo ship's chair and helm each used first time |
| `wording` | That the ship's own panels use no word too early in the missions still to come |

## Docs

- `docs/original-prompt.md`: the request this game started from, word for word, and how it grew from there.
- `docs/original-spec.md`: the 24-level plan, concepts and crew. Written for the classic version.
- `docs/null-signal.md`: what Null Signal changed, and ideas for later.
- `docs/levels.md`: the plan for what comes next, with 17 missions on three ships, what Null is, the menus and the order to build things in. Build from this.
