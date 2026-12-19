# Suspect Packet: level plan

The plan for Null Signal: 15 missions on three ships. It says what each mission teaches, in what order, and how it plays.

**This is mostly a plan, not a description of the game.** Steps 2 to 5 are built, and step 6 has begun: the game uses these numbers, missions 1 and 2 are on the shuttle, 3 to 6 on the cargo ship, 7 to 11 on the Star Cruiser, and the menus are the new ones. The table in [What changes](#what-changes-old-number-and-new) says which parts are built. Missions 1 to 10 are written out here in enough detail to build from. The rest have about half a page each.

| To find out | Read |
| --- | --- |
| What order to build things in | [The six steps](#the-six-steps) |
| What every mission has to obey | [Rules for every mission](#rules-for-every-mission) |
| Where the crew are | [Who is where](#who-is-where) |
| What the three ships look like and have on board | [The three ships](#the-three-ships) |
| How the start page, saves and ship page work | [The menus](#the-menus) |
| One mission | [Shuttle](#the-shuttle-missions), [cargo ship](#the-cargo-ship-missions), [Star Cruiser](#the-star-cruiser-missions) |

## The idea

The player moves through three ships, and each one is bigger than the last. The network grows with the ship, so there is only ever one new kind of box to understand.

| Ship | Its network | Like |
| --- | --- | --- |
| **Shuttle** | One box does everything | Most homes |
| **Cargo ship** | A separate modem and router. Wi-Fi comes from the router. No switch | A home with two boxes |
| **Star Cruiser** | A modem, a router, a switch and a separate Wi-Fi access point | A school or an office |

## The story

The player is **Patch**, who fixes networks. The name is filled in for them, and they can change it.

Patch is on the shuttle, waiting for the next job. The job is the cargo ship, which has broken down with five killbots on board. Patch docks with it, checks its network, mends it, and finds that somebody called Null has changed a setting on its autopilot. With that put right, the cargo ship flies to the Star Cruiser and delivers the killbots. Patch stays on the Star Cruiser, where the network is big and Null is not finished.

The Star Cruiser is a patrol ship. It is never called a battleship, and it has no guns.

## The 15 missions

| # | Mission | What a child learns | What has gone wrong | What it turns out to be |
| --- | --- | --- | --- | --- |
| | **Shuttle** | | | |
| 1 | First Hello | Devices joined by cable can send each other messages. LAN | Nothing. Your laptop needs setting up | |
| 2 | Come In, Earth | What is inside (LAN) and what is outside (WAN) | No new orders have come in | The outside line is loose |
| | **Cargo ship** | | | |
| 3 | Two Boxes | What the modem does, what the router does | Nothing. The network needs a safety check | |
| 4 | No Strings | Wi-Fi is radio, and it is not the internet | One killbot is hard to reach | It is too far from the router |
| 5 | Plug It In | Find a fault by swapping one part at a time | The cargo computer is cut off | A broken cable that looks fine |
| 6 | Autopilot Offline | A setting can be wrong when every part is fine | The ship will not fly itself | The autopilot is listening to the wrong Wi-Fi |
| | **Star Cruiser** | | | |
| 7 | The Sorting Room | Why a big network needs a switch. Ask what the broken things share | The rec deck goes quiet all at once | A small switch with no power |
| 8 | Noisy Neighbours | Other things can drown out Wi-Fi | The killbots freeze when somebody makes popcorn | The microwave |
| 9 | House Numbers | Every device has a number, and you can call it | The star map goes to the wrong screen | Two swapped lines in the label list |
| 10 | Take a Ticket | Numbers are handed out like tickets, and can run out | A visitor's tablet cannot get a number | Tickets set to last forever |
| 11 | Stolen Address | Two devices cannot share a number | Two devices keep dropping out | A device set by hand to a number already in use |
| 12 | The Way Out | Messages for outside need to know which door to use | One laptop reaches the ship but not Earth | That laptop's "way out" setting |
| 13 | Stowaway | Strong passwords, and a separate Wi-Fi for visitors | The Wi-Fi is slow and has one radio too many | A weak Wi-Fi password |
| 14 | Full Bars, No Internet | Somebody runs the line outside. Test one step at a time | The Wi-Fi looks perfect but nothing loads | The line outside is down |
| 15 | Lights Out | Nothing new. Everything at once | It is dark and the laptop is dead | Two faults, one hiding the other |

The office and galaxy levels in `original-spec.md` (its levels 9 to 24) come after these. This plan does not change them.

## What changes: old number and new

Every mission except Stolen Address changes its number, its ship, or both. **The id never changes.** Saves use it, so a child who has cleared a mission keeps it when the mission moves to another ship.

| Old | New | Mission | Id | Ship | State |
| --- | --- | --- | --- | --- | --- |
| 1 | 1 | First Hello (was Welcome Aboard) | `welcome` | Shuttle (was Star Cruiser) | Built on the shuttle |
| | 2 | Come In, Earth | `orders` | Shuttle | Built |
| 2 | 3 | Two Boxes | `boxes` | Cargo ship (was shuttle) | Built on the cargo ship |
| 3 | 4 | No Strings | `strings` | Cargo ship (was Star Cruiser) | Built on the cargo ship |
| 4 | 5 | Plug It In | `plug` | Cargo ship (was Star Cruiser) | Built on the cargo ship |
| | 6 | Autopilot Offline | `autopilot` | Cargo ship | Built |
| 5 | 7 | The Sorting Room | `sorting` | Star Cruiser | Built |
| 6 | 8 | Noisy Neighbours | `noisy` | Star Cruiser | Built |
| 7 | 9 | House Numbers | `numbers` | Star Cruiser | Built |
| 8 | 10 | Take a Ticket | `tickets` | Star Cruiser | Built |
| 9 | 11 | Stolen Address | `stolen` | Star Cruiser | Built, numbered 11 |
| 10 | 12 | The Way Out | Chosen when it is built | Star Cruiser | Not built |
| 11 | 13 | Stowaway | Chosen when it is built | Star Cruiser | Not built |
| 12 | 14 | Full Bars, No Internet | Chosen when it is built | Star Cruiser | Not built |
| 13 | 15 | Lights Out | Chosen when it is built | Star Cruiser | Not built |

Three things that are easy to mix up:

- **Two Boxes (`boxes`) is now mission 3, not mission 2.** It keeps its id and its tests, and moves to the cargo ship.
- **Come In, Earth (`orders`) is a new mission with a new id.** Never give it the id `boxes`. It was called Next Mission in the first draft of this plan, which clashed with the “Next mission” button on the win card.
- **“Level” in the code means the number here.** A mission's `level` field is what decides which words it may use.

The full scripts of the game as it was before any of this was built are in [the plan as it was](https://github.com/jnyryan/suspect-packet-game/blob/6708261/docs/levels.md).

## The six steps

Each step is built on its own branch, gets its own pull request, and leaves a game that can be played from start to finish.

| Step | What | Done when |
| --- | --- | --- |
| 1 | **The plan.** This document and the GitHub issues | You can build step 2 from it without asking what was meant |
| 2 | **The shuttle.** One combined box, missions 1 and 2, and the new numbers everywhere | Both missions play, and every old mission still does. **Built** |
| 3 | **The cargo ship.** The ship itself, and missions 3 to 5 moved to it | Missions 1 to 5 play in order, on two ships. **Built** |
| 4 | **Autopilot Offline.** Mission 6 | Patch can fly the killbots to the Star Cruiser. **Built** |
| 5 | **The new menus.** Start page, New game, ship page, up to four saves | A child can start, stop and come back, and no old save is lost. **Built** |
| 6 | **The Star Cruiser missions.** 7 to 10, then 12 to 15 | All 15 missions play. **7 to 11 are built** |

What each step has to watch for:

**Step 2, the shuttle** (built)

- Change all the numbers in one go: `level` on the built missions, `TAUGHT`, `PLAN` and `GROUPS` in `13-missions.js`, the limits in `helpful()` and `helpLine()`, “of 13” in the menus, the mission file names, the text that names a level, and the word checks in `tests/run.py`. Half old and half new would let a word appear too early.
- `PLAN` keeps an entry for every mission that is not built, now including Autopilot Offline (6). `GROUPS` becomes the three ships.
- `TAUGHT.sides` covered both LAN and WAN. It is split in two now: `lan` from mission 1, `wan` from mission 2.
- Two Boxes kept the old shuttle with its two boxes until step 3 moved it, and step 3 removed that room.
- Change Vega's answer about LAN and WAN. See [The words](#every-networking-word-and-where-it-is-taught).
- Rename the patches on the win card to badges, in the words on the screen and in the code.
- The old title screen stays. It only has to cope with 15 missions.

**Step 3, the cargo ship** (built)

- The ship was built first, as a place of its own, then the missions were moved one at a time.
- Nothing before mission 7 happens on the Star Cruiser now, and `game.json` and the description in `page.html` call it that.
- The word “access point” is taught in mission 8.

**Step 4, Autopilot Offline** (built)

- It is the first mission with Null in it and the first about a setting. It stands alone, so it cannot need missions 3 to 5 to have been played.

**Step 5, the new menus** (built)

- Old saves are the risk. See [Keeping old saves](#keeping-old-saves).

**Step 6, the Star Cruiser missions**

- Several sessions. Build them in number order, because each one adds tools that the next one uses.
- Stolen Address got its “Remind me” list when 9 and 10 were built.

## Rules for every mission

1. **Teach it before you use it.** No mission shows a networking word that it, or an earlier mission, has not taught. The [word table](#every-networking-word-and-where-it-is-taught) is the list to check against. Two places are let off: the “My words” list and the names of the missions.
2. **Plain words first, then the real term.** “It carries messages” comes before “Ethernet cable”. Say “turn off”, never “switch off”, so that “switch” only ever means one thing.
3. **Say what the letters stand for.** The first time LAN, WAN or any other short form appears, spell it out.
4. **Help fades.** See the next table.
5. **Every ship and every mission is open from the start.** The next one is marked, never locked. From mission 5 on, the opening panel has a “Remind me” button that shows the words the mission relies on, one line each. Nobody has to open it.
6. **Each mission stands alone.** A child may play mission 10 first, so no line of text may need an earlier mission's story to make sense. A line may nod to the story as long as it also works without it.
7. **The culprit is a device or a setting, never a crew member.** Crumb often looks guilty and never is.
8. **Say it is simplified when it is.** Each mission below has an “Own up” line for Operator mode.
9. **Little text.** If a picture can say it, cut the sentence. Recruit text is one or two short sentences at a time.

### How help fades

| Missions | To-do list | Suspects | Clues needed | False leads | Hints (Recruit) | Getting it wrong |
| --- | --- | --- | --- | --- | --- | --- |
| 1 to 4 | One step at a time, with an arrow to the next place | None | None | None | Not needed, the steps tell you | Told why, try again, costs nothing |
| 5 to 8 | Every task, and which room it is in | 3 | 1 | 1 | 2 | Costs a badge, not progress |
| 9 to 11 | Every task, no rooms | 4 or 5 | 2 | 2 or 3 | 2 | Same |
| 12 to 14 | What to find out, not how | 5 or 6 | 2 | 2 or 3 | 1 | Same |
| 15 | One line | All of them | 2 for each fault | 2 | None | Same |

Operators get no hints from mission 5 on, type their own commands from mission 9 on, and have one more false lead.

**In the code:** `helpful()` gives one hint from mission 12 and none at 15.

### What the ship may say, and when

The ships are covered in words: labels, floor text, numbers on packets, Vega's questions. Rule 1 covers those too, so each mission shows only what has been taught.

| On the ship | First shown | Before that |
| --- | --- | --- |
| “LAN” on the box, and the orange LAN label on the floor | Mission 1, once the cable is in | The sockets are there, with an empty label |
| “WAN” on the box and beside Earth | Mission 2, when the player first looks at the box | In mission 1 a small metal door covers that end of the gateway. In 2 it starts with an empty label |
| `router` and `modem` labels, on the cargo ship | Mission 3 | “Box 1” and “Box 2” for Recruits until they have looked at each |
| Bars, Wi-Fi names | Mission 4 | Left out. The killbots are just killbots |
| What the autopilot is set to | Mission 6 | Its screen is dark, and Pip says it is for another day. If it is the broken device in mission 5, its panel shows only power and link light |
| `plates` (switch) label | Mission 7 | No label |
| `ap` (access point) label | Mission 8 | No label |
| `scanner` (terminal) label, numbers on packets | Mission 9 | Messages are drawn as plain envelopes |
| Rows that show an IP address (`server`, `ap`, `bots`) | Mission 9 | Row left out |
| `book` (lease log) label | Mission 10 | No label |
| Rows that show a MAC address | Mission 10 | Row left out |
| Vega's “What is...?” questions | One for each word taught up to this mission | Question left out |

If a player tries something that has no label yet, Pip says: “That is a job for another day.”

**Why LAN and WAN are split between two missions.** The box has both words on its case, as many real ones do. Teaching both in mission 1 would make five new words in three minutes. So in mission 1 the player only meets the LAN end, because that is where their cable goes. The WAN end is behind a small metal door, with the outside line running in behind it. In mission 2 the door hangs open because the line has come out, and the word is there to be read.

**In the code:** LAN and WAN are taught in missions 1 and 2, on the shuttle's gateway, and are on the cargo ship's router from mission 3. Once a word is on the floor or beside Earth it has a small **?**: point at it or press it, and it opens out to what it is short for. The gateway has one too, once both words are up: before Two Boxes it says the box joins the LAN on board to the WAN outside, and after it, “Modem: connects to the WAN. Router: connects to the LAN.”

## Who is where

The crew are robots. None of them is ever the culprit.

| | Job | Shuttle (1, 2) | Cargo ship (3 to 6) | Star Cruiser (7 to 15) |
| --- | --- | --- | --- | --- |
| **Patch** | The player | Yes | Yes | Yes |
| **Pip** | Patch's drone. Saves clues and gives hints | Flies beside Patch | Same | Same |
| **Spool** | Cables and repairs | On the right, below the cargo computer | Came over with Patch. In the cockpit, near the two boxes | Server bay |
| **Beacon** | Radio. In charge of the cargo ship | Only a voice: the call for help in mission 2 | In the cockpit, by the captain's chair. Hears the evidence in 5 and 6 | By the beds in the barracks |
| **Crumb** | Bomb disposal. Looks guilty, never is | No | Cargo bay, beside the crates | Ops deck |
| **Ledger** | Keeps the records | No | Cargo bay, counting crates | Vega's server bay |
| **Juno** | Commander of the Star Cruiser | No | Only a voice: says “clear to dock” at the end of 6 | Ops deck, at the ops table. Hears the evidence from 7 on |
| **Latch** | Security | No | No | Rec deck |
| **Vega** | The Star Cruiser's AI | No | No | On the bridge |
| **The killbots** | Cargo, and very polite about it | No | Standing in a row in the cargo bay | Standing in a row in the cargo bay |

- Beacon and Crumb come across to the Star Cruiser with the killbots, where Ledger is already aboard, so from mission 7 the whole squad is on one ship.
- Vega lives on the Star Cruiser only. On the two small ships, Spool and Pip explain the words.
- A mission can move somebody for its own story, as `places` does today.

**In the code** `STUFF` gives everybody's places on the Star Cruiser. A place says who is on board (`crew` in `PLACES`): only Spool on the shuttle, and on the cargo ship Beacon, Spool and Crumb, each only in the missions that need them. A mission’s `places` says who is there and where they stand.

## The three ships

### The shuttle

Agreed as design 7, and built. It is the room the old shuttle had, with one box in place of two.

| What | Where (game units) |
| --- | --- |
| Pilot computer | (2764, 1000), on the back wall at the left |
| **The gateway** (`box`) | (2925, 1000), on the back wall in the middle |
| Cargo computer | (3092, 1000), on the back wall at the right |
| A small folding table for Patch's laptop (`desk`) | (2898, 1112), on the floor below the gateway. Nobody can walk through it |
| Door to the airlock | At the left, shut |
| Cockpit window | At the right |
| Dish on the roof, and Earth outside | Top right |

- **The gateway** is a white box, with two aerials, like one at home. It has four sockets under the word LAN and one under the word WAN, with a line between them. Each socket has its own link light. Inside are a modem, a router and the Wi-Fi, but nobody says so until mission 3 (and mission 4 for the Wi-Fi). In 1 and 2 it is called “the box”.
- **Which socket is whose.** LAN 1 is the pilot computer, LAN 4 is the cargo computer, and LAN 2 and 3 are free. The laptop's table is straight below the two free ones, so its cable can go into either and not cross another. The design picture has the two computers in LAN 2 and 3. Move them to 1 and 4.
- **The line outside** goes from the WAN socket up through the roof to the dish. A dashed beam runs from the dish to Earth while the line is in.
- **Everything is drawn from what is plugged in.** Pull a cable and its light goes out at both ends. The beam goes out when the line is loose.
- **The whole room fits on the screen**, so the camera stays still.

### The cargo ship

Agreed as design 8, and built (`36-cargo-ship.js`). Three rooms in a line, so you walk straight through: airlock, cargo bay, cockpit.

| Room | What is in it |
| --- | --- |
| **Airlock**, at the back on the left | The shuttle, docked outside. Its door is shut on every mission: “Sealed. The shuttle is right outside.” There is no big red button here. Floating off into space is the Star Cruiser's joke |
| **Cargo bay**, in the middle | Crates, the five killbots in a row, and the cargo computer on the back wall near the cockpit door |
| **Cockpit**, at the front on the right | On the back wall, left to right: router, modem, autopilot. Then the captain's chair, the helm and the window |
| **Outside** | A small, weak engine on each side with a neon green plasma flare. The dish on the roof over the modem, and Earth. Not to be walked on |

**Its network**

| Socket on the router | Goes to |
| --- | --- |
| LAN 1 | Cargo computer |
| LAN 2 | Helm |
| LAN 3 | Autopilot |
| WAN | Modem, and from there the dish |
| No socket: by radio | The five killbots, Pip, and the tablet from mission 4 on. The Wi-Fi comes from the router itself |

- **There is no switch and no separate access point.** Three devices fill the router's three LAN sockets. That is the reason the Star Cruiser needs a switch, and mission 7 says so.
- The router's aerials are what the killbots listen to, and the killbot at the far end of the bay is a long way from them. Mission 4 is about that.
- The cargo ship's Wi-Fi is called **Cargo Ship**, and the name is printed on the front of the router. Mission 6 needs it there. Draw the sticker blank until mission 4.

**Places, in the units of the design picture** (1,700 wide and 1,010 high). They are starting points. Check that nobody is standing in front of something.

| Thing | Place |
| --- | --- |
| Airlock | x 388, y 408, 130 by 304 |
| Cargo bay | x 536, y 330, 610 by 460 |
| Cockpit | x 1164, y 330, 400 by 460, then the window |
| Doorways | x 527, y 590 to 700, and x 1155, y 590 to 720 |
| Cargo computer, router, modem, autopilot | (1040, 440), (1240, 440), (1366, 440), (1490, 440) |
| Helm, captain's chair | (1530, 730), (1440, 690) |
| Killbots, middle of the row | (846, 762), in cradles against the near wall. K-1 is furthest from the router, K-5 is nearest |
| Crates | x 560 to 842, y 420 to 504 |
| Engines | (740, 246) and (740, 874) |
| Dish, Earth | (1386, 268), (1590, 96) |
| Crew | Beacon (1370, 640), Spool (1240, 600), Crumb (900, 560), Ledger (690, 560) |
| Test bench, mission 5 only | (940, 440) |

**As built**

- It is the place `cargo` in `PLACES`, drawn on a canvas of its own. It sits on the same map as the other two, past the shuttle: every place in the table above is drawn at `CX` (3400) plus the place in the design picture.
- The four cables nest inside each other and never cross. The helm's cable is green and the autopilot's pink, the other way round from the design picture.
- When the whole ship fits on the screen at half size or more, the camera stays still. On a phone it follows the player.
- The engines glow faintly. The flares only grow while `S.flying` is set, which is for mission 6.
- There is no mask on the autopilot. Its screen is dark, and its label waits until mission 6.
- Its things have ids of their own (`crouter`, `cmodem`, `autopilot`, `chelm`, `cchair`, `kbots`, `seal`), so that the Star Cruiser's own router, modem and helm are left as they are.

### The Star Cruiser

The big ship that is in the game today. Its rooms, cables and devices stay as they are. [null-signal.md](null-signal.md#the-ship) describes it.

| What | In short |
| --- | --- |
| Its network | Modem, router and switch side by side in the server bay. Each device has its own cable to the switch. A separate access point in the cargo bay does the Wi-Fi |
| What changes | Its name on the screen, and nothing before mission 7 happens here any more |
| What it says on arrival | The welcome lines the crew had in Welcome Aboard fit mission 7, when Patch first comes on board. They are under [Mission 7](#mission-7-the-sorting-room) |

## The menus

Step 5 builds these. The agreed pictures are design 3 (Meet the crew) for the start page and design 4 (Flight path) for the ship page.

**Built in step 5.** The old title screen, which did everything on one page, is gone. `CLAUDE.md` says how the code fits together. Where the game differs from this section, the “In the code” notes say so.

### The start page: Meet the crew

A hangar with a big window, stars and Earth. Patch and Pip stand in the middle, with the six robots either side. Over them are the name of the game and one line that says what it is: “Fix the ships. Learn how the internet works.” There are three buttons and hardly any other text.

| Button | What it does |
| --- | --- |
| **Continue** | The big one. Under it, in small letters, the ship and the next mission: “Cargo ship: No Strings”. It opens the ship page with that mission picked, ready to play |
| **New game** | Opens the New game page |
| **Explore** | Shows the three ships. Pick one and walk round it, with no mission and nothing broken |

- **On a first visit** there is no save, so there is no Continue. New game takes the big place in the middle.
- **With more than one save**, the small letters under Continue say “Who is playing?”. It opens a short list with one big button for each save: the helmet in its colour, the name, and how many missions are done. Pick one and the ship page opens.
- **Explore needs no save.** With none, you walk round as Patch with Recruit words, and nothing is kept. Nothing done in Explore counts as progress. A ship that is not built yet is not offered.
- Tapping a crew member could make them say one line. Nice to have, not needed.

**In the code:** not built: the crew do not speak on the start page. From the start page, Explore first shows the three ships to pick from. Back from Explore goes to the ship page, or to the start page if there is no save.

### The New game page

One short page. It starts another save and never touches the ones that are there.

| On the page | What it does |
| --- | --- |
| **Name** | Says “Patch” already. If there is a Patch, it says “Patch 2”. Change it or leave it |
| **Recruit** | “Short words and more help.” Picked already |
| **Operator** | “More detail and less help.” |
| **Start** | Makes the save and opens the ship page |

- Recruit or Operator is asked here and nowhere else. A child who picked the wrong one can change it: the button at the top right of the ship page shows which it is and swaps it, and so does the menu inside a mission, as it does today.
- Each new save gets its own helmet and colour, so two saves look different without a question. Tapping the name on the ship page changes the name, helmet or colour.

**In the code:** a double tap on Start makes one save. Delete asks with “Keep it” picked, and “Delete it” smaller beside it.
- **There can be four saves.** With four, New game says: “That is four games, which is the most. Delete one to start another.” It opens the same list as Continue, with a Delete button on each save. Delete asks once more, says whose game it is and how many missions are done, and says it cannot be undone. Nothing is ever deleted by starting a new game.

### The ship page: Flight path

The journey is the menu. It is the same page for a new game and for one in progress. A new game has no ticks yet, and mission 1 is marked as next.

| Part | What is there |
| --- | --- |
| Top bar | Back, the name, “3 of 15 done”, **My words**, and the Recruit or Operator button |
| Middle | The three ships in a line from Earth, each bigger than the last, joined by a dashed path. Under each are its name and one small square for each mission: filled if done, outlined in orange if it is next |
| Below | The missions of the chosen ship, as numbered circles. A done one has a tick |
| Bottom | The name of the chosen mission, one short line about it, **Explore** (this ship) and a big **Play** |

- It opens on the ship with the next mission, with that mission picked.
- **Nothing is locked.** Any ship and any mission can be picked. “Next” is the first built mission, in number order, that this save has not cleared. If all are cleared, it is the last one, and Play says “Play again”.
- A mission that is not built has a dashed circle and says “Coming soon”, with no Play button. The count is out of 15 all the same.
- **My words** lists the words from every mission this save has cleared. With none yet: “None yet. Play a mission to find some.”
- Use shape as well as colour for done, next and coming soon.
- Touch, keyboard and phone must all work. On a phone the three ships still fit in a row, and the numbered circles wrap.

**In the code:** a done circle keeps its number and has a tick in its corner. Coming soon is written before the line, and Explore stays. Back to base from a mission opens the ship page on that mission, or on the next one if it was just won. The arrow keys go from one circle to the next, on to the next ship, and up to the ships.

**What moves or goes.** The long “What you will learn” text, the “How help works here” text and the shelf of unfound words go. Rank and XP stay on the win card. Best times stay in the save and on the win card.

**One short line for each mission.** These are on the ship page before a child has learned anything, so they keep to plain words and do not say what is wrong. That is why a few differ from the design pictures.

| # | Line |
| --- | --- |
| 1 | Plug in a cable. Say hello. |
| 2 | What is inside, and what is outside? |
| 3 | One box is now two. What does each do? |
| 4 | Talk to killbots by radio. |
| 5 | Find the broken part. |
| 6 | The ship will not fly itself. Why? |
| 7 | So many cables, so few sockets. |
| 8 | The killbots keep freezing. Why? |
| 9 | Every device has a number. |
| 10 | Numbers can run out. |
| 11 | Two devices keep dropping out. |
| 12 | Which door leads outside? |
| 13 | Somebody extra is on board. |
| 14 | Everything looks fine, but nothing loads. |
| 15 | Everything at once. |

The line for 14 was “Full bars, but nothing loads.”, but bars are taught in mission 4, so it uses plain words instead.

### Keeping old saves

Children have saves from the game as it is today. None may be lost.

- **The key in the browser's storage stays `suspect-packet-null-v1`.** So do the mission ids.
- **Today a save file always has exactly two players in `slots`**, whether or not anybody has used them, and anything else is thrown away when it loads. The new code must take one to four, and must still read the old two.
- **An old player nobody has used is not a save.** One with no XP, nothing cleared and the name it came with (“Operator 1” or “Operator 2”) is left out, so a child who has never played still gets a first visit. Keep any other, with its name, look, mode and XP as they were.
- **Cleared stays cleared.** Progress is kept by id, so it follows a mission to its new ship. Somebody who had finished old levels 1 to 4 finds 1, 3, 4 and 5 ticked, and Come In, Earth is next.
- **The count of words can go down by one or two**, because “internet” and “access point” are taught in different missions now. That is fine. Cleared missions must not go down.
- **An older copy of the page cannot read the new saves.** If one is left open in another tab, it could write over them. Before step 5 goes live, try it: open the old page, then the new one, then use the old one again.

**In the code:** the page also keeps a spare copy of the save, under `suspect-packet-null-v1-spare`. If an older page has written its two players over the save, the next load puts back the saves it did not know about and keeps what it added to the ones it did. A player nobody used is one named “Operator 1” or “Operator 2” with no XP and nothing cleared, and only in a save an older page wrote. The `saves` check covers every case in the list above.
- The `saves` and `title` checks cover this today. Add: no save at all, one, two, four, an old save with one unused player, an old save with both used, and one from before missions had ids.

## Null

Null is a hacker, so Null can change settings. Null cannot snap a cable, pull out a plug, spill a drink or run a microwave. Keeping to that makes the story teach something true: the first faults are ordinary ones, and the hacker arrives with the first mission about a setting.

That is now mission 6, not old level 7. Null is named and the mask is seen for the first time there.

| Mission | What Null does | What the player sees |
| --- | --- | --- |
| 1 to 3 | Nothing | Nothing |
| 4 | Leaves a trap nobody mentions | A network called `not_null` in the Wi-Fi list |
| 5 | Watches | After the win, one message from “unknown”: “nice cable.” |
| 6 | **First named.** Sets the autopilot to listen to `not_null` | “going somewhere?” Then, once the player has found it: “hi. i’m null. i changed one setting. took me four seconds.” |
| 7 | Watches | After the win: “so that is what a switch does. good to know.” |
| 8 | Watches | After the win: “mmm. popcorn.” |
| 9 | Swaps two lines in a list | “two numbers, swapped. you would not believe how easy that was.” |
| 10 | Sets tickets to last forever | “forever is a nice long time :)” |
| 11 | Steals an address, then cuts the lights | As built |
| 12 | Changes one setting on one laptop | “i didn’t break it. i just moved the door.” |
| 13 | Is found on the Wi-Fi and shut out | “fine. popcorn1 was a terrible password anyway.” |
| 14 | Nothing. Juno is sure it was Null | “wasn’t me. mine is down too. this is awful.” |
| 15 | Cuts the lights and changes a setting. The other fault is plain bad luck | “one of these is mine. guess which.” After the win: “ok. that was good. who taught you?” |

- **After mission 6 the messages are signed Null.** In the old plan the ones in 7 and 8 came from “unknown”, because Null had not been named yet. They still come after the win, and there is no red alert, because Null did nothing.
- Two threads run underneath for anyone who notices. In mission 8 the crew make the Wi-Fi password easy for film night, and in mission 13 that turns out to be how Null got in. Visitors from the same film night used up the tickets in mission 10.
- Null writes in lower case, is cheeky, and is never nasty to the player. The game's full name is “Suspect Packet: Null Signal”, so the name is no secret. Inside the missions, the name and the mask first appear in mission 6, apart from the network name in mission 4.

### Who is Null?

Decided: nobody ever finds out. Null is never explained or unmasked, in any mission, and no line should hint at an answer. Nobody asks how Null got on to the cargo ship, and nobody says. The finale keeps Null's last line as written: “ok. that was good. who taught you?” When a player asks Vega who Null is, the answer starts with “Unknown.”, and it stays that way.

## Every networking word, and where it is taught

“O” means only Operators see the word. A word in brackets is a plain word used before the real one. “Old” is where the game teaches it today.

| Word or command | In plain words | Mission | Old |
| --- | --- | --- | --- |
| network | Devices joined together so they can send each other messages | 1 | 1 |
| message | What devices send each other | 1 | 1 |
| connected | Joined to the network. Stolen Address also says “online” | 1 | 1 |
| Ethernet cable | The cable that carries messages. Not the one that brings electricity | 1 | 1 |
| link light | The little light that says the cable works and something is awake at the other end | 1 | 1 |
| LAN | Local Area Network. The small one, on board | 1 | 5 |
| WAN | Wide Area Network. The big one, outside | 2 | 5 |
| gateway | A modem and a router in one box. Named in mission 1, explained in 3, with its other name, ISP router | 1, 3 | |
| internet | Everybody's networks, joined together. “Earth” in the game | 2 | 2 |
| modem | Turns the line from outside into messages a cable can carry | 3 | 2 |
| router | Joins your own devices together and passes messages in and out | 3 | 2 |
| Wi-Fi | Messages carried by radio | 4 | 3 |
| signal, bars | How well the radio gets through | 4 | 3 |
| password (Wi-Fi) | Keeps strangers off, and scrambles what you send | 4 | 3 |
| swap test (known-good part) | Change one part for one you know works, and see if that fixes it | 5 | 4 |
| hardware | The parts you can touch | 5 | 4 |
| setting | Something you choose on a screen. You cannot see it by looking at the machine | 6 | 7 |
| switch | The sorting room. Sends each message down one cable only | 7 | 5 |
| hub | An older box that copies every message to every cable | 7 | 5 |
| interference (noise) | Other things making a racket on the same radio | 8 | 6 |
| access point | A box whose only job is to join Wi-Fi to the cables | 8 | 3 |
| 2.4 GHz and 5 GHz | Two sets of radio channels Wi-Fi can use | 8, O | 6 |
| IP address (house number) | The number that tells the network where to find a device | 9 | 7 |
| packet | A small piece of a message, with the address on the front | 9 | 7 |
| terminal, `help` | A screen where you type commands | 9 | 7 |
| `ping` | Calls an address to see if anything answers | 9 | 7 |
| reply, timed out | It answered. Nobody answered in time | 9 | 7 |
| ms | Thousandths of a second | 9 | 7 |
| `ping earth` | Calls outside. Much slower, because it is much further | 9 | 7 |
| server | A computer whose job is answering others. Vega runs on one | 9 | 7 |
| DHCP (ticket desk) | The part of the router that hands out addresses | 10, O | 8 |
| lease, lease log (ticket) | An address you borrow for a while, and the list of who has which | 10 | 8 |
| range | The run of numbers the router hands out from | 10 | 8 |
| set by hand, manual entry | Somebody typed the address in, so the log does not know about it | 10 | 8 |
| `arp-scan` | Makes every device that is awake say its number | 10 | 8 |
| MAC address | The name a device is given in the factory | 10 | 8 |
| 169.254 | The number a device makes up when nobody gives it one | 10, O | 8 |
| IP address conflict | Two devices with one address | 11 | 9 |
| `flag`, DUP | `flag` is made up for the game. DUP is short for duplicate | 11 | 9 |
| default gateway | The address of the way out | 12 | 10 |
| strong password | Long and hard to guess. Three random words | 13 | 11 |
| guest Wi-Fi | A separate Wi-Fi for visitors. Internet only | 13 | 11 |
| internet provider (ISP) | The company that runs the line outside | 14 | 12 |
| hop | One step of a message's journey | 14 | 12 |
| `traceroute` | Lists the hops, and shows where they stop | 14, O | 12 |

**LAN and WAN, word for word.** These are Vega's lines, from mission 2 on, and Spool's own words on the shuttle say the same thing:

> “LAN means Local Area Network. That is the small one, on board. WAN means Wide Area Network. That is the big one, outside.”

Vega answers on the Star Cruiser, so a child hears this from Spool first. Spool's “LAN or WAN?” button on the shuttle, and Vega's answer, both say exactly this.

**Words that trip people up.** “Reply” waits for mission 9, so until then say “answer”. Say “device” or “part” where you might say “hardware” before 5. “Setting” waits for 6. The name of the mission “Plug It In” is fine, and so is “packet” in the name of the game.

### What Stolen Address still has to fix

Nothing is left. These were mended when missions 9 and 10 were built: `ping earth` with no modem says “no reply”, a line under the scan says what DUP is short for, the router's panel says it has two numbers, one for each side, and the switch's panel says what a MAC address is. “Server bay” stays: it is the name of a room, and mission 9 explains servers.

---

# The shuttle missions

## Mission 1: First Hello

**State:** built. It was Welcome Aboard. **Id:** `welcome`. **Teaches:** network, Ethernet cable, link light, LAN. Also how to move, use things and read the Intel chat. **Length:** about 3 minutes. **Ship:** shuttle. **Nothing is faulty.**

Patch carries a laptop on to the shuttle, plugs it into the gateway, and sends Spool a hello on the pilot computer.

Welcome Aboard used to be on the big ship, with Juno at the helm and Vega to ask. It moved to the shuttle, and the plug panel, the carried laptop, the message along the cable and the speech bubble came with it.

**Setting the scene**

- Patch starts just inside the door at the left, facing right, carrying the laptop. Nothing is in reach.
- Spool is on the right, on the clear floor below the cargo computer, out of reach from the start. Pip is with Patch. The table below the gateway is empty, and its label is “Your table”.
- The pilot computer and the cargo computer are plugged in and lit. The WAN end of the gateway is behind its small metal door. Poke it: “That is a job for another day.”
- The beam to Earth is there, and nobody mentions it.

**Opening panel** (Spool's picture)

| | Recruit | Operator |
| --- | --- | --- |
| Heading | Welcome aboard, {name} | Welcome aboard, {name} |
| Spool | “I’m Spool. I look after the cables. Put your laptop on the table, plug it in, and send me a hello!” | “I’m Spool, and I look after the cables. Put that laptop on the table and join it to our network. Then send me a hello.” |
| Below | How to move, how to inspect | Same |
| Button | Let’s go | Let’s go |

When it closes, Pip says in the chat: “I’m Pip, your drone. Anything people tell you is kept here, in Intel.”

**To-do list**

| Step | Recruit | Operator |
| --- | --- | --- |
| 1 | Put your laptop on the table | Put your laptop on the table |
| 2 | Plug in two cables | Plug in both cables |
| 3 | Send Spool a hello | Send Spool a hello |

**Step 1. The table.** Walk to it and press “Put it down”. If nobody moves for 8 seconds, Pip says: “Tap the floor where you want to go. Arrow keys work too.”

**Step 2. Try it, then plug it in.**

1. **The laptop's screen.** A message is ready: “To: Spool. Hello!” The battery says 9%. Press “Send hello”, and it says **Not connected**. The next button is “Find the cables”. The battery matters: a laptop with no power would show nothing, and the point is that power and messages are separate things.
2. **The laptop's sockets.** As today: a power cable with a lightning mark, an Ethernet cable with an envelope, a round socket and a square one.
3. **The gateway.** New. The other end of the Ethernet cable, and a close-up of the gateway. Two LAN sockets are taken, two are free, and the WAN end is behind its door. Either free socket is right. A taken one: “That one is in use. Find an empty one.”

| | Recruit | Operator |
| --- | --- | --- |
| Wrong shape | That does not fit. Look at the shapes. | Wrong shape. Round goes to round, square goes to square. |
| Power goes in | That is the **power cable**. It brings electricity. The battery is filling up. | That is the **power cable**. It brings electricity and nothing else. |
| Ethernet goes into the laptop | That is an **Ethernet cable**. It carries messages. Now the other end needs somewhere to go. | That is an **Ethernet cable**. It carries messages. One end is in. The other end is loose, so there is still no light. |
| Over the gateway | This is the gateway. Every cable on board ends here. Find an empty socket. | This is the gateway. Every cable on board ends here. Any empty socket on this side will do. |
| The other end goes in | Click! Two lights came on. That is the **link light**. The cable works, and something is awake at the other end. | Click. The **link light** is on at both ends. Each end can feel something turned on at the other. |
| Then, pointing at the label | See the letters? **LAN** means **Local Area Network**. That is the small network, here on board. You are part of it now. | The label says **LAN**, for **Local Area Network**. Local means nearby: everything joined together on board. |

The link light is dark until both ends are in. With one end in, nobody is at the other end, and the loose end is drawn hanging from the laptop. Until the label has been read the sockets are called Socket 1 to 4, then LAN socket 1 to 4. The label on the sockets fills in when the second end goes in. When the panel closes, the LAN label appears on the floor, with a dashed orange line round the three devices and the box.

**Step 3. Send hello.** The panel closes and one bright envelope goes along the laptop's cable, through the gateway, and along the pilot computer's cable. Any tap skips it.

| | Recruit | Operator |
| --- | --- | --- |
| Pip, as it leaves | “There it goes, along the cable!” | “Along your cable, through the gateway, and along Spool’s cable.” |
| Spool | “Hello, {name}. Loud and clear.” | “Hello, {name}. Loud and clear. Welcome to the network.” |

**Crew lines**

| When | Recruit | Operator |
| --- | --- | --- |
| Spool, at the start | “You could just say hello. But I want to see it on my screen.” | “I know you are standing right there. Send it anyway. That is the test.” |
| Spool, “What is a network?” | “Devices joined together so they can send each other messages. We have a small one in here.” | Same |
| Spool, with cables in hand | “See a little light next to a plug? If it is on, that cable is alive.” | “First rule of fixing anything: look for the little light by the plug. No light? Start with the cable.” |
| Cargo computer | “This one keeps the list of what we carry. Today that is you and a laptop.” | Same |
| Door | “Sealed. There is nothing out there but space.” | Same |

**Win card**

| | Recruit | Operator |
| --- | --- | --- |
| Badge | First hello | First hello |
| What you learned | Your laptop joined a **network**: devices joined together so they can send each other messages. An **Ethernet cable** carried your hello. The small network on board is the **LAN**, which means Local Area Network. | A **network** is two or more devices joined so they can pass messages. The one on board is the **LAN**, the Local Area Network. The **link light** proves the cable reaches something that is turned on. It does not prove your hello arrived. Spool’s answer did that. |
| Own up | | The gateway did more than join two cables: it chose which cable to use. And at home the sockets may only have numbers, with no “LAN” at all. |
| Field mission | With a parent, look at the back of your TV or games console. Can you find a square socket like your laptop’s? Is a cable in it? Look, but do not unplug anything. | Same |

## Mission 2: Come In, Earth

**State:** built. **Id:** `orders`. **Teaches:** WAN, internet, and that the inside can work when the outside does not. **Length:** about 4 minutes. **Ship:** shuttle. **What is faulty:** the outside line has worked loose from the WAN socket. Nobody did it.

Patch is waiting for the next job. Nothing has come in all morning. Messages on board still arrive, and the one to Earth does not, so the trouble is on the WAN side and not the LAN side. Patch plugs the line back in, and what comes down it is the cargo ship's call for help.

**Setting the scene**

- Patch starts by the laptop table. The laptop is on it, plugged into LAN 2, and lit.
- Spool is on the right, below the cargo computer. Nothing is on the pilot computer's screen but “No new messages”.
- The small metal door on the gateway hangs open. The blue cable's plug lies on the floor below it. The WAN light is out, and so is the beam from the dish to Earth. The three LAN lights are on.
- The WAN label is blank until the player looks at the gateway.

**Opening panel** (Spool's picture)

| | Recruit | Operator |
| --- | --- | --- |
| Heading | No news | Very quiet out there |
| Spool | “Our next job should be here by now. Nothing has come in at all. Is it us, or is it them?” | “Earth sends us our jobs, and there has been nothing all morning. Either nobody needs us, or we cannot hear them. Find out which.” |
| Button | Let’s find out | Let’s find out |

**To-do list**

| Step | Recruit | Operator |
| --- | --- | --- |
| 1 | Send two messages from your laptop | Send a message on board, and one to Earth |
| 2 | Look at the gateway | Inspect the gateway |
| 3 | Plug the outside line back in | Plug the outside line back in |
| 4 | Read the new message | Read the new message |

**Step 1. Two messages.** The laptop has two buttons: “Message the cargo computer” and “Message Earth”. Each closes the panel and the envelope travels. It ends with a tick, or with a cross where it stopped.

| | Recruit | Operator |
| --- | --- | --- |
| Cargo computer | It arrived! Everything on board is fine. | Delivered. In one side of the gateway and out to the other computer. |
| Earth | It stopped at the gateway. It cannot get out. | No answer. It got as far as the gateway, and went no further. |

With both sent, two lines stay on the laptop: “Cargo computer ✓ arrives” and “Earth ✕ stops”. Then a guess, with nobody marked wrong: **“Where is the trouble?”** Answers: *On board* / *On the way out*. Spool: “Let’s have a look at the box.”

**Step 2. The gateway.** A close-up, with two halves. As the player opens it, both labels are there to read.

| | Recruit | Operator |
| --- | --- | --- |
| The LAN half, three lights on | **LAN** means **Local Area Network**. That is the small one, on board. All its lights are on. | **LAN**, **Local Area Network**: the small one, on board. Three cables, three lights. |
| The WAN half, light off | **WAN** means **Wide Area Network**. That is the big one, outside. Its light is off! | **WAN**, **Wide Area Network**: the big one, outside. One socket, no light, and no cable in it. |
| Spool, if they guessed “On the way out” | “You called it.” | “Called it.” |
| Spool, if not | “Surprised? Most people are.” | “Surprised? Most people are. That is why we test.” |

When the panel closes, the WAN label appears beside Earth, in blue.

**Step 3. Plug it in.** The gateway again, with the loose plug. Two sockets are empty: LAN 3 and WAN. The plug fits both, so the shape does not help this time. The player has to read the label.

| | Recruit | Operator |
| --- | --- | --- |
| Instruction | This is the line from outside. Where does it go? | The line from outside, and two empty sockets. It fits either one. Which? |
| LAN 3 | It fits, but nothing happens. LAN is for things on board. This line comes from outside. | It fits, and nothing lights up. LAN sockets are for your own devices. This line leads outside. |
| WAN | Click! The light is on. We can hear Earth again. | Click. Link light on, and the dish has its beam back. |

Then Spool: “It worked itself loose when we parked. Cables do that.” A wrong socket costs nothing and the plug can be moved at once.

**Step 4. The call.** One envelope comes down the beam from Earth, through the dish, into the WAN socket, through the gateway, and along a LAN cable to the laptop. The player watches it cross from the WAN side to the LAN side. Then the laptop shows it:

| | Recruit | Operator |
| --- | --- | --- |
| Message | “This is Beacon, on the cargo ship. We have broken down! We have five killbots on board and we are late. Can anybody help?” | “This is Beacon, on the cargo ship. We have broken down, with five killbots to deliver to the Star Cruiser. The network is in a mess and the ship will not fly. Can anybody help?” |
| Below | It has been waiting since breakfast. | It went to Earth first, and Earth sent it on to us. It has been waiting since breakfast. |
| Spool | “There is our next job. Hold on to something!” | “There is our next job. Strap in.” |
| Button | We’re on our way | We’re on our way |

Beacon's face is on the panel. Pressing the button wins the mission. The stars outside the window start to stream past. With reduced motion they do not.

**On replay** one of three short messages from Earth came in first, and the panel is headed “Two messages for you”. The fault is the same.

**Crew lines**

| When | Recruit | Operator |
| --- | --- | --- |
| Spool, step 1 | “Send one to the cargo computer and one to Earth. Watch where they go.” | “Two messages. One stays on board and one goes outside. That tells us which side to look at.” |
| Spool, step 2 | “One of those lights is off. Which one?” | “Never mind the cable yet. Read the lights.” |
| Spool, “LAN or WAN?” (a button once the box has been seen) | “LAN means Local Area Network. That is the small one, on board. WAN means Wide Area Network. That is the big one, outside.” | Same |
| Pilot computer | “No new messages.” | Same |

**Win card**

| | Recruit | Operator |
| --- | --- | --- |
| Badge | Line open | Line open |
| What you learned | The **LAN** is the small network on board. The **WAN** is the big one outside. The LAN kept working when the WAN was cut off. The biggest one of all is the **internet**: everybody’s networks, joined together. | The **LAN** (Local Area Network) is yours. The **WAN** (Wide Area Network) is everything past the box. They can fail separately, so test both. The **internet** is everybody’s networks joined together, and the WAN socket is your way to it. |
| Own up | | At home the socket for the outside line may say WAN, Internet, DSL or Line. It is often a different shape from the others, so it cannot go in the wrong hole. |
| Field mission | With a parent, look at the back of your internet box, which may be called a gateway. Can you find the word LAN, or a row of numbers? Which socket goes outside? Look, but do not unplug: someone may be using it. | Same |

**How it is built**

- `S.ports` and `boxLinks()` decide which lights are on and `boxTrip()` how far a message gets. The wrong socket is real state too: the plug is drawn where the player put it.
- The plug panel is `socketPanel()`, shared with mission 1.
- The message from Earth is `follow()` along the beam, the dish's cable and the laptop's.
- A LAN cable is never the loose one: the mission would teach the opposite of its name.

---

# The cargo ship missions

All four happen on the cargo ship, with the shuttle docked at the back. Beacon, Spool and Crumb come aboard, each only where they have a part. See [Who is where](#who-is-where) and [The cargo ship](#the-cargo-ship).

## Mission 3: Two Boxes

**State:** built on the cargo ship. **Id:** `boxes`. **Teaches:** modem, router. Also: change one thing, then test. **Length:** about 5 minutes. **Nothing is faulty.**

On the shuttle one box did everything. Here the same jobs are split between two. The player turns each one off and sees what stops.

It works on the cargo ship because every cable ends at the router. Turn the router off and everything on board stops. On the Star Cruiser it would not work: the switch is a separate box there, so devices can still talk to each other with the router off.

**Opening panel** (Beacon's picture)

| | Recruit | Operator |
| --- | --- | --- |
| Heading | All aboard | Two days adrift |
| Beacon | “I’m Beacon. You came! We have been stuck here for two days. Can you check our network? Spool is beside the two boxes.” | “I’m Beacon, and this is my ship. We have been drifting for two days. Before I trust it to fly, I want the network checked. Start with the two boxes in the cockpit.” |
| Button | Let’s test it | Start the check |

**To-do list**

| Step | Recruit | Operator |
| --- | --- | --- |
| 1 | Look at the two boxes | Inspect the router and the modem |
| 2 | Send two messages from the helm | Send a message on board, and one to Earth |
| 3 | Turn the modem off and test | Test with the modem off |
| 4 | Turn the router off and test | Test with the router off |
| 5 | Answer three calls for help | Answer three calls for help |

**Step 1. The two boxes.** Recruits see “Box 1” and “Box 2” until they have looked at each one.

| | Recruit | Operator |
| --- | --- | --- |
| Router | This is the **router**. Everything on board plugs in here, and it passes messages between them. A message for Earth goes out of the WAN socket. | This is the **router**. Your own devices plug into the LAN sockets. It works out which way each message needs to go, and sends the ones for outside through the WAN socket. |
| Modem | This is the **modem**. The line to Earth comes in here. It turns what arrives into messages a cable can carry. | This is the **modem**, a translator. It turns what comes down the outside line into messages a cable can carry, and back again. |
| Under the modem | At home the line comes in from the street. | At home the line is fibre, cable or phone wire from the street. |
| When both are seen | Spool: “The shuttle’s gateway is both of these in one. Some call it an ISP router, or just the router.” | Same |

**Step 2. Two messages.** From the helm to the cargo computer, and to Earth. Both arrive. The chart appears with its first row filled in.

| Message to | Cargo computer | Earth |
| --- | --- | --- |
| Everything on | ✓ arrives | ✓ arrives |
| Modem off | ✓ arrives | ✕ stops at the router |
| Router off | ✕ never leaves | ✕ never leaves |

Every cell is written down from what the envelope really did. Nothing is filled in by hand.

**Step 3. Modem off.** Turn it off, then guess: “The modem is off. What will still arrive?” *Both messages / Only the one to the cargo computer / Neither.* Nobody is marked wrong. Send both again. The one on board arrives: “Messages on board do not need the modem.” (Operator: “That is the LAN, and nothing on it has changed.”)

**Step 4. Router off.** The modem comes back on by itself, so only one thing has changed. Same question, same two tests. Nothing arrives: “Everything plugs into the router, and the router is off.” (Operator: “Look at the link lights. Everything on the LAN has lost its own.”)

**Step 5. Three calls for help.** At Spool, with a curtain across the back wall while Spool breaks something. For call C the cargo computer's cable is pulled out, and hangs loose until the call is answered. Three big buttons: **Router**, **Modem**, **One device’s cable**.

| Call | Recruit | Operator | Answer |
| --- | --- | --- | --- |
| A | “We can message each other. We cannot reach Earth.” | “We can message each other, but none of us can reach Earth. One of the boxes has no lights.” | Modem |
| B | “Nothing works. Not Earth. Not each other.” | “Nothing gets through, on board or out. All our link lights are off.” | Router |
| C | “I’m stuck! Everyone else is fine.” | “The cargo computer cannot reach anything. The helm can still reach Earth.” | One device’s cable |

The replies to right and wrong picks say “the helm”. The autopilot is plugged into LAN 3 and dark: “Asleep. That is a job for another day.”

**Crew lines**

| Who | Recruit | Operator |
| --- | --- | --- |
| Spool | “Turn it off, then send both messages again.” | “Change one thing, then test. Never two things at once.” |
| Beacon | “I listen to space all day. At the moment it is very good at being quiet.” | “If the line to Earth works, somebody will tell us how late we are. I am in two minds about it.” |
| Crumb | “I did not touch the boxes. I looked at them. From quite close.” | Same |
| Ledger | “Twelve crates. Five killbots. One of you. I am keeping a list.” | “Twelve crates, five killbots, two visitors. It all adds up, which is more than I can say for the ship.” |

**Win card**

| | Recruit | Operator |
| --- | --- | --- |
| Badge | Two boxes | Two boxes |
| What you learned | The **router** joins your own devices together and passes messages in and out. The **modem** joins them to the line outside. In many homes one box does both jobs: a **gateway**, also called an **ISP router**, or just “the router”. | The **router** joins your own devices together and decides which messages go outside. The **modem** translates for the outside line. In many homes one box does both jobs. |
| Own up | | A home router has more than one machine inside it. The row of LAN sockets is a machine of its own, and mission 7 is about it. |
| Field mission | With a parent, find where the internet comes into your home. Is it one box or two? Look, but do not unplug: someone may be using it. | Same |

## Mission 4: No Strings

**State:** built on the cargo ship. **Id:** `strings`. **Teaches:** Wi-Fi, signal, Wi-Fi password, and that Wi-Fi is not the internet. **Length:** about 6 minutes. **What is faulty:** nothing is broken. One killbot is too far away.

The killbots have no cables, because robots that roll about cannot have one. They listen by radio. Patch gets a tablet, joins the Wi-Fi, and finds out why the killbot at the far end is so hard to reach.

**Setting the scene**

- Patch starts in the cargo bay, near the cockpit door. Beacon is in the cockpit. Crumb is by the cargo computer. Spool is near the router.
- Every thing that carries messages is labelled except the autopilot.

**Opening panel** (Beacon's picture)

| | Recruit | Operator |
| --- | --- | --- |
| Heading | Roll call | Something without strings |
| Beacon | “I’m Beacon. I need to know all five killbots are awake. They have no cables! Come and get a tablet.” | “I’m Beacon. Somebody has to call the roll before we fly, and not one of those killbots has a cable. Come to the cockpit. I have a tablet for you.” |
| Button | On my way | On my way |

**To-do list**

| Step | Recruit | Operator |
| --- | --- | --- |
| 1 | Get the tablet from Beacon | Collect the tablet from Beacon |
| 2 | Join the ship’s Wi-Fi | Join the ship’s Wi-Fi |
| 3 | Walk to the far killbot. Watch the bars | Walk to K-1 and watch the signal |
| 4 | Call the roll | Call the roll |
| 5 | Choose: cable or Wi-Fi? | Choose cable or Wi-Fi for three devices |
| 6 | Unplug the modem. Send two messages | Unplug the modem and test |
| 7 | Plug the modem back in. Quick! | Plug the modem back in |

**Step 1. The tablet.** Seen from all sides, it has no square socket. Operator: “It talks by radio, and the two aerials on the router listen.”

**Step 2. Join the Wi-Fi.** Beside Beacon the list shows Cargo Ship (locked, 4 bars), `not_null` (no lock, 4 bars: Null's radio is loud, and mission 6 needs it to be) and K3 karaoke (locked, 2 bars). Picking a wrong one says why not. The name Cargo Ship is also printed on the front of the router, and Beacon points it out.

| | Recruit | Operator |
| --- | --- | --- |
| Connected | **Connected!** The router has a radio inside it. It hears your tablet, and passes your messages on. | **Connected.** This router has a radio as well as sockets, like most home ones. The password also scrambles what you send, so anyone without it hears nonsense. |
| LAN | You are on the **LAN** now, and you have no cable at all. | No cable, and still on the **LAN**. A LAN is everything joined together on board, by cable or by radio. |

**Step 3. Walk and watch the bars.**

| Where | Bars | Recruit | Operator |
| --- | --- | --- | --- |
| Cockpit | 4 | “Four bars. Loud and clear.” | “Four bars. Nothing in the way.” |
| Bay, near the cockpit door | 3 | Pip says nothing | Pip says nothing |
| Bay, middle | 2 | “Two bars. It is getting quieter.” | “Two bars. One steel wall, and a longer walk.” |
| Far end, beside K-1 | 1 | “One bar. Only just.” | “One bar. Messages still get through, but some have to be sent twice.” |

At K-1 the signal check shows the last reading at each of the four places side by side: “The **signal** fades as you walk away. Walls make it worse.”

**Step 4. Roll call.** New. The tablet has one button, “Call the roll”. One wave goes out from the router, and the killbots answer in turn: K-5, K-4, K-3 and K-2 straight away. K-1 does not. The tablet tries again by itself, and half an answer comes back: “...ere!” The player then chooses what would help. Nobody is marked wrong.

| Answer | Both modes |
| --- | --- |
| Shout louder | K-1: “I heard THAT. The radio did not.” |
| Turn the lights on | “Radio does not mind the dark.” |
| Bring K-1 closer | K-1 shuffles along to the near end of the row, beside K-5. Its bars go from one to three. “Here! I have been here the whole time.” |

This is real state: K-1 moves, and its bars come from the same sum as the tablet's. It stays there until the mission ends.

**Step 5. Cable or Wi-Fi?** Opens by itself after the roll call.

| Device | Pick | Both modes |
| --- | --- | --- |
| Helm | Cable ✓ | “Good choice. It never moves, so give it the steady one.” |
| | Wi-Fi | “That would work. But it never moves, and a cable is steadier. Try the cable.” |
| Tablet | Wi-Fi ✓ | “Good choice. It goes where you go.” |
| | Cable | “There is no socket for one. Have another look.” |
| Pip | Wi-Fi ✓ | Pip: “Thank you. I like flying.” |
| | Cable | Pip: “I got as far as the door. Then I ran out of cable.” |

**Steps 6 and 7. The modem.** The modem is in the cockpit. The question is “The modem is unplugged. Can your tablet still reach the cargo computer?” The message to the cargo computer goes by radio to the router, then by cable, and arrives. Crumb: “Got it! I have hardly touched it.” The one to Earth stops at the router.

| When both are sent | |
| --- | --- |
| Recruit | So **Wi-Fi is not the internet**. Wi-Fi joins you to the ship. The modem joins the ship to Earth. |
| Operator | So **Wi-Fi is not the internet**. Even four bars only tell you about the radio between you and the router. |

Beacon: “Now plug it back in before Earth notices. Quick!” Plugging it in wins.

**Crew lines**

| Who | Recruit | Operator |
| --- | --- | --- |
| Beacon | “Watch the bars as you walk. I can still hear you. Just about.” | “Distance and steel. Those are the two things that eat a radio signal.” |
| Spool | “No cable? At all? I need to sit down.” | “Radio. Fine. But when it fades, you will come back to me and my cables.” |
| Ledger | “One tablet, borrowed. I would like it back with no jam on it.” | “One tablet, signed out to {name}. I do not have a column for sticky fingerprints.” |
| Crumb | “I am guarding the cargo computer. Nobody has touched it. I have touched it a bit.” | Same |
| Killbots | “K-1 is at the back. K-1 is always at the back.” | Same |

**Win card**

| | Recruit | Operator |
| --- | --- | --- |
| Badge | No strings | No strings |
| What you learned | **Wi-Fi** carries messages by radio. Cables are steady but stay put. Wi-Fi roams but fades. And **Wi-Fi is not the internet**. | **Wi-Fi** is radio between your device and the router. After that it is cables. It fades with distance and walls, and it can work perfectly with no internet at all. |
| Own up | At home, most chat apps go out to the internet and back, even to reach the next room. | Our signal fades in a straight line. Real Wi-Fi drops quickly at first, then slowly. Our messenger goes straight to the cargo computer. Most chat apps go out to the internet and back, so they would stop too. |
| Field mission | With a parent, stand by your internet box and look at the Wi-Fi bars on a phone. Now walk to the furthest room. Where do they drop? What is in the way? | Same |

**As built**

- `signal()` asks the place for its radio and its walls. On the cargo ship it is `100 − 0.09 × distance to the router − 17 × walls`, with no walls in the cockpit, one in the bay and two in the airlock. That gives four bars beside Beacon, three by the cockpit door, two in the middle of the bay, one beside K-1 and none in the airlock.
- With no signal at all, in the airlock, a message from the tablet goes nowhere, and the tablet says so. It is not written down as a test.
- A tap on the killbots during the walk takes the player all the way to K-1, then the signal check opens.
- K-1 is drawn on its own, and `S.k1` says how far along the row it is.
- The three networks are in `CARGO_NETS`, which mission 6 uses too. `not_null` comes from just outside the nose with a power of 140 and one wall, so it has four bars all over the cockpit and none at the far end of the bay.

## Mission 5: Plug It In

**State:** built on the cargo ship. **Id:** `plug`. **Teaches:** finding a fault by swapping one part at a time. **New words:** swap test, hardware. **Length:** about 6 minutes. **What is faulty:** a cable that looks perfect. A wire has snapped inside. Nobody broke it. Old cables do that.

The first mystery: one clue proves it.

**Story, first time.** The cargo computer says “Not connected”. Its list says what is in every crate, and Ledger will not let the ship move until somebody has read it.

| Opening panel (Spool's picture) | Recruit | Operator |
| --- | --- | --- |
| Heading | The missing list | What is in the box? |
| Spool | “I’m Spool. The cargo computer has gone quiet, so nobody knows what is in the crates. One part is broken. Let’s find out which!” | “I’m Spool. The cargo computer has dropped off the network, and one of those crates is ticking. One part is broken. I want to know which, not which might be.” |

The ticking is a crate of alarm clocks. Crumb, after the win: “I KNEW it was clocks.”

**Suspects.** The cargo computer, its Ethernet cable, and its socket on the router.

**What the player does**

1. **Opening panel,** with “Remind me”: network, Ethernet cable, link light, router.
2. **Look.** The cargo computer has power but no link light. Its cable, under a magnifying glass: “No cuts, no kinks. Looks fine.” Its socket on the router is clean, with its light off. Looking proves nothing, and that is the point. This step can be skipped.
3. **Test.** Spool's test bench, in the cargo bay. Three slots: device, cable, socket. Each holds the old part, marked “?”, or a spare marked “✓”. Swap parts, then press **Plug it in** and watch the link light.
4. **Prove it.** One clue to Beacon. A wrong call costs a badge, not progress. A clue that proves nothing costs nothing: “It looks fine? Then why did you pick it? Show me a test.”
5. **Mend it.** The same three slots. Only the broken part stays changed.

| Parts changed | Light | What Spool says (Recruit) | Clue saved |
| --- | --- | --- | --- |
| None | Off | “This is how we found it. No light.” | None |
| One, not the broken one | Off | “No light. So it is not the cargo computer. Put it back, then try another part.” | It is not that part |
| Only the broken one | On | “The light is on! And you changed only one part. So now you know which one.” | **Proof** |
| Two, with the broken one | On | “Good! Which one was it? You changed two parts. Put one back, and plug it in again.” | None |
| Two, without the broken one | Off | “Two good parts, and still no light. So it has to be the old one.” | **Proof** |
| All three | On | “Three good parts. Of course it works! Put the old ones back, one at a time.” | None |

**The rest**

- **False leads.** Crumb was seen near the cable: “I know how this looks. I drove past that cable. I did not drive over it.” Operators get one more. Ledger: “That is the oldest socket on the router. I have the receipt.”
- **Hints (Recruit).** Change one part at a time, and watch the light. Then: try changing only the cable.
- **Crew.** Beacon: “I hear plenty from the crates. Nothing from the computer.” (Operator: “Bring me one test I can believe. I do not need a theory.”)
- **Win card.** The badge is “Fault found”. “You changed one part at a time for one you knew worked. That is a **swap test**. The computer, the cable and the socket are **hardware**: the parts you can touch.”
- **Own up.** Some broken cables still light the link light, but messages go missing on the way. Really you carry the spares to the fault, not the parts to a bench. And with a bad socket you would normally just use another one, if one was free.
- **After the win.** One message from “unknown”: “nice cable.” Nobody says who it is.
- **Field mission.** With a parent, find something at home that could be fixed by swapping one part. A torch with a flat battery will do.
- **On replay.** The bad part is any of the three, on any of the three devices with a cable. Each device needs a story of its own. Helm: “Nobody can steer.” Autopilot: “Its link light is out. It is asleep most of the time, but it should at least have a light.” If the device itself is broken, it gets a new part, not a replacement. If the socket is the broken part, the Operator's extra false lead is Spool: “Somebody moved that machine yesterday. I do not like it when things get moved.” The last message names the part: “nice socket.”

**As built.** A mission's `judge` says who hears the evidence, here Beacon. The test bench is at (930, 440) in the bay, with Spool beside it, and the device that works is the laptop from the shuttle. A stretch of each device's cable lies on the floor, where it can be looked at. Mission 6 can use `judge` too.

## Mission 6: Autopilot Offline

**State:** built on the cargo ship. **Id:** `autopilot`. **Teaches:** a setting can be wrong when every part is fine. **New word:** setting. **Length:** about 6 minutes. **What is faulty:** the autopilot is set to listen to the wrong Wi-Fi. Null changed it.

Null's first real move, and the first mission where swapping parts cannot help. Everything the player can touch works. The link lights are all on. The ship still will not go.

**Story.** The cargo ship is ready to fly to the Star Cruiser. Patch presses Go at the helm, and nothing happens.

**How the autopilot works.** It can take its orders from one place at a time, and a setting says which: the cable from the router, or a Wi-Fi network. It should be the cable. Null has set it to a Wi-Fi called `not_null`. So orders arrive at its socket, and it is not listening there. Its link light is still on, because a link light only says that the cable is alive.

**Setting the scene**

- Patch starts in the cockpit, near the door. Beacon is by the captain's chair, Spool by the router, Crumb and Ledger in the bay.
- The engines glow faintly. The autopilot's screen says “Waiting for orders”. No mask and no pink anywhere until the setting has been found.
- The helm has a big **Go** button. The name “Cargo Ship” is on a sticker on the router.

**Opening panel** (Beacon's picture), with “Remind me”: router, link light, Wi-Fi, swap test

| | Recruit | Operator |
| --- | --- | --- |
| Heading | Ready to go | Ready when it is |
| Beacon | “I’m Beacon. Five killbots, all packed. The Star Cruiser is waiting. Press Go at the helm!” | “I’m Beacon. The engines are warm, the crates are tied down, and we are two days late. Press Go at the helm and the autopilot will do the rest.” |
| Button | Let’s fly | Let’s fly |

**To-do list**

| Step | Both modes |
| --- | --- |
| 1 | Press Go at the helm, in the cockpit |
| 2 | Find out why the autopilot will not fly (Recruit: “The helm, the autopilot and Spool are all in the cockpit”) |
| 3 | Tell Beacon, at the captain’s chair |
| 4 | Put it right |
| 5 | Press Go |

**Step 1. Go.** One envelope goes from the helm along its cable to the router, and along the autopilot's cable to the autopilot. It gets there, and sits at the socket. The screen still says “Waiting for orders”. Then the red alert starts, and the first message from Null arrives, with the mask: “going somewhere?”

Beacon: “Who is *that*?” Nobody answers.

**Step 2. Find out.** Three tests, in any order. Each saves a clue.

| Test | What happens | Clue |
| --- | --- | --- |
| **The helm:** send a message to the cargo computer | It arrives. The helm and the router are working | “Helm: its message reached the cargo computer.” |
| **The cable:** ask Spool to swap the autopilot's cable for a new one | The link light goes off, then on again. Press Go, and still nothing | “Cable: a new one made no difference.” |
| **The autopilot:** open its screen | A short list of what it is set to. Tap the line that looks wrong | “Autopilot: listening to a Wi-Fi called not_null. Ours is called Cargo Ship.” **Proof** |

**The autopilot's screen**

| Line | Says | Tap it |
| --- | --- | --- |
| Power | On | “That is fine.” |
| Link light | On | “The cable is alive. Something is awake at the other end.” |
| Flying to | Star Cruiser | “That is where we want to go.” |
| Speed (Operator only) | Slow | “Cargo ships are slow. That is normal.” |
| Signal | Four bars | “A strong signal. But who from?” Saves a clue: “Autopilot: four bars.” It proves nothing on its own |
| Listening to | Wi-Fi: `not_null` | **This is the one** |

The player can compare it with the sticker on the router. When they tap the right line:

| Recruit | Operator |
| --- | --- |
| That is not our Wi-Fi! Every part works. Somebody changed a **setting**. A setting is something you choose on a screen. You cannot see it by looking at the cable. | Every part works, and it is still wrong. What is wrong is a **setting**: something chosen on a screen. A swap test would never find it. |

Then Null: “hi. i’m null. i changed one setting. took me four seconds.”

**Step 3. Prove it.** One clue to Beacon.

| | First time |
| --- | --- |
| Beacon asks | “What is stopping the autopilot?” |
| Suspects | The autopilot's cable, the router, the autopilot's setting. Operators also have the helm |
| False lead | Crumb: “I bumped that cable yesterday. Gently. It was like that when I bumped it.” The link light is on, and a new cable changes nothing |
| Operator's extra | Ledger: “The helm is the oldest thing on this ship. I would start there.” It sends messages perfectly well |
| A weak clue | Four bars: “Four bars from whom?” |
| Wrong call: the cable | “Spool put a new one in. Did that help?” |
| Wrong call: the router | “The cargo computer heard us. That went through the router.” |
| Wrong call: the helm | “The cargo computer got its message. The helm sent it.” |
| Solved | “Null told the autopilot to listen to a Wi-Fi called not_null. Our orders went down the cable, and it was not listening.” |

**Step 4. Put it right.** The setting again, as a list to choose from:

| Choice | What happens |
| --- | --- |
| Cable from the router | Right. “It can hear us!” |
| Wi-Fi: Cargo Ship | Also right, because it is our network. Spool: “That works too. But it never moves, so I would use the cable.” |
| Wi-Fi: `not_null` | “That is Null’s choice. Not ours.” |
| Wi-Fi: K3 karaoke | “It can hear killbot 3 singing. It cannot hear you.” |

**Step 5. Fly.** The red alert stops. Patch presses Go. This time the envelope is taken in, or goes the last part by radio if that is what the player chose. The engines grow from a faint glow to full neon green, the stars start to move, and the Star Cruiser comes into view in the window. With reduced motion, the Star Cruiser is simply there.

Juno, on the radio: “Cargo ship, this is Commander Juno on the Star Cruiser. You are clear to dock. Bring my killbots.” Crumb, quietly: “*My* killbots, they said.”

**Crew lines**

| Who | Recruit | Operator |
| --- | --- | --- |
| Beacon | “It worked before. Then it stopped. Nobody dropped it.” | “Nothing is broken, and nothing works. I find that very annoying.” |
| Spool | “Want a new cable on it? Ask me. Then press Go and see.” | “I can swap the cable for you. If the light is already on, I know what I would bet.” |
| Crumb | The false lead | The false lead |
| Ledger | “I wrote down every part of that autopilot. Nobody asked me to write down the settings.” | The extra false lead |

Ledger's Recruit line says “settings”, so it only shows after the word has been taught. Before that: “I wrote down every part on this ship. They are all still here.”

**Win card**

| | Recruit | Operator |
| --- | --- | --- |
| Badge | Back on course | Back on course |
| What you learned | Every part worked, but a **setting** was wrong. The autopilot was listening to somebody else’s Wi-Fi. A strong signal does not mean it is the right one. | When every part passes, look at the **settings**. The bars only tell you how strong a network is. They do not tell you whose it is. |
| Own up | Really, most machines with a cable and Wi-Fi use the cable without being told. | Most machines with both use the cable by themselves. A real autopilot would also check who an order came from before doing it. And joining a network with no password is never a good idea, for a ship or a phone. |
| Field mission | With a parent, look at the name of the Wi-Fi your tablet or TV has joined. Is it yours? | Same |
| Last line, from Null | “fine. fly. i will find something else to press.” | Same |

**Hints (Recruit).** The order got there, so the cable is fine. Is the autopilot listening? Then: read the name on the router, and the name on the autopilot.

**On replay.** The wrong setting is on the autopilot or on the helm, which also has one saying how it sends its orders. If it is the helm, its envelope goes out by radio and off the ship, and the autopilot never hears a thing. Add “the helm's setting” to the suspects on replay, and take the helm itself out. The wrong network is `not_null` or K3 karaoke. Every line of text must still be true.

**To build**

- `hacked: true`, so it gets the red alert and Null in the debrief. `TAUGHT.null` becomes 6, and so does `TAUGHT.setting`.
- The red alert starts after step 1, not when the mission opens.
- One function that says whether an order arrives and whether it is heard, from the cables and the settings. The helm, the autopilot, the envelope and the ending all ask it.
- Flying: the engines, the stars and the Star Cruiser in the window.
- The debrief with Beacon, from mission 5.

**As built**

- `order(to)` in the mission is the one function. From the helm's setting, the autopilot's setting and `cargoLinks()` it gives the way an order goes, whether it arrives and whether it is heard. Go, the helm's test, the screens and the flight all ask it.
- Both the helm and the autopilot have a screen, every time. Before the first Go the autopilot is asleep and says to press Go first, so the setting cannot be found before the alert.
- The helm's test and its screen appear on the helm after the first Go, so that step 1 has one button.
- Null's first message, “going somewhere?”, is signed “???” in the chat, with the mask. The name comes with “hi. i’m null.”
- The signal on a screen is worked out by `signal()`, so it is four bars for `not_null` and one for K3 karaoke. With one bar the line says “One bar. And who from?”, and the Recruit win card says “The bars do not say whose Wi-Fi it is” in place of the line about a strong signal.
- On replay the suspects are the autopilot's cable, the router and both settings, in both modes. The other setting's alibi and the router's are worked out from the case: with the helm's setting wrong, the order never reaches the router.
- Spool swaps the cable only when asked, and only after the first Go. The cable keeps its colour.
- While it flies, the view reaches further forward and the Star Cruiser comes in from ahead of the nose, facing the cargo ship, rather than in the window, which is too small to see it in. Juno's call and Crumb's line are a panel with a Dock button, as well as in the chat.

**Step 6a, missions 7 and 8** (built)

- A mission can move a thing on the big ship by giving its id again in `things()`, and lay cables of its own with `cables()` and `via()`. Everything goes back where it was for the next mission.
- Null only watches in both: no alert, and the last line of the win card is signed Null.
- The ship's own switch panel and hub say “message” until mission 9 and leave out addresses, and the MAC note waits for mission 10.

**Step 6b, missions 9 and 10** (built)

- Every result comes from `S.c.addr` (who really has which number). `S.labels` is only what the list claims, and the star map follows the number: nothing says by hand where it lands.
- The packets on the floor carry the real numbers, so somebody who watches them can see a packet for .20 go to the games console.
- The text never says a mission's number, because one may be added before these. Nor does it say how Null got aboard, or what Null is.

---

# The Star Cruiser missions

Each of these has a debrief at the ops table with Juno, as Stolen Address does. Missions 7 and 8 need one clue, and 9 to 14 need two. “On replay” is what changes. The first play is always the version described.

**Where to find what today's game already has:** the sorting puzzle and the hub are in `61-switch.js` and `72-modem-hub.js`, the terminal is in `60-terminal.js`, and a debrief with two culprits is in `tests/two-faults.js`.

## Mission 7: The Sorting Room

**New:** why a big network needs a switch, what a switch does, and asking what the broken things share. **Place:** the rec deck and the server bay. **Crew:** Spool and Latch. Patch's first time on board the Star Cruiser.

- **Settled.** The games console has a cable for this mission, into the small switch, and so do the wall screen and the field laptop, which sits on the rec deck for games night.
- **On arrival.** The crew use the welcome lines Welcome Aboard had on the big ship, before it moved to the shuttle. Juno, if you try the captain's chair: “That is my chair.”

  | Who | Recruit | Operator |
  | --- | --- | --- |
  | Juno | You found me. Now do it the clever way. Go to your desk and send me a hello. | You walked all the way here to say hello? The network is quicker. Desk. Laptop. Hello. |
  | Ledger | {name}. Barracks. One laptop. You are now officially on my list. | One laptop, two cables, one {name}. I like it when things add up. |
  | Latch | New face. I have my eye on you. | Four minutes aboard and you are already carrying our equipment. Noted. |
  | Beacon | You made it! Your desk is at the far left. | Nearly there. Desk at the far left. Two cables behind it. |
  | Crumb | I did not scratch that laptop. It came like that. | If anything here is broken, it was like that when I got here. |
  | Vega | Welcome aboard, {name}. I am Vega, the ship’s AI. Ask me anything. Except about the airlock. | Same |

  In the game they are changed to fit games night: Patch comes across from the shuttle dock, and nobody sends anybody to a desk.
- **Why a switch?** A short first puzzle, with Spool in the server bay. Spool has the cargo ship's router on the bench, with three LAN sockets, and a whole armful of cables to plug in. After three there is nowhere to put the next one. “A router only has a few sockets. So we use one of these.” The switch has a socket for everybody, and one cable from it goes to the router.
- **Symptom.** It is games night, and the whole rec deck goes quiet at the same moment: wall screen, games console, and the field laptop somebody borrowed. Every other room is fine.
- **Suspects.** The games console, the main switch in the server bay, the small switch on the rec deck.
- **Culprit.** The small switch. Its power lead has come out.
- **The clue that proves it.** “All three quiet devices plug into the small switch, and it has no lights.” Pip saves it once Patch has answered “What do they share?” and looked at the small switch.
- **Before the debrief.** Juno wants Spool's puzzle and the sorting done too, as well as the proof.
- **False lead.** Latch blames the console, because it was the loudest. Operators also hear that all three devices use the router. So does everything that still works, and that rules it out.
- **Main puzzle.** First, be the main switch: sort messages down the right cable by the name on the front. This is the existing game in `61-switch.js` with names instead of numbers. Messages for the rec deck come back with nothing, which is the first hint. Then “What do they share?”, a button in the panel of any quiet device: pick from same room, same switch, same router, same kind of cable. The answer has to be shared by every broken device and by no working one. “Same room” is the trap: Pip is in that room too, on the Wi-Fi, and Pip is fine.
- **Tool.** Following cables by eye. “What if it was a hub?” moves here as an optional extra, with its text reworded to avoid addresses.
- **The reveal.** After the fix and before the win card, Spool opens up the gateway from the shuttle: a modem, a router and the radio for the Wi-Fi, all in one case. And behind the sockets marked LAN is a small switch. “You have had one of these all along.”
  - Recruit: “See the sockets marked LAN? Behind them is a little **switch**.”
  - Operator: “The row of LAN sockets is a small **switch**, built in. That is how two computers on the shuttle could swap messages. The Star Cruiser needs a bigger one, so it has a box of its own.”
- **Own up.** Our switch sorts by name. A real one uses a name each device is given in the factory, which comes in mission 10. You can also add a switch at home, when the box runs out of sockets.
- **To build.** As drawn, every device runs to one switch, so no fault could silence a single room. For this mission only, Spool has put a small second switch on the rec deck for games night. Each device still has its own cable into it, so the rule about shared lines holds. The one cable between the two switches is how real networks do it. The reveal needs a drawing of a home box, open and from the back.
- **On replay.** Whether the fault is its power or the cable between the switches, and whether Latch blames the console or the wall screen. The small switch stays on the rec deck: no other room has three devices to share one.
- **Field mission.** With a parent, look at the sockets on the back of your internet box. How many are there for your own devices? How many are in use? Look, but do not unplug.

## Mission 8: Noisy Neighbours

**New:** interference, the access point, and where to put one. **Place:** the mess and the cargo bay. **Crew:** Beacon and Crumb.

- **The access point.** On the cargo ship the Wi-Fi came from inside the router. This ship is too big for that, so the radio is in a box of its own, joined to the switch by a cable. You can put it where it is needed. That is an **access point**, and this is the first mission to say so.
- **Symptom.** It is film night. Every so often the killbots freeze and Pip drops to the floor. Then, two minutes later, they are fine.
- **Suspects.** The access point, the killbots' batteries, the microwave in the mess.
- **Culprit.** The microwave. Somebody moved the access point into the mess so the film would play better, right beside it.
- **The clue that proves it.** “Microwave on: half the messages go missing. Microwave off: none.”
- **False lead.** Flat batteries, says Beacon, but the killbots show 90%. The bars are the interesting part: they stay high while messages fail. The signal is strong, but the noise is louder.
- **Main puzzle.** Placing the access point, as the fix once Juno has heard the proof. First Patch tests the Wi-Fi from the tablet with the microwave on and off. Four spots, each with a live view of where the signal and the noise reach: the mess shelf (beside the microwave), behind the fridge (metal in the way), the rec deck (too far from the killbots), the cargo bay wall. The noise shade comes from the same figures as the messages lost, drawn as stripes so it is not only a second colour. Where the stripes pack together, the noise drowns the signal. The cargo bay wall wins, which is where the ship has it on every other mission.
- **Tool.** The signal meter from mission 4, with a line for noise under the bars: Quiet, Some or Loud.
- **A planted clue.** Beacon mentions that the Wi-Fi password was changed to something easy for the visitors. Nobody comments. See mission 13.
- **Own up.** Microwave ovens and a lot of Wi-Fi share the same radio frequencies, around 2.4 GHz. The leak is tiny and safe for people, but loud to a radio. Most Wi-Fi can also use 5 GHz, well away from the microwave, and at home that is often the easiest fix.
- **On replay.** The noisy thing is the microwave or an old cordless baby monitor, which Crumb uses to listen to killbot 5 snoring. It stays in the mess, so the best spot is always the cargo bay wall.
- **Field mission.** With a parent, look at where your internet box lives. Is it in the open, or behind a TV or inside a cupboard? Is the microwave close by?

## Mission 9: House Numbers

**New:** IP addresses, packets, the terminal and `ping`. **Place:** the rec deck and the barracks. **Crew:** Ledger.

- **Symptom.** Juno sends the star map to the wall screen. The mission opens with it on its way: three packets with .20 on the front, from Vega's server to the games console.
- **Suspects.** The wall screen, the games console, the switch, the label list on the terminal.
- **Culprit.** The label list, a setting. Null swapped two lines, so the wall screen's label says .20 and the console's says .12, and it is really the other way round.
- **The clues that prove it (2).** “The label list says .20 is the wall screen.” “With the games console unplugged, .20 stopped answering.” One shows what the list claims, the other shows what is true. “With the wall screen unplugged, .20 still answered” does just as well, and so does the same test on the other one of the two. A number only counts as gone quiet once it has answered, but the two pings can come in either order.
- **False leads.** The console looks like a thief. The switch looks like a bad sorter, but it sent the packets exactly where the address said.
- **Main puzzle.** Unplug one device, `ping` an address, see whether it still answers, plug it back in. Only one device can be unplugged at a time. It is the swap test from mission 5 with a new tool. Then, once Juno has heard the proof, swap the two lines back and watch the map arrive.
- **The label list** opens by itself the first time the terminal is used, and has a button there after that. Each device's panel shows its label too, copied from the list.
- **Null.** The red alert and Null's messages only start once a test has shown that the list is wrong.
- **Tool.** The terminal, with `help` and `ping` only. Recruits have buttons. Numbers appear on the packets from here on, and `ping earth` shows that further away means slower.
- **Teaches in passing.** A long message is cut into packets, each with the address on the front. The router has two numbers, one for each side. Vega runs on a server and answers at .3.
- **Own up.** Device panels show only the label here, because settings are locked for the night. Really you could read the address off the device. Also, silence does not always mean nobody is there: some devices are set to ignore `ping`.
- **On replay.** Which two of the four devices are swapped, which of them the map is for, and their numbers.
- **Field mission.** With a parent, find the IP address of a phone or laptop in its Wi-Fi settings. Does it start with 192.168 or 10?

## Mission 10: Take a Ticket

**New:** how addresses are handed out (the lease log, DHCP), `arp-scan`, MAC addresses. **Place:** the server bay and the barracks. **Crew:** Ledger and Latch.

- **Symptom.** An inspector's tablet joins the Wi-Fi and shows full bars, but says “No address”. It cannot send a thing.
- **Suspects.** The tablet, the access point, the field laptop, the ticket time setting on the router.
- **Culprit.** The ticket time setting. Null changed it from one day to forever. Visitors from film night took tickets and went home, and none ever came back to the desk. The router has ten to give in this mission, .10 to .19, and all ten are out. (The killbots, Pip and the ship's own machines have numbers kept aside for them.)
- **The clues that prove it (2).** “Lease log: ten tickets, ten taken, kept forever.” “`arp-scan`: six of those ten do not answer.”
- **False leads.** The tablet has full bars, so it is not the Wi-Fi. The field laptop does not answer the scan either, but it is on its desk, asleep, and still needs its ticket. One visitor's phone does answer: it is down the back of the rec deck sofa.
- **The tablet** stands on a crate in the cargo bay, close to the access point, because that is where a device really has four bars.
- **Gathering.** The log shows who has each ticket. After a scan it also shows who answered. The clue “six of those ten do not answer” needs both, in either order. The red alert and Null's messages start then.
- **Main puzzle.** This is the fix, once Juno has heard the proof. Put the lease log beside the scan and free a ticket that nobody needs. Five of them are safe. Free the sleeping laptop's and Ledger stops you: “Wake it up and two devices have one number. That is a whole other case.” Then set the ticket time back to one day. The choices are one minute, one day and forever, and one minute is refused because everybody would be back at the desk all the time.
- **Tool.** The lease log and `arp-scan`. The second column of the scan is the MAC address, the name a device is given in the factory. `arp-scan` works by asking the whole ship “who has this number?”
- **Sets up mission 11.** Ledger: “Some devices never take a ticket. Somebody types the number in by hand, and my log knows nothing about it. They had better not pick one from my range.”
- **Own up.** The ticket desk is called DHCP. Ten tickets is far fewer than most routers have, so at home this is rare. It happens more in busy cafés and schools. Tickets normally come back by themselves when their time runs out. A real device with no ticket often makes up an address starting 169.254. If you ever see one, this is why.
- **On replay.** Which visitor's device was left behind, who is asleep (the field laptop, the games console or the wall screen, and that one is a suspect), and the numbers.
- **Field mission.** With a parent, find the list of connected devices on your own router. Is there anything on it that left weeks ago?

## Mission 11: Stolen Address

**State:** built. Only its number changes, from 9 to 11. **Id:** `stolen`. **Teaches:** two devices cannot share a number. **Place:** the whole ship. **Null:** steals an address, then cuts the lights.

[null-signal.md](null-signal.md#the-mission-stolen-address) says how it plays. It has a “Remind me” list with the words from missions 9 and 10, and its field mission is: “Look at the Wi-Fi settings on a phone or laptop. Is its address automatic, or set by hand?”

## Mission 12: The Way Out

**New:** the default gateway, the setting that says where the gateway is. **Place:** the barracks and the server bay. **Crew:** Ledger and Crumb.

- **Symptom.** The field laptop can message anyone on the ship but cannot reach Earth. Everything else can.
- **Suspects.** The laptop's gateway setting, its cable, the switch, the router, the modem.
- **Culprit.** The gateway setting. It should be .1, the router. Null changed it to .3, which is Vega.
- **The clues that prove it (2).** “From the laptop: every device on board answers, Earth does not.” “The terminal's gateway is .1. The laptop's is .3.”
- **False leads.** Crumb unplugged the modem last night and put it back, and it is fine. The laptop's address is different from the terminal's too, but it is meant to be. Operators also hear from Latch that the laptop was set up by hand yesterday, which is true and is not the fault.
- **Main puzzle.** Two settings cards side by side, the laptop's and the terminal's. Find every difference, then decide which one matters. Not every difference is a fault.
- **Best moment.** Vega, if asked: “Somebody keeps handing me packets for Earth. I am not the post office.” This is true. A computer that is not a router just drops them.
- **Tool.** `ping` from the laptop and from the terminal, to compare.
- **Own up.** The gateway normally arrives with the ticket, so it only goes wrong when somebody sets it by hand. The laptop also has a third setting that tells it which numbers count as on board. That comes in the office levels.
- **On replay.** Which device is wrong, and where its gateway points: at another device, or at a number nobody has.
- **Field mission.** With a parent, find the word “Router” or “Gateway” in a phone's Wi-Fi settings. What number is it?

## Mission 13: Stowaway

**New:** strong passwords and guest Wi-Fi. **Place:** the whole ship, ending at the airlock. **Crew:** Latch.

- **Symptom.** The Wi-Fi is slow tonight, and the access point says it has one radio more than it should.
- **Suspects.** An unknown device, the Wi-Fi password, the inspector's tablet, the smart fridge, killbot 3, the access point.
- **Culprit.** The Wi-Fi password, a setting. It has been “popcorn1” since film night. The unknown device is how Null used it, but the open door is the fault.
- **The clues that prove it (2).** “Lease log: a ticket for definitely-a-toaster, which is not on the crew list.” “Access point log: 40 wrong passwords, then the right one.”
- **False leads.** Killbot 3 really is streaming karaoke, but it is on the list. The inspector's tablet is new, and allowed. The fridge downloads a lot of pictures of cheese.
- **Main puzzle.** Three short parts. Match the scan against the crew list. Walk the ship with the signal meter to find where the stranger is loudest: just outside the airlock, stuck to the hull. Then lock up: choose the strongest password, and sort devices into Ship Wi-Fi and Guest Wi-Fi.
- **Shutting Null out.** Changing the password drops everyone, so the killbots and Pip have to join again. Players defend and fix. They never touch Null's device.
- **Tool.** Signal meter, `arp-scan`, the lease log (which is where a device's name shows up) and the access point's log.
- **Nobody is blamed.** Juno: “We made it easy because visitors needed it. Next time we make the right thing easy.” That is what guest Wi-Fi is for: it reaches the internet and nothing on the ship.
- **Own up.** A real attacker does not stand at the door guessing. They can record one device joining, then try millions of guesses on their own computer, and the access point never knows. That is why a long password beats a clever one. Device names and MAC addresses can be faked as well.
- **On replay.** The stranger's name and hiding place, and the weak password.
- **Field mission.** With a parent, check your home Wi-Fi password. Is it long? Could you use three random words? Does your box have a guest Wi-Fi?

## Mission 14: Full Bars, No Internet

**New:** the internet provider, and testing one hop at a time. **Place:** tablet in hand, from the cargo bay to the server bay. **Crew:** Beacon.

- **Symptom.** The Wi-Fi shows full bars and nothing from Earth will load. Film night is in danger.
- **Suspects.** The tablet, the access point, the router, the modem, the line outside.
- **Culprit.** The line outside, at the relay to Earth. The relay company calls it “a small meteor situation”.
- **The clues that prove it (2).** “The router answers a `ping`. Earth does not.” “Modem: power on, ship side on, line light off.”
- **False leads.** Full bars, which only describe the radio to the access point. The modem, because in Two Boxes it was the modem: but this time its power light is on, and turning it off and on changes nothing. And Null, who is blamed and is innocent.
- **Main puzzle.** Put the journey in order (tablet, access point, router, modem, the line, Earth), then test it one hop at a time, near end first. The first hop that fails is where to look.
- **Tool.** `ping`, one hop at a time. Operators also get `traceroute`, which does the same in one go.
- **The fix.** You cannot mend this yourself, and working that out is the win. The player picks which three facts to send the provider, who then knows where to look. While they wait, everything on board still works, so the film plays from Vega's server.
- **Own up.** You often cannot `ping` a modem, so its lights are all you have. Real journeys have ten or more hops, and some never answer even when they are fine.
- **On replay.** The fault is at any hop, so full bars never give the answer away.
- **Field mission.** With a parent, find out who your internet provider is. Look at the lights on your box. Which one is for the line outside?

## Mission 15: Lights Out

**New:** nothing. **Place:** the whole ship, in the dark. **Crew:** everyone, and no help.

- **Symptom.** Null cuts the lights, and the breaker will not hold. The network gear runs on batteries. The field laptop cannot reach anything, and Juno needs it to call Earth.
- **The look.** The player has a torch, and the link lights glow in the dark. The one that is not glowing is the first clue.
- **Suspects.** Everything: the four devices, their cables, the switch, the access point, the modem, the line, and every setting from missions 9 to 13.
- **Two culprits.** The laptop's cable has snapped, which is bad luck. Its gateway is also wrong, which is Null. The second cannot be seen until the first is fixed.
- **The clues that prove it.** Two for each. Cable: the link light is off, and it comes on with only the cable changed. Gateway: the ship answers and Earth does not, and the settings do not match the terminal's.
- **False leads.** After the cable is fixed the laptop still cannot reach Earth, which makes it look as though the cable was wrong. It was right. Null claims both faults.
- **Main puzzle.** Choosing the tool. Nothing says which test to use.
- **Help.** One to-do line: “The laptop is dead. Find out why. All of why.” No hints in either mode. Vega is saving power and will only say so. Recruits keep their command buttons, because typing is not the test.
- **To build.** Lights off while the network stays on. Today `out()` turns off both.
- **Own up.** Nothing to add. Real networks often have two faults at once, so always test again after a fix.
- **The ending.** The lights come back room by room. Juno, who has said “That is my chair” since Patch came aboard: “Go on, then. Sit in it.”
- **On replay.** One fault you can touch (cable, switch power, access point in the wrong place) and one setting (labels, tickets, a shared address, gateway). Leave out pairs where one makes the other impossible to prove.
- **Field mission.** Next time something at home stops working, do not guess. Find the nearest thing that still works, and test one step at a time from there.

---

# Notes for whoever builds these

**Names.** Field names such as `open`, `todo`, `crew`, `about` and `card` are explained in `CLAUDE.md`, under “Adding a mission”. `CLAUDE.md` describes the code as it is, and this plan describes what it should become. When you build something, bring both up to date.

**When a mission is built or moved:**

- Give it a check that plays it from start to finish, in both modes, by touch and by keyboard, and one that pokes everything in the wrong order.
- Add its number to the word checks.
- In this file, change its state in the [table](#what-changes-old-number-and-new), take out its “What changes” table, and make the text match the game.
- Play it once straight from a new save, and once after loading an old one.

**Things several missions need that the game does not do yet:**

- Nothing is left on this list. The terminal has `help` and `ping` from 9, `arp-scan` from 10, and `flag` in 11 only.

**Choices made while writing this plan.** Each is easy to undo if it turns out to be wrong.

| Mission | Choice | Why |
| --- | --- | --- |
| 1 | LAN is taught here and WAN in 2, with the WAN end of the box behind a door | Both words are on the case, and both at once is too much |
| 1, 2 | The one box is called the gateway | It is a real name for it, and modem and router are not taught until 3 |
| 2 | “Internet” moves here from Two Boxes | WAN leads straight to it, and Two Boxes keeps just two new words |
| 2 | The loose plug fits a LAN socket too | The player has to read the label |
| 3 | The autopilot is there but asleep | It fills the router's third socket without starting mission 6 early |
| 4 | K-1 is moved closer, and nothing is repaired | Distance is the lesson, and there is no fault in it |
| 4 | “Access point” moves to mission 8 | On the cargo ship there is no such box to point at |
| 5, 6 | Beacon hears the evidence | It is Beacon's ship, and Juno is on another one |
| 6 | The autopilot has a cable and a radio, and a setting that picks one | The agreed drawing has it on a cable, and the agreed story has it on the wrong Wi-Fi. This makes both true |
| 6 | Cable and Cargo Ship are both right answers | Both really would work |
| 7 | The reveal opens the shuttle's box to find the switch inside | LAN is known by now, so it can be used to explain the switch |

## Facts checked

Looked up for this plan: LAN sockets that behave as a switch, and WAN sockets marked “Internet” ([Engadget](https://engadget.com/2240983/wan-vs-lan-port-difference-between-explained/), [LazyAdmin](https://lazyadmin.nl/home-network/wan-port-on-router-explained/)); machines that use the cable first when they also have Wi-Fi ([Microsoft](https://learn.microsoft.com/en-us/archive/blogs/clint_huffman/windows-prefers-wired-connections)).

Looked up for the plan before it: microwave ovens and 2.4 GHz Wi-Fi ([University of Texas paper](https://users.ece.utexas.edu/~bevans/papers/2011/microwave/WiFiInterferenceICC2011Paper.pdf)); cables that fail partly ([Intel](https://www.intel.com/content/www/us/en/support/articles/000058908/ethernet-products.html)); 169.254 addresses ([Cisco](https://www.cisco.com/c/en/us/support/docs/troubleshooting/222255-troubleshoot-apipa-address-failure-in-th.pdf)); `DUP` in `arp-scan` ([manual page](https://manpages.debian.org/unstable/arp-scan/arp-scan.1.en.html)); three random words ([NCSC](https://www.ncsc.gov.uk/blog-post/three-random-words-or-thinkrandom-0)); the iPad canvas limit ([PQINA](https://pqina.nl/blog/canvas-area-exceeds-the-maximum-limit/); newer versions may allow more). The rest is standard networking, checked from knowledge and not looked up.

Mission lengths are guesses until a child plays them.
