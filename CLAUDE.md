# Suspect Packet

Browser game teaching networking to children from about 9 to 12. There is one version of every mission: short words, with the detail under **Tell me more**. Read `docs/levels.md` for the plan, `docs/null-signal.md` for the design and `docs/original-spec.md` for where it started.

## What is built

`docs/levels.md` plans 18 missions on three ships, and all 18 are built. Each ship numbers its own from 1: three on the shuttle with one box (First Hello, No New Jobs, then Unplugged, after which it takes off), four on the cargo ship (Two Boxes to Autopilot Offline), and eleven on the big ship, the Star Cruiser (The Sorting Room to Lights Out). One of those, Clean Sweep, is played on board the shuttle while it is docked. They are played ship by ship, in order. So call a mission by its name, or its id in code, and never by a number: a new one can move the numbers after it. Nothing before The Sorting Room happens on the Star Cruiser, and that is Patch's first time aboard. The menus are a start page, New game, and a ship page, with up to four saves. Mission ids and the localStorage key never change. Anything that gets built must bring this file up to date.

Null is an unknown, always far-away **hacker** who releases viruses (“it”). What travels from ship to ship is Null’s **virus**. “Hacker” waits for Autopilot Offline, and the player finds out about the virus at the end of Nobody Asked, so nothing before then may say or hint it. Nobody in the game ever says who Null is, or hints at it. Patch is a robot (“he”) and an old friend of Spool’s; the rest of the squad are new faces to him.

## Commands

- Build: `python3 build.py` writes `dist/index.html`
- Test: `python3 tests/run.py` (all) or `python3 tests/run.py doors` (one of playthrough, welcome, quiet, orders, unplugged, boxes, cockpit, strings, radio, plug, faults, swaps, autopilot, settings, hurry, sorting, noisy, firewall, numbers, tickets, wayout, stowaway, fullbars, sweep, blackout, culprits, doors, network, keyboard, prompts, saves, wins, missions, adding, wording, title, explore, ships, detail). Build first. Half as many run at once as the computer has cores; `JOBS=1` runs them one at a time. A long check loops over `share(...)` and has a number in `CUT`, so that its cases can be played side by side. `boxes:2/5` plays one part of it
- Storage check: `python3 tests/storage_keys.py` (no Playwright needed). Every localStorage key must start with `suspect-packet-` because the games hub serves all games from one origin. Never call `localStorage.clear()`
- Format: `npx prettier@3.6.2 --print-width 120 --single-quote --write src/js/*.js src/*.css tests/*.js`

Edit `src/`, never `dist/`. Leave `classic/` alone unless asked.

## How the code fits together

- `src/js/*.js` are joined in filename order into ONE shared block scope. There are no modules or imports: every top-level name is visible to every file, and must be unique. A `const` used at load time must be in an earlier file.
- The output must stay a single HTML file with no libraries or image files. Everything is drawn on Canvas 2D; panels are DOM.
- `S` is the whole game state and must stay plain JSON. `S.mission` says which mission it is. `S.c` is the case: addresses, plus a culprit (or a list of them) and a victim if there is one. `S.off` lists what is unplugged.
- Every clue is worked out from `S.c`, so the terminal, lease log, switch and crew can never disagree. Do not hard-code a culprit in text.
- `STUFF` (30-ship-layout.js) lists everything you can interact with. `GEAR` draws devices, `CREW` draws the squad. `use(id)` in 52-panels.js and `extra(id)` in 71 decide what happens.
- There are no difficulty modes. A mission that has been cleared before sets `S.again` (`fresh()` does it), and **only then** do the extra suspects and false leads turn up. Ask `S.again` for anything harder, and write it down in the plan as “when it is played again”. What a first play needs must never ask it.
- `mode` is one of title, play, panel, watch, float. `watch` means the player is looking on: nothing can be pressed.
- A mission happens in a place: the ship, or one of its own in `PLACES` (30-ship-layout.js): the shuttle (35-shuttle-box.js) or the cargo ship (36-cargo-ship.js). `arrive()` swaps the floor that can be walked on and the extra things in `STUFF`, so a place's things need ids the big ship does not use. The zoom is the same on every ship (`shipZoom()` in 32-ship-paint.js), and the camera follows the player, inside the place's `bounds`, wherever a place does not fit. Never fit a place to the screen for play, or Patch changes size between missions. A small place with `under: true` puts speech bubbles under people's feet. A `view` is only for something to watch: while a place gives one, the camera pulls back to show all of it, as at the end of Autopilot Offline. A place can also bring its own `rooms` and `walls` and `radio` (for the Wi-Fi), `crew` (who can be on board: a mission's `places` says who is, so put aboard only those with a part in it), `bounds` (the box round it, for the camera; `floor` and `bounds` may each be a function, for a place that changes from mission to mission, as the shuttle's do when docked), `least` (how far out the camera may go), `mail` (how fast a message travels, if not the big ship's), `pop` (how high an envelope pops up before it sets off, if not the big ship's 115: on the shuttle it is low, or a message from the laptop seems to come out of the gateway above it), and `use(id)` and `action(id)` for its own things, which a mission's own come before. `onShip()` is true on the big ship.
- **The order of the missions** is in one place: `SHIPS` (13-missions.js), a list of mission ids for each ship. `STORY` is worked out from it: every mission in the order it is played, ship by ship. The numbers on the ship page, `nextUp()`, the win card's next mission, `taught()` and `helpful()` all ask those two. Never write a mission's number anywhere.
- `TAUGHT` (13-missions.js) names, by id, the mission that first teaches each thing. `taught('router')` is false before that mission in `STORY`: no label, the button says “Inspect”, and Pip says it is for another day. Wrap any new text that uses a networking word in it, or use `fact()` for a row in a panel. A mission that is in none of the lists shows everything. A mission's `notYet()` lists words of its own to hold back for now, as Nobody Asked does with “firewall” and “virus” until the player has found out.

Some ids are older than their names:

| id | On screen |
| --- | --- |
| `scanner` | Terminal |
| `plates` | Switch |
| `book` | Lease log |
| `core` / `server` | Vega / AI server |
| `ap` / `bots` | Wi-Fi access point / Killbots |
| `crouter` / `cmodem` / `chelm` / `cchair` | The cargo ship's router, modem, helm and captain's chair |
| `kbots` / `seal` / `autopilot` | The cargo ship's killbots, the switches by its sealed airlock, and its autopilot |
| `fire` | The firewall's setting as a suspect in Nobody Asked. The mission's id is `firewall` |
| `labels` / `ticket` | The label list in House Numbers, and the ticket time setting in Take a Ticket. Both are suspects, not things on the ship |
| `itab` / `sofa` | The inspector's tablet, and what is down the back of the rec deck sofa, in Take a Ticket |
| `mini` / `trunk` | The small switch on the rec deck in The Sorting Room, and the cable from it to the main switch |
| `micro` / `batt` | Whatever makes the noise in Noisy Neighbours (a microwave or a baby monitor), and the killbots' batteries as a suspect |
| `gate` / `lead` | The default gateway setting, and the device's cable, as suspects in The Way Out |
| `stray` / `pass` / `kb3` | The old machine on the hull, the Wi-Fi password and killbot 3, as suspects in Stowaway |
| `mytab` / `relay` | The player's own tablet, and the line outside, as suspects in Full Bars |
| `box` / `desk` / `pilot` | The gateway on the shuttle (its one box), the tech workstation for the laptop, and the helm with the pilot computer built in |
| `orders` | No New Jobs |
| `bbpost` | The broadband post on the hangar floor, in Unplugged |

## Adding a mission

Shared code never names a mission, apart from the lists and limits in 13-missions.js. It asks `mission()`, the entry in `MISSIONS` for `S.mission`. To add one, write `src/js/80-mission-name.js`, set `MISSIONS.<id> = { ... }`, and put its id in its ship's list in `SHIPS`, where it belongs in the order. No other mission's number, words or hints need touching: the `adding` check puts a made-up one in five places to prove it. Wrap the file in `{ }` so its helpers stay private. Never change an id once it ships: saves use it. `tests/loose-cable.js` is the smallest example. Add it to `FLEET` in `tests/run.py`, which says the order again so that a slip is noticed, to `MENDS`, so that the wins check plays it, and to `WORDS` if it teaches any.

Every mission needs:

| | |
| --- | --- |
| `name` | Shown on the ship page and over the to-do list |
| `line` | One short line under its name on the ship page, from the plan's table. Plain words, and never what is wrong |
| `words` | The words the mission brings in, for “My words” on the ship page. Empty if none. A word is learned once the player has cleared a mission that has it |
| `free` | Not a mission at all: 81-explore.js, Explore. Kept off the mission list, out of progress and out of “next mission”. Started by `tour(place)`, from Explore on the start page or the ship page |
| `state()` | What differs from `fresh()` in 13-missions.js: start `x`, `y`, `dir` (-1 faces left), `carry`, `tasks`, `off`, `c`, or anything of its own |
| `open()` | Shows the opening panel. `CONTROLS` is the how-to-move list |
| `todo()` | The to-do list, as `[done, text]` pairs |
| `card()` | The win card: `badge` (the name of the badge it gives), `learned` and, if wanted, `home` (something to try at home), `own` (one short line that says what the game simplified, always on the card) and `more` (a list of paragraphs for Tell me more) |

The mission's place on the ship page, and which words the ship may use, come from `SHIPS`. An extra mission, which is in none of the lists, goes last, as a circle marked +, on the ship its `place` says, and is never the next mission.

The rest is optional. Leave it out and the ship behaves as if nothing is wrong:

| | |
| --- | --- |
| `use(id)` | Player used something. Return true if you handled it, or the ship's usual panel opens |
| `about(id)` | `{ status, tip }` (and `rows` for the router, and `detail` for Tell me more) for the usual panels: devices, router, terminal (`scanner`), Vega (`core`) |
| `crew()` | What each squad member says, by id. `core` is Vega's greeting |
| `asks` | More questions for Vega, as `[question, () => answer]` |
| `notYet()` | Keys of `TAUGHT` that the mission will teach, but has not yet. Vega's questions and the ship's panels leave them out until then |
| `silent()` | Devices the everyday envelopes stay away from, and `'wan'` for the line outside. For a mission that counts messages |
| `places` | Where squad members stand in this mission, as `{ juno: [x, y] }`. Crumb stays put if placed, and wanders if not |
| `tablet()`, `calls()` | What the carried tablet opens, and whether that is the next thing to do, which makes the meter pulse |
| `label(id)`, `action(id)` | Another name over a thing, and another word on its button and on the prompt that pops up over it when it is in reach. Return nothing to keep the usual one. A label shows even if the ship's own word has not been taught |
| `guide()` | The id of the next place to go, or a point `{ x, y }` with nothing to use there, such as a doorway. An orange arrow points the way there, and the to-do list shows only finished lines and the current one |
| `place` | Where it happens, if not on the ship: `'shuttle'` or `'cargo'`. Also decides its ship on the ship page if it is in none of the lists |
| `dock` | True if the shuttle is parked in the hangar at the depot, on Earth, as in First Hello, No New Jobs and Unplugged (Explore on the shuttle is too). Its door is then open on the hangar, with a workshop, four racks and the big hangar door: add `things: BAY.things`, `BAY.use(id)` and `BAY.act(id)` (35-shuttle-box.js), as those two missions do. The boxes rack names gateways, modems, routers, a hub and a switch before they are taught, on purpose, and the word checks leave that one panel out |
| `judge` | Who hears the debrief, if not Juno at the ops table: a crew member on board, such as `'beacon'`. Before there is proof they say what is still to do |
| `hacked` | True if Null is behind it. Brings the red alert, Null's remarks, and Null in the debrief and on the win card. It can be a getter, as in Autopilot Offline, where the alert starts with the first Go and stops once the setting is put right |
| `things()` | Things that are only on the ship in this mission, in the shape of `STUFF`. Draw them in `GEAR`. `solid: true` means nobody can walk through it |
| `remind` | Keys from `WORDS` (52-panels.js) for the “Remind me” button, from Plug It In on. Open with `START('Let’s go')` instead of `OK()` |
| `among(L)` | Draw something extra in the scene: push `{ y, f }`, where `y` is how far down the floor it stands |
| `night` | How dark the ship is, from 0 to 1. Usually 0.3 |
| `cables()`, `via()` | Cables of its own on the big ship, by id, in the shape of `CABLE` (null takes one away), and which cable each one joins on its way to the switch, as `{ tv: 'trunk' }`. `lay()` lays them when the mission starts and repaints the ship. Call `lay()` again if they change |
| `walls()` | Walls between the player and the access point, if it has moved: `wallsAt()` asks it first |
| `noise()`, `loss()` | How loud the noise is where the player stands, from 0 to 100, which puts Noise under the signal meter, and the share of radio messages lost (each is a red puff) |
| `grounded()` | True keeps Pip low, by the player's feet, as when the Wi-Fi is too bad for flying |
| `mark(id)` | Whether a red ! points at something. Without it, everything not yet looked at gets one |
| `cmds` | The terminal's commands, if not the ones taught so far (`help` and `ping` from House Numbers, `arp-scan` from Take a Ticket). `flag` is only in Stolen Address |
| `desk` | Buttons of its own in the terminal, as `[id, words, what it does]` |
| `aired` | Ids that join by Wi-Fi in this mission, when `cables()` takes their cable away |
| `over(g)` | Draw on top of the dark, such as link lights that show when the lights are out |
| `pinged(n, who, at)`, `scanned(at)` | Run after each `ping` of an address and each `arp-scan`. Either can return a line to print, as `[class, text]`. `at` is the device that asked, if it was not the terminal |
| `earth(at)` | What `ping earth` prints, as a list of such lines, or nothing for the usual |
| `quiet(n, at)` | True for a number that does not answer just now, though it is somebody's |
| `trace(at)` | What `traceroute` prints. Having it gives the terminal that command when the mission is played again |
| `tracks()` | Another radio for the tablet's meter to listen for, in the shape `signal()` takes, or nothing for the Wi-Fi |
| `cut()`, `bulbs()` | True when nothing goes along the line outside, so there is no beam to the relay, and which of the modem's four lights are on |
| `step(dt)` | Runs every frame while the player can walk |
| `taskDone(k)` | Runs after `taskDone('k')` ticks off `S.tasks.k` |
| `clue(id)` | The text of a clue. Without it there are no clues. `learn(id)` saves one, if it has a text |
| `hints()` | What "Ask Pip" says, in order. Needs clues. `helpful()` decides how many a player gets: two, one from The Way Out on and none in Lights Out. It is the same for everybody |
| `debrief` | See below |

Call `finish('tv')` with whatever was repaired to win. It calls `bank()`, which saves the play count for that mission (and a best time that nothing shows or reads any more) at once, before the win card, in case the page is loaded again. If there is something to watch or read between the last thing the player does and `finish()`, call `bank()` yourself as soon as nothing is left to do. It counts once, however often it is called (`S.won`). `credit()` puts it in the save, and `start()` calls that too, in case the page loaded again has a save without the win. The win card offers the next mission in file order. `card().last` is the last line on the card. It comes from Null if the mission is `hacked` or the card has `by: 'null'` (Null only watching, with no alert), and from “unknown” if not.

### A debrief

`ask`, `need()` (what is still to do), `problem()`, and then, for the suspect `d`: `alibi(d)` (a wrong call), `weak(clues, d)` (why they are not proof, or empty), `solved(d)` and `fix(d)`. `more(d)`, if there is one, is the Tell me more under `solved(d)`.

- `clues` is how many it takes: 1, or 2 if left out.
- `suspects` is a list, or a function that gives one. A suspect is an id that `GEAR` can draw with a face (`o.face`). If it is not in `STUFF`, put what to call it in `names`.
- `S.c.culprit` can be a list, for more than one fault. When `fix(d)` has mended one, call `cured()`. It says whether there is another to find: if so, shut the panel and the mission carries on. If not, call `finish()`.
- If the page is loaded again between the proof and the fix, the ops table goes straight back to `fix(d)`.

`tests/two-faults.js` uses all of these.

### The menus

70-menus.js draws them, each with `page()`, which fills the screen (`#panel.menu`) and keeps `mode` at `title`. A page's picture is a `canvas.scene`, drawn every frame by the function `page()` is given: `hangar()` and `fleetSky()` in 69-menu-art.js. The pictures of the ships (`HULLS`) show them from outside with their roofs on: `shuttleRoof()`, `cargoRoof()` and `cruiserRoof()` in 37-ship-roofs.js, made small by `farAway()`. They are never shown empty inside. Each roof fills the same outline as the ship you walk round (`CABIN_HULL`, `HOLD_HULL` and `hullLine()`), so change the shape of a ship there and its picture follows; what is on the roof is drawn apart. The same Star Cruiser comes into view at the end of Autopilot Offline, with its name where the black hole (`cruiserHole()`, its badge) is in the menus. `title()` opens the start page, and `home()` (Back to base) the ship page.

- **Start page** (`startPage()`, `#start`): the name of the game and what it is about, the squad in the hangar, with a window that is always big enough to go round the words (`lettering()`), and `#new` (New game), `#cont` (Continue, only if there is a save) and `#explore` (`tourPage()`: `[data-tour]` for each ship). With more than one save Continue opens `whoPage()`: `[data-slot]` for each.
- **New game** (`newPage()`): `#nm` (Patch, or Patch 2 and so on) and `#begin`. A name is all it asks for. It always adds a save (`addSave()`), and never more than `MOST`, four. With four it opens `whoPage(true)` instead, with `[data-del]` on each, and `dropPage()` asks again (`#keep`, `#bin`). Back is `#leave` on every page.
- **Ship page** (`shipPage()`, `#fleet`): `#leave`, `#who` (`lookPage()`: `#nm`, `data-t`, `data-c`, `#done`; the heads are `GEARS`, and a save keeps the number, so a new one goes on the end. “Mic” is the fin with a headset mic), the count, `#words` (My words). The ships are `[data-ship]`, the missions of the chosen one `[data-pick]` circles, with `data-mission` on the built ones, and then the name, the line, `#tour` (Explore this ship) and `#play`. `fleet.pick` is the mission picked. It opens on the next mission, or on the one just played if it was not won. The arrow keys go from mission to mission and from ship to ship; Enter or Space on the chosen, built mission starts it.
- **A mission that is not built** would have its id in `SHIPS` and an entry in `PLAN` (13-missions.js): `name`, `line`, `words`. It shows as Coming soon, with a dashed circle and no Play. All are built, so `PLAN` is empty.
- **After the last mission** in `STORY` there is no next one in order: the win card offers the first mission not yet cleared, and when there is none it says all are done, with Back to base as the main button. Continue says “All 18 done”.
- **Cleared** means `record(player, id).plays > 0`. **Next** (`nextUp()`) is the first built mission, in the order of `STORY`, that is not cleared, or the last built one if all are. Nothing is locked. A word is learned if any cleared mission has it.
- **Word-gating exception:** My words, the mission names and the ship names may use words before a mission teaches them. So may one line, under the name on the start page: “Fix the ships. Learn how the internet works.” The `title` check knows it word for word. All other menu text keeps plain words, and none may say what is wrong: the `title` check looks for both.
- **Saves** (10-saves.js): `save.slots` holds one to four players, and `me()` is the one playing, or `guest` (Patch, never kept) when there is none, for Explore. `keep()` also writes a spare copy (`SPARE_KEY`). An older copy of the page, left open in another tab, writes its two players over the save: on the next load `mend()` puts back the saves it did not know about. An old save's players that nobody used (`unused()`) are left out. A save from before may say `mode: 'recruit'` or `'operator'`: `tidy()` drops it, and everything else stays. A player's `xp` is from when the game had points: keep it as a save has it, and never show it, add to it or take it away.

### Pieces the missions share

- **Tell me more (the Brain bonus bar):** `more(...paragraphs)` in 52-panels.js returns the button and the text under it, or nothing if there is nothing to say. Put it in a panel's HTML after the short words. At most one to a panel, no word the mission has not taught, and nothing a player needs to finish or to solve it. It needs no wiring: a tap, a click, Enter and Space all work, a screen reader is told if it is open, and Read aloud leaves it out while it is shut. `talk(id, line, note, detail)` has a place for it too. The word checks read it open or shut, and fail on a second one in the same panel. It is drawn as a **Brain bonus** bar (`moreButton()`): a brain, the words “Brain bonus”, the first sentence of the text as a teaser, and a chevron, sitting just above the text it opens. The first time a child opens a given bonus it is *found*: a +1 floats up (`floatUp()`), the brain turns hollow with a tick, and it is saved in the player's `found` (`'mission:hash of its text'`, so it counts once). The win card shows how many have been found in that mission (`brainRow()`). It is a count of curiosity, never of skill, and there is no total to chase. `[data-more]` and `#more` are still the hooks the checks use.
- **Carrying:** set `S.carry = 'laptop'` and the player holds it. Whatever is carried is missing from its usual place. To add a thing, draw it in `CARRY` (22-devices.js), and make its `GEAR` drawing cope with `o.gone`.
- **One message to watch:** `follow(path, landed)` sends a bright envelope along `path`, a list of points like a `CABLE`, with the camera behind it, then runs `landed()`. Join cables with `rev()`. Any tap or key skips it. With reduced motion it shows the whole ship, with the route standing still, for one second (a small place is not brought in any closer than usual). The game stays in `watch` afterwards, so `landed()` must end it: call `finish()`, or `settle()` and then open a panel or set `mode = 'play'`. The speed comes from the place (`mail` in `PLACES`: 200 px a second on the shuttle, 240 on the cargo ship, so that a child can follow it along each cable), and from `MAIL_SPEED` (680) on the big ship. Do not give a mission on the shuttle or the cargo ship a `speed` of its own, unless a trip is meant to be different (Unplugged's satellite leg is slower). Options go last: `speed`, `size`, `radio` for how many legs at the start go through the air, `tail` for how many at the end, and `stuck` for a message that might not arrive, which ends in a tick or a cross. `hue` is its colour and `mark` a sign on its front: the stranger's message in Nobody Asked is grey with a question mark.
- **Packets to watch:** `follow(path, landed, { n: 20 })` sends three packets with 20 on the front, not an envelope.
- **Asleep, and extra devices:** `S.nap` is a device that is plugged in but answers nobody: `awake(d)` says so, where `linked(d)` is only about the plug. `S.c.more` holds other devices with an address, as `{ id: { name, n, mac, gone } }`. The scan, `ping` and `answers(n)` know about both. Never call a field of `S` `time`: that is the clock.
- **A line in the chat:** `msg(who, text)`. With a fourth argument it is signed “???”, for somebody nobody knows yet: Null's first message in Autopilot Offline. Juno can speak on the radio from another ship with `msg('juno', ...)`, but not with `say()`, which moves the camera to where she stands.
- **Speech bubble:** `say('juno', 'Hello.', 'Loud and clear.')` draws one line per sentence over them and puts it in the chat. It stays until `settle()` or the end of the mission, or for 6 seconds if the player can walk about.
- **A guess before a test:** `guess(title, question, answers, picked)`. Nobody is told they are wrong. The panel can be shut without answering, so ask again before the test.
- **Something to watch, then something to read:** if the page is loaded again in the middle, the timers are gone. Nobody Asked keeps `S.run`, with how things were before, and its `step()` starts it again from there. Follow it in a mission with a scene of its own.
- **The shuttle with one box** (35-shuttle-box.js): `S.ports` says which socket each cable is in (`pilot`, `cargo`, `laptop`, and `line`, the line from outside), from `lan1` to `lan4` and `wan`. A cable that is missing is loose. `boxLinks()` gives what is in each socket and whose link light is on, `boxTrip(from, to)` says how far a message gets between `pilot`, `cargo`, `laptop` and `earth`, and everything drawn comes from them. A mission with `dock: true` has the shuttle parked in the hangar (`depotHall()`): the line outside is then a broadband cable from a post on the floor, not the dish's beam. In Unplugged `S.bb` (0 once that cable is out at the post), `S.line` (`'dish'` once the gateway has the dish's cable) and `S.hangar` (the big door rolled up, so that the dish can see the sky) change that, and `lineDead()` and `boxTrip()` follow them. The cargo computer is on `lan1` at the left and the pilot computer, built into the helm console standing in the nose, on `lan4`, so their cables never cross. Never write a result down by hand. `S.homes` says where each loose cable belongs, so that it can be drawn on the floor, and `cablePanel()` is the gateway with a button for each cable, to pull it out or put it back. The gateway has a **?** beside it once Two Boxes is cleared (`areaHelp()`, a real button laid over the canvas, its note placed on the first of `sides` that fits, with `when` of its own in `AREAS`), and `S.door` puts a little door over the WAN end (`'shut'` or `'open'`).
- **A cable has two ends, in two places.** In First Hello the laptop's close-up never opens the gateway's, and the gateway's never sends the hello: the player walks between them. While the cable is in at the laptop only, `looseEnd()` draws it lying short of the gateway, out to one side so that the prompt over the workstation does not cover it on a phone.
- **Messages go along what is drawn.** The dashed link from a dish to Earth or the satellite is drawn between two points (`BEAM()` and `BEAM_FAR()` on the shuttle, `CBEAM` on the cargo ship), and a message's path takes the same two.
- **Plugging in at the box:** `socketPanel({ cable, title, ask, most, said, refuse, done, wire })` is a close-up of the box. Drag the plug, tap a socket, or use the arrow keys. A socket in use is refused, and the panel never changes height.
- **The cargo ship** (36-cargo-ship.js): drawn at `CX` plus the places in the design picture, on its own canvas (`paintHold()`). `cargoLinks()` says which cables and lights are alive: a device in `S.off` (`crouter`, `cmodem`, `cargo`, `chelm`, `autopilot`), a cable in `S.pulled` (`cargo`, `helm`, `autopilot`, `wan`), which then hangs loose, and the modem's plug in `S.wan`. `cargoTrip(from, to)` says how far a message gets between `cargo`, `helm`, `autopilot` and `earth`; `from` may be a list of points, for a message that starts by radio. `RHUE` has each cable's colour. `S.k1` moves K-1 along the row of killbots, and a mission's `screen(g, t)` draws on the autopilot's dark screen. `CARGO_NETS` lists every Wi-Fi that can be heard on board: ours (`ship`), Null's `not_null` (`other`, loud, from just outside the nose) and killbot 3's karaoke machine, each with the `from` that `signal()` takes. No Strings and Autopilot Offline both use it, so they agree. `S.flying` makes the engines grow to full neon green, the stars stream past (`drift` in 32-ship-paint.js) and the Star Cruiser come into view ahead; while it is set the `bounds` reach further forward, and the `view` pulls the camera back to show it all. With reduced motion it is simply there.
- **Radio** (34-radio.js): `signal(x, y)` is the only place that works out how strong the Wi-Fi is, from 0 to 100. `bars()` and `strong()` turn it into bars and a word, and `barsPic()` draws them. Pass `from` as `{ x, y, power, walls, map }` for another radio: `walls` is extra ones, and `map` says how many each room is behind, if it is not where the Wi-Fi comes from. Each place has its own radio and walls: the big ship's is the access point, and `WALLS` counts its walls from the cargo bay, so move the access point and that has to change too. The cargo ship's is the router, with no walls in the cockpit, one in the bay and two in the airlock. `radio()` and `wallsAt(x, y)` give the ones for the place the player is in. No Strings needs four bars beside Beacon, one beside K-1 and none in the airlock.
- **The tablet:** `S.carry = 'tablet'` puts it in the player's hands and, if the mission has a `tablet()`, the signal meter under the to-do list. The T key and a tap on the meter open it. Once `S.joined` is set it shows bars, and waves reach it from the access point.
- **A message from the tablet:** `radioTrip('cargo')` or `radioTrip('earth')` gives `{ path, radio, ok }` for `follow()`: the way it goes as far as it gets, and whether it arrives. A place can have a `radioTrip` of its own, as the cargo ship does. On the big ship `radioTrip('shuttle')` goes out by the dish and across to the one on the shuttle, and `fromShuttle(id, ok)` is the way from there to a device, or only as far as the router. From the Star Cruiser the shuttle counts as outside.
- **The modem's plug:** `plugModem(false)` pulls it and `plugModem(true)` puts it back. It works on whichever ship the player is on.
- **Moving things on the big ship:** a mission's `things()` may use an id already in `STUFF`, to put it somewhere else (the laptop on the rec deck, the access point on the mess shelf). `ORIGIN` keeps where everything was, and the next `arrive()` puts it back. A word for a message: `parcel()` says “packet” from House Numbers on and “message” before.
- **Typing in a panel:** `show(html, { top: 1 })` keeps the panel at the top of the screen, clear of an on-screen keyboard. That leaves only half the screen, so the Wi-Fi password in No Strings has two views, tapping the words or typing them, and `#other` swaps them.
- **The terminal on another device:** `term(at)` opens the same window there. `at` is `{ name, n, cmds, desk }`: what to call it, its address (or null for none), and its own commands and buttons. What it prints is kept in `S.term2`. `at` goes to `pinged()`, `scanned()`, `earth()`, `quiet()`, `trace()` and `about('scanner', at)`, so a mission knows who is asking.
- **A link light close up:** `linkLight(g, x, y, on, t)` draws one. `on` goes from 0 to 1.
- **Lights out, network on:** `S.unlit` darkens the whole ship while everything still works, with a glow for what has power and a torch for each of the squad. `S.bright` lists the rooms whose lights are back. `out()` is the other thing: the power off, network and all.
- **Big buttons in a panel:** `choices('[data-pick]')` moves between them with the arrow keys, and `keysFor('#ok')` says where the keyboard starts. Leave it empty if Enter must not pick for somebody who has not read the question.

## Easy things to break

- **Doors:** `DOORS` (a room's way in), `PASS` (the corridor), `SLIDERS`, `GRAND` and `SIDE` (what slides) and `HDOORS` draw them, and `WALK` decides where you can walk. Change them together, then run the doors check. The frames are painted with the ship; `slideDoors()` draws what moves, and `SLIDING` has the box to stand in that opens each. The doors never stop anybody. Furniture has a drawing (`DECOR`) and a separate collision box (`SOLID`/`BLOCK`).
- **The chair and the helm** on the cargo ship stand well apart, so that a tap or a key at one never gets the other. The `ships` check holds them to it.
- **Sizes:** what is in `LITTLE` (40-loop.js) is drawn at `SMALL` of its size, so there is room round it. Its place on the floor and its collision box are not changed.
- **What a thing is:** `WHATIS` (41-guide.js) has the few words under a button, such as “All the cables meet here”. They only show once the thing has been taught.
- **Two airlocks:** `dock` is where the shuttle is always docked. `airlock`, at the back, is the one to fall out of, and `whyOut()` says why. Each has an outer door and an inner one (`INNER`) that slides open for the player. Its place must match the gap in `WALK`.
- **Cables:** `CABLE` routes are ordered so they never cross. They may go through walls and ceilings, and `collars()` marks the holes. Plug It In puts a stretch of each device's cable on the cargo ship's floor, where it can be looked at (`TALE` in that mission). On the big ship they are 16 apart, like the sockets on the switch: start a cable with `outlet(i)`, and no two in one mission may use the same one. They run down a channel beside the corridor (`DUCT`), and where people walk over them there is `MESH`. A cable a mission lays somewhere new must not cross another. The one belonging to the thing in reach lights up (`litCables()`). Each device has its own cable to the switch, because a shared line teaches the wrong idea. The one exception is on purpose: the hub in engineering (below). Those in `AIRED` have none: `wire(id)` is the cable their messages go along, the access point's.
- **Anything that uses the network** needs a cable or radio link, an address in `FIXED` or `S.c.addr`, and a line in `arp-scan` and the lease log.
- **Words too early:** the welcome, quiet, orders, shuttle, radio, swaps, autopilot, settings and hurry checks poke everything in the first six missions, and fail if any text uses a later word. The wording check does the same for the ship's own panels just after six of the missions, with a mission nobody has written. A new mission needs one too: `words(g, 'autopilot', ...)` in `tests/run.py` knows which words come after Autopilot Offline. “Setting”, “Null” and “hacker” wait for Autopilot Offline, “firewall” and “virus” for Nobody Asked, “reply”, “packet” and “address” for House Numbers, so in Nobody Asked it is an answer, “default gateway” for The Way Out, “guest” for Stowaway, and “provider” and “hop” for Full Bars, No Internet. LAN and WAN are taught in Two Boxes, so the shuttle says “on board” and “outside” until then (but the gateway has LAN and WAN printed on it from the start, as a real one does: `PRINTED` in the checks lets just those two labels through), and “broadband” in No New Jobs, and “satellite” in Unplugged. “Access point” waits for Noisy Neighbours: the cargo ship's Wi-Fi comes from its router.
- **Player names** can hold any character. `talk()` and Vega escape them. Use `esc()` in any other panel.
- **Taps:** clicks in a panel are ignored for 400 ms after a tap opens it, or one tap would also press a button inside. If a panel opens by itself or replaces another, call `sprung()` so that a double tap does no harm. So a check has to wait 450 ms after a verdict in the debrief. Every page of the menus calls `sprung()` too, so in the checks `g.press()` waits 450 ms after a button that opens another page (`Game.TURNS`). `Game(start=False)` stops on the ship page as a new player, and `start=None` on the start page; `g.ready()`, `g.pick(id)` and `g.ship_of(id)` get round the menus.
- **Keyboard in a frame:** `wake()` asks for focus back after the player clicks elsewhere.
- **Canvas size:** older iPads refuse a canvas over 16.7 million pixels. `paintShip()` keeps the ship's under 16 million (`MAX_PIXELS`) by drawing it less sharp, so a bigger `SHIP` gets blurrier: give a new place a canvas of its own, as the shuttle (`paintCabin()`) and the cargo ship (`paintHold()`) have.
- **Where the ship is:** x and y can be below zero, because engineering, the engines and the top flange stick out past the corner of the hull. `SHIP` is the box round all of it, and `GX`, `GY` is where the walking grid starts. The two flanges can only be reached by the corridor (`PASS`). The rooms and their names are in `ROOMS`: every list of walls (`WALLS`, and those of Noisy Neighbours, Stowaway and Lights Out) has to name each of them. A saved game whose player is inside a wall, because the ship has changed, starts at the nearest free place.
- **The ship stays the same** in every mission, unless the story moves something, and then the mission says why.
- **The hub** (`hub`) in engineering has one cable from the switch, and the engine core (`engine`, .8) and the power computer (`power`, .7) hang off it in every mission: `HUNG` in 31-cables.js, which a mission's `via()` adds to. It has no address and is never a suspect. A hub copies every message to everything on it, so `copies()` sends one to the other machine too, and the panel says how that differs from a switch. It is called a hub from The Sorting Room, once the player has been the main switch (`TAUGHT.hub`, `notYet()`). Nothing else may share a cable, unless the mission is about it.
- **Saves** live in localStorage under `suspect-packet-null-v1`. Play counts are per mission, in each player's `done`, with an old `best` time that is kept so old saves load and is never shown: the game has no timer and no time on the win card, because it is not a speed test. A save's old `timer` setting is ignored. Keep old saves loading if you change their shape. `keep()` writes a spare copy under `suspect-packet-null-v1-spare`, which only `mend()` reads. A check that writes a save with `g.load()` loses the spare first, unless it puts one back itself.

## Hosting

`game.json` and `cover.svg` at the repo root are read by the games hub deploy script (`./deploy.sh suspect-packet ../suspect-packet-game`), which stamps `version` and `updatedAt`. `build.py` does not copy them. The page loads Barlow, Chakra Petch and JetBrains Mono from Google Fonts (the games CSP allows it) and falls back to system fonts if that fails.

## Content rules

- Teach things that are true. If the game simplifies something, say so on the win card: `own` for the main thing in one short line, and `more` for the rest.
- Plain words first, then the real term. Text on the screen stays short, one or two sentences at a time, and it has to be enough to finish on. Longer detail goes under Tell me more.
- Nothing is scored. No points, ranks or badges for doing well: a mission is done or it is not. The win card has the mission's own badge and the count of brain bonuses.
- One game for everybody. Nothing on the screen asks how good the player is, or says Recruit or Operator.
- A bit of edge, never nasty. Null is cheeky, in lower case. Nobody gets hurt, and players defend and fix, never attack.
- The culprit is always a device or setting, never a crew member.
- Use shape or text as well as colour, and respect `prefers-reduced-motion`.
- Must work with touch and keyboard, at tablet and laptop sizes.
