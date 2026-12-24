# Suspect Packet: level plan

The plan for Null Signal: 18 missions on three ships. It says what each mission teaches, in what order, and how it plays.

**The plan is built.** All 18 missions can be played: three on the shuttle, four on the cargo ship and eleven on the Star Cruiser. One of the Star Cruiser's, Clean Sweep, is played on board the docked shuttle. So are the new menus, and [who Null is](#null) is in the game. The story has since changed, as [backstory.md](backstory.md) tells: Null is a hacker, and what travels is Null's virus. The rest of the new backstory is not built yet.

**Missions go by name here.** Each ship numbers its own missions from 1 on the ship page, so a number alone does not say which mission it is, and a new mission can move the ones after it. Older notes and commits use numbers from 1 to 17: the table in [The numbers they used to have](#what-changes-old-number-and-new) shows which is which.

Every built mission is described as it was built. Clean Sweep is written out in enough detail to build from, and Lights Out has about half a page.

| To find out | Read |
| --- | --- |
| What order to build things in | [The nine steps](#the-nine-steps) |
| Who Null is, and what Null and its virus can do | [Null](#null) |
| Which lines in the game the new story changes | [Lines that must change](#lines-in-the-game-that-must-change) |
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

The player is **Patch**, a robot like the rest of the squad. He is a **Tech Mech**: he repairs networks. The name is filled in, and the player can change it. So on the screen the game talks to the player as “you”, or by the name they chose, and every line has to work with any name. “He” is for Patch the character, in this plan and in anything written about the game.

1. **The shuttle.** Patch is waiting for the next job. It is the cargo ship, which has broken down with five killbots on board.
2. **The cargo ship.** Patch docks with it, checks its network and mends it. The autopilot still will not fly, because something called **Null** has changed one of its settings. With that put right, the ship flies to the Star Cruiser and delivers the killbots.
3. **What nobody knows yet.** Null is a hacker who is always far away, and releases viruses. One of them is on the cargo ship. While the shuttle was docked with it, their networks were joined, and Null's virus copied itself across.
4. **The Star Cruiser.** Patch stays on board, with the shuttle docked outside. The virus is quiet, and Null only listens. Then it comes across from the shuttle, because the Star Cruiser's firewall is set to let everything in. Patch shuts that door, but the virus is already inside.
5. **The last part.** Null changes one setting after another. Patch finds each one, then cleans the virus off the shuttle, and at last clears it off the Star Cruiser.

Nobody ever finds out who Null is. See [Who is Null?](#who-is-null)

The Star Cruiser is a patrol ship. It is never called a battleship, and it has no guns.

## The 18 missions

| On its ship | Mission | What a child learns | What has gone wrong | What it turns out to be |
| --- | --- | --- | --- | --- |
| | **Shuttle** | | | |
| 1 | First Hello | Devices joined by cable can send each other messages | Nothing. Your laptop needs setting up | |
| 2 | No New Jobs | What is on board and what is outside can fail separately | The Fix List is empty | The broadband cable is loose |
| 3 | Unplugged | Broadband comes by cable, satellite through the air. Change the line outside, and everything on board still works | Nothing. The shuttle cannot fly with a cable plugged in | |
| | **Cargo ship** | | | |
| 1 | Two Boxes | What the modem does, what the router does | Nothing. The network needs a safety check | |
| 2 | No Strings | Wi-Fi is radio, and it is not the internet | One killbot is hard to reach | It is too far from the router |
| 3 | Plug It In | Find a fault by swapping one part at a time | The cargo computer is cut off | A broken cable that looks fine |
| 4 | Autopilot Offline | A setting can be wrong when every part is fine | The ship will not fly itself | The autopilot is listening to the wrong Wi-Fi |
| | **Star Cruiser** | | | |
| 1 | The Sorting Room | What a switch does: one cable for each device, and each message goes down only its own | The wall screen on the rec deck goes blank | The wall screen's cable |
| 2 | Noisy Neighbours | Other things can drown out Wi-Fi | The killbots freeze when somebody makes popcorn | The microwave |
| 3 | Nobody Asked | A firewall guards the door between two networks. It cannot remove what is already inside | One message goes out and two come back | The firewall is set to let everything in |
| 4 | House Numbers | Every device has a number, and you can call it | The star map goes to the wrong screen | Two swapped lines in the label list |
| 5 | Take a Ticket | Numbers are handed out like tickets, and can run out | A visitor's tablet cannot get a number | Tickets set to last forever |
| 6 | Stolen Address | Two devices cannot share a number | Two devices keep dropping out | A device set by hand to a number already in use |
| 7 | The Way Out | Messages for outside need to know which door to use | One laptop reaches the ship but not Earth | That laptop's "way out" setting |
| 8 | Stowaway | Strong passwords, and a separate Wi-Fi for visitors | The Wi-Fi is slow and has one radio too many | A weak Wi-Fi password |
| 9 | Full Bars, No Internet | Somebody runs the line outside. Test one step at a time | The Wi-Fi looks perfect but nothing loads | The line outside is down |
| 10 | Clean Sweep | How to get rid of a virus: cut it off, scan, update, join again | The shuttle keeps sending messages that nobody wrote | Two of its computers have Null's virus on them |
| 11 | Lights Out | Nothing new. Everything at once | It is dark and the laptop is dead | Two faults, one hiding the other |

They are listed as the ship page lists them, and played in the same order, ship by ship. Clean Sweep happens on board the shuttle, which is docked with the Star Cruiser by then, so it is one of the Star Cruiser's missions.

**In the code:** `SHIPS` in `13-missions.js` is the one place the order is written down: a list of mission ids for each ship. The numbers on the circles, what is next, the words a mission may use and the hints it gives are all worked out from it. To add a mission, put its id in its ship's list. Nothing else moves, and the `adding` check proves it.

The office and galaxy levels in `original-spec.md` (its levels 9 to 24) come after these. This plan does not change them.

<a id="what-changes-old-number-and-new"></a>

## The numbers they used to have

Until each ship got numbers of its own, the missions had one run of numbers, and it changed twice. **First** is the old 13-level plan. **Second** is the number the game used until step 7. **Third** is 1 to 17, in the order they are played, which older issues, commits and notes use. **Now** is the number on its ship.

**The id never changes.** Saves use it, so a child who has cleared a mission keeps it when its number or its ship changes.

| First | Second | Third | Now | Mission | Id | Ship |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 1 | 1 | 1 | First Hello (was Welcome Aboard) | `welcome` | Shuttle |
| | 2 | 2 | 2 | No New Jobs (was Come In, Earth) | `orders` | Shuttle |
| | | | 3 | Unplugged | `unplugged` | Shuttle |
| 2 | 3 | 3 | 1 | Two Boxes | `boxes` | Cargo ship |
| 3 | 4 | 4 | 2 | No Strings | `strings` | Cargo ship |
| 4 | 5 | 5 | 3 | Plug It In | `plug` | Cargo ship |
| | 6 | 6 | 4 | Autopilot Offline | `autopilot` | Cargo ship |
| 5 | 7 | 7 | 1 | The Sorting Room | `sorting` | Star Cruiser |
| 6 | 8 | 8 | 2 | Noisy Neighbours | `noisy` | Star Cruiser |
| | | 9 | 3 | Nobody Asked | `firewall` | Star Cruiser |
| 7 | 9 | 10 | 4 | House Numbers | `numbers` | Star Cruiser |
| 8 | 10 | 11 | 5 | Take a Ticket | `tickets` | Star Cruiser |
| 9 | 11 | 12 | 6 | Stolen Address | `stolen` | Star Cruiser |
| 10 | 12 | 13 | 7 | The Way Out | `wayout` | Star Cruiser |
| 11 | 13 | 14 | 8 | Stowaway | `stowaway` | Star Cruiser |
| 12 | 14 | 15 | 9 | Full Bars, No Internet | `fullbars` | Star Cruiser |
| | | 16 | 10 | Clean Sweep | `sweep` | Star Cruiser, played on board the shuttle |
| 13 | 15 | 17 | 11 | Lights Out | `lights` | Star Cruiser |

**No New Jobs (`orders`) is not the old mission 2.** That was Two Boxes (`boxes`), which kept its id and moved to the cargo ship.

The full scripts of the game as it was before any of this was built are in [the plan as it was](https://github.com/jnyryan/suspect-packet-game/blob/6708261/docs/levels.md).

<a id="the-six-steps"></a>

## The nine steps

Each step is built on its own branch, gets its own pull request, and leaves a game that can be played from start to finish.

| Step | What | Done when |
| --- | --- | --- |
| 1 | **The plan.** This document and the GitHub issues | You can build step 2 from it without asking what was meant |
| 2 | **The shuttle.** One combined box, First Hello and No New Jobs (then called Come In, Earth), and the new numbers everywhere | Both missions play, and every old mission still does. **Built** |
| 3 | **The cargo ship.** The ship itself, with Two Boxes, No Strings and Plug It In moved to it | The first five missions play in order, on two ships. **Built** |
| 4 | **Autopilot Offline.** The last mission on the cargo ship | Patch can fly the killbots to the Star Cruiser. **Built** |
| 5 | **The new menus.** Start page, New game, ship page, up to four saves | A child can start, stop and come back, and no old save is lost. **Built** |
| 6 | **The first Star Cruiser missions.** The Sorting Room, Noisy Neighbours, House Numbers and Take a Ticket | They play, along with Stolen Address. **Built** |
| 7 | **The new story, and Nobody Asked.** The new numbers everywhere, every line in [the list](#lines-in-the-game-that-must-change), then Nobody Asked | The game counts to 17, no line says anything the new story makes untrue, and Nobody Asked plays. **Built** |
| 8 | **The harder cases.** The Way Out, Stowaway and Full Bars, No Internet | All but the last two play in order. **Built** |
| 9 | **The last two.** Clean Sweep, then Lights Out | All 17 missions play. **Built** |

What each step has to watch for:

**Step 2, the shuttle** (built)

- All the numbers changed in one go, because half old and half new would let a word appear too early. Nothing is numbered by hand any more.
- `TAUGHT.sides` covered both LAN and WAN. It was split in two, `lan` and `wan`, and both are now taught from Two Boxes.
- Two Boxes kept the old shuttle with its two boxes until step 3 moved it, and step 3 removed that room.
- Change Vega's answer about LAN and WAN. See [The words](#every-networking-word-and-where-it-is-taught).
- Rename the patches on the win card to badges, in the words on the screen and in the code.
- The old title screen stays. It only has to cope with 15 missions.

**Step 3, the cargo ship** (built)

- The ship was built first, as a place of its own, then the missions were moved one at a time.
- Nothing before The Sorting Room happens on the Star Cruiser now, and `game.json` and the description in `page.html` call it that.
- The word “access point” is taught in Noisy Neighbours.

**Step 4, Autopilot Offline** (built)

- It is the first mission with Null in it and the first about a setting. It stands alone, so it cannot need the other cargo ship missions to have been played.

**Step 5, the new menus** (built)

- Old saves are the risk. See [Keeping old saves](#keeping-old-saves).

**Step 6, the first Star Cruiser missions** (built)

- Stolen Address got its “Remind me” list when House Numbers and Take a Ticket were built.

**Step 7, the new story and Nobody Asked** (built)

- It was done in this order, each in a commit of its own: the numbers, then the lines, then the mission.
- **The numbers** changed in one go, as in step 2. That was the last time they had to.
- No text that a player sees has a mission's number in it. Keep it that way.
- Old saves need nothing done to them: they go by id. Somebody who had cleared the first eight missions will find Nobody Asked next.

**Step 8, the harder cases** (built)

- They were built in the order they are played, because each one adds tools that the next one uses: the terminal's window on another device in The Way Out, a meter that listens for one radio in Stowaway, and numbers that stop answering and `traceroute` in Full Bars, No Internet.
- From The Way Out on, the to-do list says what to find out and not how, and there is one hint.

**Step 9, the last two** (built)

- Clean Sweep is played on the shuttle but is listed with the Star Cruiser missions, so that the last missions are all on the last ship. `SHIPS` picks its circle and `place` picks where it happens.
- Lights Out has to work for a child who never played Clean Sweep.

## The opening card

Every mission opens on the same card, made by `opening()` in 52-panels.js: the speaker's picture, a small “Mission” tag over the name (“Explore” in Explore), what the speaker says, then two boxed lines: **The problem** (a warning icon: what is in the way, as a plain fact) and **Your mission** (a target icon: what to do). The how-to-move help comes next where a mission has it, and then the buttons: Read aloud on the left, and the go button, with its key hint, on the right. The “Opening panel” paragraphs under each mission below are the speaker's words, which stay in the speaker's voice (a little shorter now, where the two lines say the same thing); the two lines are the ones in this table. In a mystery the problem is only what happens, never why, and nothing before Nobody Asked may hint at the virus.

| Mission | The problem | Your mission |
| --- | --- | --- |
| First Hello | Your laptop is not joined to the shuttle yet. | Plug your laptop in at the tech workstation and send Spool a hello. |
| No New Jobs | Nothing has come in on the Fix List at all. | Find out if the fault is on our side or theirs. |
| Unplugged | A shuttle cannot fly with a cable plugged into it. | Find another way to keep in touch with the depot. |
| Two Boxes | The cargo ship has been stuck for two days. | Check the network, starting at the two boxes. Spool is beside them. |
| No Strings | The killbots have no cables. | Get a tablet and check that all five killbots are awake. |
| Plug It In | The broken thing says “Not connected”, and one part is broken. | Look at all three parts, then try them on my test bench. |
| Autopilot Offline | The cargo ship will not fly itself. | Press Go at the helm, then find out why it does not fly. |
| The Sorting Room | The wall screen on the rec deck just went blank. Everything else is fine. | Help Spool first, then be the main switch. Bring me one piece of proof. |
| Noisy Neighbours | The killbots keep freezing. | Test the Wi-Fi, then bring Juno one piece of proof. |
| Nobody Asked | Spool has it, and Spool is far away on the shuttle. | Send Spool a message and ask for it. |
| House Numbers | The star map keeps going to the wrong place. | Find out why, then bring Juno two pieces of proof. |
| Take a Ticket | Their tablet says “no address”, so it cannot send a thing. | Find out why, then bring Juno two pieces of proof. |
| Stolen Address | Two devices keep dropping out. | Use the terminal and the switch, then call the debrief. |
| The Way Out | The device can talk to everybody on board, but it cannot reach Earth. | Find out why, then bring Juno two pieces of proof. |
| Stowaway | Somebody is on my ship. | Find them, then bring Juno two pieces of proof. |
| Full Bars, No Internet | Nothing from Earth will load, even with full bars. | Find out where it stops on the way, then bring Juno two pieces of proof. |
| Clean Sweep | Null’s virus is on our shuttle. | Get it off, and put everything back as it was. |
| Lights Out | The lights are out, and the field laptop that could fetch the update is dead. | Find everything that is wrong, with two pieces of proof for each. There are no hints this time. |
| Explore | Nothing is broken, and nobody is in a hurry. | Walk round and look at everything. |

## Rules for every mission

1. **Teach it before you use it.** No mission shows a networking word that it, or an earlier mission, has not taught. The [word table](#every-networking-word-and-where-it-is-taught) is the list to check against. Two places are let off: the “My words” list and the names of the missions.
2. **Plain words first, then the real term.** “It carries messages” comes before “Ethernet cable”. Say “turn off”, never “switch off”, so that “switch” only ever means one thing.
3. **Say what the letters stand for.** The first time LAN, WAN or any other short form appears, spell it out.
4. **Help fades.** See the next table.
5. **Every ship and every mission is open from the start.** The next one is marked, never locked. From Plug It In on, the opening panel has a “Remind me” button that shows the words the mission relies on, one line each. Nobody has to open it.
6. **Each mission stands alone.** A child may play House Numbers first, so no line of text may need an earlier mission's story to make sense. A line may nod to the story as long as it also works without it.
7. **The culprit is a device or a setting, never a crew member.** Crumb often looks guilty and never is.
8. **Say it is simplified when it is.** Each mission below has an “Own up” line. One short line of it is on the win card for everybody, and the rest is under Tell me more.
9. **Little text.** If a picture can say it, cut the sentence. One or two short sentences at a time. Anything longer goes under Tell me more.

### One game, for everybody

There is one version of every mission. Everybody reads the short words, and the detail waits behind a button.

- **Tell me more.** Where there is something more to say, the panel has a quiet button that opens the detail under it. It is always optional, there is at most one to a panel, and it is shut again the next time. Nothing that is needed to finish a mission, or to work out the answer, is ever hidden in it. The words in it obey rule 1 as well.
- **The first time, and after.** The first time through is the simple version. Extra suspects and extra false leads only come when a cleared mission is played again. Each mission below says which, with the words “when it is played again”.
- **Tap or type.** The terminal takes commands from its buttons and from the keyboard, always. So does the Wi-Fi password in No Strings.
- **Hints.** Anybody can ask Pip. They fade as the table below says, and asking costs nothing.

In the mission tables, **What it says** is what everybody reads, and **Tell me more** is what opens under the button. Win cards have both, and the “Own up” line is always on the card, where nobody has to look for it.

**In the code:** `more()` makes the button, and `S.again` is true when somebody plays a mission they have cleared before. `CLAUDE.md` says how to use them.

### How help fades

| Missions | To-do list | Suspects | Clues needed | False leads | Hints | Getting it wrong |
| --- | --- | --- | --- | --- | --- | --- |
| First Hello to No Strings | One step at a time, with an arrow to the next place | None | None | None | Not needed, the steps tell you | Told why, try again, costs nothing |
| Plug It In to Nobody Asked | Every task, and which room it is in | 3 | 1 | 1 | 2 | Told why, try again, costs nothing |
| House Numbers to Stolen Address | Every task, no rooms | 4 or 5 | 2 | 2 or 3 | 2 | Same |
| The Way Out to Full Bars, No Internet | What to find out, not how | 5 or 6 | 2 | 2 or 3 | 1 | Same |
| Clean Sweep | What to do, not the order | 4 | 2 for each computer | 2 | 1 | A wrong call costs nothing, and nor does cleaning in the wrong order: Null comes back, and you try again |
| Lights Out | One line | All of them | 2 for each fault | 2 | None | Same as The Way Out |

That is the first time through. When a mission is played again it has one more false lead, and in some of them one more suspect, with the same number of hints.

**In the code:** `helpful()` says how many hints there are: two, one from The Way Out on and none in Lights Out.

### What the ship may say, and when

The ships are covered in words: labels, floor text, numbers on packets, Vega's questions. Rule 1 covers those too, so each mission shows only what has been taught.

| On the ship | First shown | Before that |
| --- | --- | --- |
| “LAN” and “WAN” | Two Boxes, on the cargo ship’s router | The shuttle says “on board” and “outside”, and paints neither word |
| `router` and `modem` labels, on the cargo ship | Two Boxes | “Box 1” and “Box 2”, until the player has looked at each |
| Bars, Wi-Fi names | No Strings | Left out. The killbots are just killbots |
| What the autopilot is set to | Autopilot Offline | Its screen is dark, and Pip says it is for another day. If it is the broken device in Plug It In, its panel shows only power and link light |
| `plates` (switch) label | The Sorting Room | No label |
| `ap` (access point) label | Noisy Neighbours | No label |
| The row “Door to the outside” on the router, and the word “firewall” | Nobody Asked | Row left out |
| Vega saying that Null sends out a virus | The end of Nobody Asked | Vega says “Unknown.” |
| `scanner` (terminal) label, numbers on packets | House Numbers | Messages are drawn as plain envelopes |
| Rows that show an IP address (`server`, `ap`, `bots`) | House Numbers | Row left out |
| `book` (lease log) label | Take a Ticket | No label |
| Rows that show a MAC address | Take a Ticket | Row left out |
| Vega's “What is...?” questions | One for each word taught up to this mission | Question left out |

If a player tries something that has no label yet, Pip says: “That is a job for another day.”

**Why the shuttle does not say LAN or WAN.** First Hello and No New Jobs teach that what is on board and what is outside are two things, in plain words. The two short names come on the cargo ship, where the router has both on its case. The shuttle's gateway tells its sockets apart by the space between them and a small world with an arrow over the one for outside.

**In the code:** `lan` and `wan` in `TAUGHT` are Two Boxes. Once that is cleared, the shuttle's gateway has a small **?** beside it: “Modem: connects to the outside. Router: connects everything on board.”

## Who is where

Everybody here is a robot, and that includes Patch. None of them is ever the culprit, and neither is he. Null's virus came across by itself. Nobody carried it and nobody let it in.

**Spool is an old friend of Patch's**, from before First Hello, and welcomes him to the shuttle. The rest of the squad are new faces to Patch, who meets them as the player does. So Spool never introduces themself like a stranger, but still says enough that a child who has never played finds out who Spool is and that Spool looks after the cables.

| | Job | Shuttle | Cargo ship | Star Cruiser |
| --- | --- | --- | --- | --- |
| **Patch** | The player. A Tech Mech: he repairs networks | Yes | Yes | Yes |
| **Pip** | Patch's drone. Saves clues and gives hints | Flies beside Patch | Same | Same |
| **Spool** | Cables and repairs | On the right, below the cargo computer | Came over with Patch. In the cockpit, near the two boxes | Server bay. On board the shuttle in Nobody Asked (only a voice) and Clean Sweep |
| **Beacon** | Radio. In charge of the cargo ship | Only a voice: the call for help in No New Jobs | In the cockpit, by the captain's chair. Hears the evidence in Plug It In and Autopilot Offline | On the bridge, by the captain's chair |
| **Crumb** | Bomb disposal. Looks guilty, never is | No | Cargo bay, beside the crates | Main deck |
| **Ledger** | Keeps the records | No | Cargo bay, counting crates | Operations bay, in the operations bay |
| **Juno** | Commander of the Star Cruiser | No | Only a voice: says “clear to dock” at the end of Autopilot Offline | Operations bay, at the ops table. Hears the evidence |
| **Latch** | Security | No | No | Main deck |
| **Vega** | The Star Cruiser's AI | No | No | On the bridge |
| **The killbots** | Cargo, and very polite about it | No | Standing in a row in the cargo bay | Standing in a row in the cargo bay |

- Beacon and Crumb come across to the Star Cruiser with the killbots, where Ledger is already aboard, so from The Sorting Room the whole squad is on one ship.
- Vega lives on the Star Cruiser only. On the two small ships, Spool and Pip explain the words.
- A mission can move somebody for its own story, as `places` does today.

**In the code** `STUFF` gives everybody's places on the Star Cruiser. A place says who is on board (`crew` in `PLACES`): only Spool on the shuttle, and on the cargo ship Beacon, Spool and Crumb, each only in the missions that need them. A mission’s `places` says who is there and where they stand.

## The three ships

### The shuttle

Agreed as design 7, and built. It has one box in place of the old shuttle's two, and is half as long again and a quarter wider than the room that shuttle had, so there is space to walk round everything.

| What | Where (game units) |
| --- | --- |
| Cargo computer | (2800, 1000), on the back wall at the left |
| **The gateway** (`box`) | (3060, 1000), on the back wall in the middle |
| The helm, a console with the pilot computer built into it (`pilot`) | (3328, 1131), standing in the nose, facing the cockpit window. Nobody can walk through it |
| The tech workstation, a desk with drawers and a lamp for Patch's laptop (`desk`) | (3033, 1228), against the front wall, below the gateway. Nobody can walk through it |
| Door to the airlock | At the left, shut |
| Cockpit window | At the right |
| Dish on the roof, and Earth outside | Top right |

- **The gateway** is a white box, with two aerials, like one at home. It has four sockets for things on board and, past a line, one for outside, marked with a small world and an arrow. Each socket has its own link light. Inside are a modem, a router and the Wi-Fi, but nobody says so until Two Boxes (and No Strings for the Wi-Fi). In the first two missions it is called “the box”.
- **Which socket is whose.** LAN 1 is the cargo computer, LAN 4 is the pilot computer at the helm, and LAN 2 and 3 are free. The tech workstation is straight below the two free ones, so the laptop's cable can go into either and not cross another.
- **The line outside** goes from that socket up through the roof. In the hangar, in the first two missions, it is a broadband cable to a post on the hangar floor, marked “To the depot”. Anywhere else it goes to the dish, and a dashed beam runs from the dish to Earth while the line is in. The dish is a bowl on a short mast near the nose, with its horn held out in front: it points at Earth in space, and up towards the door in the hangar.
- **Everything is drawn from what is plugged in.** Pull a cable and its light goes out at both ends. The beam goes out when the line is loose. In First Hello, No New Jobs and Explore the shuttle is parked in **the hangar** at the repair depot, on Earth. The hangar is big, and the camera follows Patch round it. The shuttle stands at the bottom middle, in a parking place marked by small blue lights set in the floor, which light up one after another, with BAY 4 in a blue box inside them. REPAIR DEPOT is painted on the floor to the left. Behind the shuttle, by its engines, stands a big refuelling rig: three tanks joined by pipes, a pump with blinking lights and a red valve nobody dares touch, and a hose to the shuttle. Nobody can walk through it, and Patch can walk all the way round it. He leaves the shuttle by its airlock: a short room outside the hull with a door at each end. Each door slides open as he comes near it and shuts once he is past, so on the way out the inner door opens first and then the outer one. Everything else stands along the back wall: cable reels, a workbench with a rubber duck, a tool board, a parts bin, Spool's kettle, four racks, a battery rack, and a lost and found crate with a water bottle covered in stickers, a cracked tablet and a sign that says ‘Whose is this?’. The racks hold boxes (gateways, modems, routers, a hub and a switch, which is the one place those words are named before they are taught, so that they are in the child's world), cables, power, and odd things, among them the Ark of the Covenant, labelled DO NOT OPEN. Each rack is one thing to look at, with a short list of what is on it. On the right the big hangar door is shut, with a big red button on a striped stand beside it, under a sign with an arrow up and DOOR. Outside Unplugged the button only gets a line from Spool. None of it is needed to finish a mission, and each answers with a line from Spool.
- **The same zoom as every ship.** The room is too long for some screens, such as a tablet, so the camera follows Patch along it.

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
| No socket: by radio | The five killbots, Pip, and the tablet from No Strings on. The Wi-Fi comes from the router itself |

- **There is no switch and no separate access point.** Three devices fill the router's three LAN sockets. That is the reason the Star Cruiser needs a switch, and The Sorting Room says so.
- The router's aerials are what the killbots listen to, and the killbot at the far end of the bay is a long way from them. No Strings is about that.
- The cargo ship's Wi-Fi is called **Cargo Ship**, and the name is printed on the front of the router. Autopilot Offline needs it there. Draw the sticker blank until No Strings.

**Places, in the units of the design picture** (1,700 wide and 1,010 high). They are starting points. Check that nobody is standing in front of something.

| Thing | Place |
| --- | --- |
| Airlock | x 388, y 408, 130 by 304 |
| Cargo bay | x 536, y 330, 610 by 460 |
| Cockpit | x 1164, y 330, 400 by 460, then the window |
| Doorways | x 527, y 590 to 700, and x 1155, y 590 to 720 |
| Cargo computer, router, modem, autopilot | (1040, 440), (1240, 440), (1366, 440), (1490, 440) |
| Helm, captain's chair | (1530, 730), (1310, 720) |
| Killbots, middle of the row | (846, 762), in cradles against the near wall. K-1 is furthest from the router, K-5 is nearest |
| Crates | x 560 to 842, y 420 to 504 |
| Engines | (740, 246) and (740, 874) |
| Dish, Earth | (1386, 268), (1590, 96) |
| Crew | Beacon (1370, 640), Spool (1240, 600), Crumb (900, 560), Ledger (690, 560) |
| Test bench, Plug It In only | (940, 440) |

**As built**

- It is the place `cargo` in `PLACES`, drawn on a canvas of its own. It sits on the same map as the other two, past the shuttle: every place in the table above is drawn at `CX` (3400) plus the place in the design picture.
- The four cables nest inside each other and never cross. The helm's cable is green and the autopilot's pink, the other way round from the design picture.
- The same zoom as every ship, so the camera follows the player. It only pulls back to show the whole ship at the end of Autopilot Offline.
- The engines glow faintly. The flares only grow while `S.flying` is set, which is for Autopilot Offline.
- There is no mask on the autopilot. Its screen is dark, and its label waits until Autopilot Offline.
- Its things have ids of their own (`crouter`, `cmodem`, `autopilot`, `chelm`, `cchair`, `kbots`, `seal`), so that the Star Cruiser's own router, modem and helm are left as they are.

### The Star Cruiser

The big ship. It was laid out again after Lights Out was built, and [null-signal.md](null-signal.md#the-ship) says what is where. It is the same in every mission, unless the story moves something, and then the mission says why.

| What | In short |
| --- | --- |
| Its network | AI server, switch, router and modem side by side in the server bay, at the top. The terminal and the field laptop are in the operations bay, with the ops table, and the lease log is at the left-hand end of the server bay, where there is room round it. The rec deck has the wall screen, the games console and the sofa, and the bunk room has the beds, the lockers and the crew's charging pods. Nothing else is in them. Each device has its own cable to the switch. A separate access point in the cargo bay does the Wi-Fi |
| What changes | Its name on the screen, and nothing before The Sorting Room happens here any more |
| What runs the power | A small **power computer** beside the breaker in engineering. Lights Out makes it a thing to use. It turns the lights and the power on and off, so Null's virus can too. The breaker itself is worked by hand, so Null cannot reach it. See [the lights](#the-lights) |
| The engine core | In engineering, at the back of the ship. It makes the light the engines use, has an address of its own (.8) like everything else, and is never a suspect |
| The hub | An old one in engineering. The engine core and the power computer plug into it, and one cable joins it to the switch. It copies every message to both of them, and its panel says that a switch sends each one only where it is meant to go. It has its name from Noisy Neighbours on (it is one of that mission's words, and “What if it was a hub?” on the switch's panel waits for it too). The Sorting Room teaches one idea, the switch, and never says it. No mission is about it |
| What it says on arrival | The welcome lines the crew had in Welcome Aboard fit The Sorting Room, when Patch first comes on board. They are under [The Sorting Room](#mission-7-the-sorting-room) |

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
- **With more than one save**, the small letters under Continue say “Who is playing?”. It opens a short list with one big button for each save: Patch's head in its colour, the name, and how many missions are done. Pick one and the ship page opens.
- **Explore needs no save.** With none, you walk round as Patch, and nothing is kept. Nothing done in Explore counts as progress. A ship that is not built yet is not offered.
- Tapping a crew member could make them say one line. Nice to have, not needed.

**In the code:** not built: the crew do not speak on the start page. From the start page, Explore first shows the three ships to pick from. Back from Explore goes to the ship page, or to the start page if there is no save.

### The New game page

One short page. It starts another save and never touches the ones that are there.

| On the page | What it does |
| --- | --- |
| **Name** | Says “Patch” already. If there is a Patch, it says “Patch 2”. Change it or leave it |
| **Start** | Makes the save and opens the ship page |

- A name is the only thing it asks for. There is no choice of how hard the game is, here or anywhere else.
- Each new save gets its own head and colour, so two saves look different without a question. The button on the ship page with the robot's picture, the name and “Change look” changes the name, head or colour.

**In the code:** a double tap on Start makes one save. Delete asks with “Keep it” picked, and “Delete it” smaller beside it.
- **There can be four saves.** With four, New game says: “That is four games, which is the most. Delete one to start another.” It opens the same list as Continue, with a Delete button on each save. Delete asks once more, says whose game it is and how many missions are done, and says it cannot be undone. Nothing is ever deleted by starting a new game.

### The ship page: Flight path

The journey is the menu. It is the same page for a new game and for one in progress. A new game has no ticks yet, and First Hello is marked as next. It shows everything there is to learn, and what has been mastered.

| Part | What is there |
| --- | --- |
| Top bar | Back, the robot's picture with the name and “Change look”, “3 of 18 done”, and **My words · 9 of 37** |
| Middle | The three ships in a line from Earth, each bigger than the last, joined by a dashed path. A box in the ship's colour goes round the chosen one |
| Under the ships | **One dotted route through every mission**, in the order they are played. Numbers start again on each ship, so each ship has its own colour and shape: green circles (Shuttle), orange squares (Cargo ship), purple hexagons (Star Cruiser) |
| Bottom | The chosen mission's symbol, its name, one short line about it, **Explore** (this ship) and a big **Play** |

- A done mission is filled, with a tick. The next one glows. The chosen one has a white ring and is bigger, whether or not it is the next one.
- It opens on the ship with the next mission, with that mission picked.
- **Nothing is locked.** Any ship and any mission can be picked. “Next” is the first built mission, in the order they are played, that this save has not cleared. If all are cleared, it is the last one, and Play says “Play again”.
- A mission that is not built is faint and says “Coming soon”, with no Play button.
- Use shape as well as colour. Where there is motion (the glow), respect reduced motion.
- Touch, keyboard and phone must all work. On a narrow screen, where all the missions cannot be big enough for a finger, one ship's route shows at a time.
- **Back** is in the same place, top left, on every menu page.

**In the code:** Coming soon is written before the line, and Explore stays. Back to base from a mission opens the ship page on that mission, or on the next one if it was just won. The arrow keys go from one mission to the next, on to the next ship, and up to the ships.

**What moves or goes.** The long “What you will learn” text, the “How help works here” text and the shelf of unfound words go. There is no score of any kind: no XP, no rank and no badge for doing well. The win card has the mission’s own badge and the count of brain bonuses. There is no time on the win card and no timer: this is not a speed test.

**One short line for each mission.** These are on the ship page before a child has learned anything, so they keep to plain words and do not say what is wrong. That is why a few differ from the design pictures.

| Mission | Line |
| --- | --- |
| First Hello | Plug in a cable. Say hello. |
| No New Jobs | What is inside, and what is outside? |
| Unplugged | How do we keep in touch with no cable? |
| Two Boxes | One box is now two. What does each do? |
| No Strings | Talk to killbots by radio. |
| Plug It In | Find the broken part. |
| Autopilot Offline | The ship will not fly itself. Why? |
| The Sorting Room | So many cables, so few sockets. |
| Noisy Neighbours | The killbots keep freezing. Why? |
| Nobody Asked | Something came in. Who asked for it? |
| House Numbers | Every device has a number. |
| Take a Ticket | Numbers can run out. |
| Stolen Address | Two devices keep dropping out. |
| The Way Out | Which door leads outside? |
| Stowaway | One radio too many. |
| Full Bars, No Internet | Everything looks fine, but nothing loads. |
| Clean Sweep | The shuttle needs a good clean. |
| Lights Out | Everything at once. |

The line for Stowaway was “Somebody extra is on board.”, but it is a device now and not a somebody. The line for Full Bars, No Internet was “Full bars, but nothing loads.”, but bars are taught in No Strings, so it uses plain words instead.

### Keeping old saves

Children have saves from the game as it is today. None may be lost.

- **The key in the browser's storage stays `suspect-packet-null-v1`.** So do the mission ids.
- **Today a save file always has exactly two players in `slots`**, whether or not anybody has used them, and anything else is thrown away when it loads. The new code must take one to four, and must still read the old two.
- **An old player nobody has used is not a save.** One with no XP, nothing cleared and the name it came with (“Operator 1” or “Operator 2”) is left out, so a child who has never played still gets a first visit. Keep any other, with its name, look and XP as they were.
- **A save from when there were two modes** has `mode` in it, `recruit` or `operator`. It means nothing now. It is left out the next time the save is written, and everything else in it stays. That includes `xp`, from when the game had points, which is never shown or added to.
- **Cleared stays cleared.** Progress is kept by id, so it follows a mission to its new ship. Somebody who had finished the first four levels of the old game finds First Hello and the first three on the cargo ship ticked, and No New Jobs is next.
- **The count of words can go down by one or two**, because “internet” and “access point” are taught in different missions now. That is fine. Cleared missions must not go down.
- **An older copy of the page cannot read the new saves.** If one is left open in another tab, it could write over them. Before step 5 goes live, try it: open the old page, then the new one, then use the old one again.

**In the code:** the page also keeps a spare copy of the save, under `suspect-packet-null-v1-spare`. If an older page has written its two players over the save, the next load puts back the saves it did not know about and keeps what it added to the ones it did. A player nobody used is one named “Operator 1” or “Operator 2” with no XP and nothing cleared, and only in a save an older page wrote. The `saves` check covers every case in the list above.
- The `saves` and `title` checks cover this today. Add: no save at all, one, two, four, an old save with one unused player, an old save with both used, and one from before missions had ids.

### My words

A full page with every word the game teaches, as a word cloud. A word from a cleared mission is bright, has a tick and opens its card. The others are faded with a dashed edge. Four words would give the story away before they are earned (setting, firewall, virus, virus scan), so they show as “?”.

A **word card** has the word, a short plain explanation that is true, the mission that taught it, **Read it to me** and a button to play that mission again. There is no picture on it yet.

## Null

Null is a **hacker** nobody knows, who sabotages things, gets into computers and releases viruses. Null is always far away, and the network is the only way in. The player only ever meets Null through messages. The game calls Null “it”.

What travels from ship to ship is **Null's virus**: a program that copies itself from one computer to another. It spreads across a network by itself, and the proper word for a virus that does that is a **worm**. The game says so once, under Tell me more. Everywhere else it says “virus”, and so does this plan.

### What Null can and cannot do

Null cannot touch anything on board. Through a virus, or through the network, it can change settings and control whatever a computer controls.

| Null can | Null cannot |
| --- | --- |
| Change a setting: what the autopilot listens to, how long a ticket lasts | Pull out a plug, or snap a cable |
| Swap two lines in a list, or give a device a wrong address | Move the access point |
| Copy itself to another computer, if it can reach it over a network | Cross a gap with no network in it |
| Use the radio of a machine it has got into, and send out a Wi-Fi of its own | Have a radio of its own |
| Turn off the lights, because a computer runs them | Hold the breaker. That is worked by hand |
| Send messages | Run a microwave that is not on the network |

That gives the players a rule that is nearly always right. Juno says it at the end of Nobody Asked:

> “If something is **broken**, it is probably bad luck. If something has been **changed**, it might be Null.”

It also teaches that most faults are not attacks, so you check the cable first. Full Bars, No Internet is there to prove it.

### How Null gets about

| Step | From | To | How | Told in |
| --- | --- | --- | --- | --- |
| 1 | Nobody knows | The cargo ship | Nobody knows | Never |
| 2 | The cargo ship | The shuttle | Their networks were joined while they were docked, and the shuttle's firewall lets everything in | Clean Sweep |
| 3 | The shuttle | The Star Cruiser | From dish to dish. The Star Cruiser's firewall lets everything in too | Nobody Asked |
| 4 | The shuttle | The old docking camera on the Star Cruiser's hull | By radio. The camera then guesses the Wi-Fi password | Stowaway |

- **The message did not let it in.** Patch writes to the shuttle in Nobody Asked, an answer comes back, and Null comes in with it. Null could have come at any time, because the door was open. Say so, or it sounds like Patch's fault.
- **Why it waits.** In The Sorting Room and Noisy Neighbours Null's virus is on the shuttle, and Null only listens through it. It can send a message on board, because nothing stops it. That is a clue, and Nobody Asked is the answer to it.
- **Why the shuttle is not cleaned until Clean Sweep.** The scan cannot find the virus until somebody has taught it what the virus looks like. Earth is working on that, and it takes a while.
- **The cargo ship** is cleaned as well. Spool says so in Clean Sweep, so nobody has to worry about it.

### What Null does in each mission

| Mission | What Null does | What the player sees |
| --- | --- | --- |
| First Hello to Two Boxes, Unplugged too | Nothing | Nothing |
| No Strings | It is in the docking radio on the cargo ship's nose, and uses it to send out a Wi-Fi | A network called `not_null` in the Wi-Fi list. Nobody explains it |
| Plug It In | Watches | After the win, one message from “unknown”: “nice cable.” |
| Autopilot Offline | Sets the autopilot to listen to `not_null`. The player met Null in the intro | “going somewhere?”, signed Null. Then, once the player has found it: “hi. i’m null. i changed one setting. took me four seconds.” |
| The Sorting Room | Listens, from the shuttle | After the win: “so that is what a switch does. good to know.” |
| Noisy Neighbours | Listens, from the shuttle | After the win: “mmm. popcorn.” |
| Nobody Asked | Comes in from outside, behind an answer. **Crew find out what it is** | “the door was open. so i said hello.” Then, when the door is shut: “nice door. i am already inside.” |
| House Numbers | Swaps two lines in a list | “two numbers, swapped. you would not believe how easy that was.” |
| Take a Ticket | Sets tickets to last forever | “forever is a nice long time :)” |
| Stolen Address | Gives a device an address that is taken, then turns off the power | As built |
| The Way Out | Changes one setting on one laptop | “i didn’t break it. i just moved the door.” |
| Stowaway | Is found on the Wi-Fi, in an old camera, and shut out | “fine. popcorn1 was a terrible password anyway.” |
| Full Bars, No Internet | Nothing. Juno is sure it was Null | “wasn’t me. mine is down too. this is awful.” |
| Clean Sweep | Is cleaned off the shuttle | “it is only a little list. i am not on it :)” After the win: “i never liked that shuttle. too tidy.” |
| Lights Out | Turns the lights off and changes a setting. The other fault is plain bad luck | “one of these is mine. guess which.” After the win: “ok. that was good. who taught you?” |

- **In The Sorting Room and Noisy Neighbours** there is no red alert, because Null did nothing. The last line of the win card is signed Null.
- Two threads run underneath for anyone who notices. In Noisy Neighbours the crew make the Wi-Fi password easy for film night, and in Stowaway that turns out to be Null's second way in. Visitors from the same film night used up the tickets in Take a Ticket.
- Null writes in lower case, is cheeky, and is never nasty to the player. The game's full name is “Suspect Packet: Null Signal”, so the name is no secret. The name and the mask are in [the intro](#the-intro), before the first mission. Inside the missions they first appear in Autopilot Offline, apart from the network name in No Strings.
- Null is “it”. Nothing about it is frightening: nobody loses anything they cannot get back, and cleaning off its virus is tidying up, not a fight.

### The lights

Null turns off the power in Stolen Address and the lights in Lights Out. It can only do that from far away if a computer runs them, so one does: the **power computer**, a small box beside the breaker in engineering.

| Mission | What Null tells it | What puts it right |
| --- | --- | --- |
| Stolen Address | “Turn the power off” | The breaker, as today. It is worked by hand, and Null cannot reach it |
| Lights Out | “Keep the lights off” | The breaker is on and there is power. Only the lights are out, and the power computer keeps them out until it has been updated |

This also makes Lights Out simpler to build. The network stays on because it has power, so nothing needs batteries.

<a id="the-intro"></a>

### The intro

About 30 seconds, drawn on the page, with a caption for every line and no sound unless the player asks (Read aloud). It plays once for each player, after Begin on New game, and again from Play intro on the start page. Skip is always there, and becomes “Let’s go” at the end. With reduced motion it is six still pictures, stepped through. It is the first place that says who Null is, so the game never has to keep Null a surprise: what stays unknown is **who** Null is, and the virus until the end of Nobody Asked.

Patch tells it himself, as “I”, and says what the player is going to learn. It is **one long shot with no cuts**: one place, with the workshop at one end, the boxes at the other and the sky over the roof. The camera follows Patch, then one message all the way up to the ships, then Null's line all the way down again. Everything speeds up and slows down gently, and nothing pops in or out while it is on the screen.

| Line | Seconds | Caption | Picture |
| --- | --- | --- | --- |
| 1 | 0 to 5 | I am Patch. I fix things with my old friend Spool. | Patch, as the player made him, rolls into the depot. He and Spool wave to each other |
| 2 | 5 to 10 | We will learn how cables carry messages. | Patch goes along to a laptop, and a glowing message sets off from it along a cable |
| 3 | 10 to 15.5 | And what the boxes do: the router, the modem and the gateway. | The message goes through the router and the modem, each with its name. A line is drawn round the two: “Gateway: both in one box” |
| 4 | 15.5 to 21 | We will fly three ships, and fix what goes wrong. | The message goes into a socket in the wall and up the cable behind it, seen as if by X-ray, to the dish on the roof, and from ship to ship, in the order they are played |
| 5 | 21 to 26 | Watch out for Null: a hacker, far away, who likes to break things. | Far off, a mask sends “hello, patch. lights out?”. The camera follows it down to the depot, where the lights dim and the link goes dark, with a cross |
| 6 | 26 to 30 | Fix the ships. Learn how the internet works. Defend them from Null. | Patch holds up a spanner, the light runs back along the cables, the cross turns into a tick, and Spool waves |

The third line names the router, the modem and the gateway before a mission teaches them, on purpose: it says what is to come. After 30 seconds the story is over, and the last picture waits with messages still going by.

It says nothing about a virus or a firewall. Null is cheeky, and nothing in it is frightening.

<a id="who-is-null"></a>

### Who is Null?

Decided: nobody ever finds out, in this game or a later one. The game says that Null is a hacker. It never says who, or why, and no line hints at an answer. The finale keeps Null's last line as written: “ok. that was good. who taught you?”

When a player asks Vega “Who is Null?”, the answer depends on the mission:

| Mission | Vega says |
| --- | --- |
| Until the end of Nobody Asked | “A hacker: it gets into computers that are not its own. Who is it? Unknown.” |
| From the end of Nobody Asked | “A hacker, far away. It sends out a virus: a program that copies itself from one computer to another. Who is it? Unknown.” Under Tell me more: “The virus crosses networks by itself, so its proper name is a worm.” |

Nobody asks how the virus got on to the cargo ship, and nobody says.

## Every networking word, and where it is taught

“T” means the word is only ever under Tell me more, from that mission on, so no mission may rely on it. A word in brackets is a plain word used before the real one. “Old” is the number in the first plan, with 13 levels.

| Word or command | In plain words | Mission | Old |
| --- | --- | --- | --- |
| network | Devices joined together so they can send each other messages | First Hello | 1 |
| message | What devices send each other | First Hello | 1 |
| connected | Joined to the network. Stolen Address also says “online” | First Hello | 1 |
| Ethernet cable | The cable that carries messages. Not the one that brings electricity | First Hello | 1 |
| link light | The little light that says the cable works and something is awake at the other end | First Hello | 1 |
| broadband | The fast line that brings the internet to a home | No New Jobs | |
| satellite | A machine that flies round the Earth, very high up. A dish sends messages up to it, and it sends them down to another dish | Unplugged | |
| LAN | Local Area Network. The small one, on board | Two Boxes | 5 |
| WAN | Wide Area Network. The big one, outside | Two Boxes | 5 |
| gateway | A modem and a router in one box. Named in First Hello, explained in Two Boxes, with its other name, ISP router | First Hello, then Two Boxes | |
| internet | Everybody's networks, joined together. “Earth” in the game | No New Jobs | 2 |
| modem | Turns the line from outside into messages a cable can carry | Two Boxes | 2 |
| router | Joins your own devices together and passes messages in and out | Two Boxes | 2 |
| Wi-Fi | Messages carried by radio | No Strings | 3 |
| signal, bars | How well the radio gets through | No Strings | 3 |
| password (Wi-Fi) | Keeps strangers off, and scrambles what you send | No Strings | 3 |
| swap test (known-good part) | Change one part for one you know works, and see if that fixes it | Plug It In | 4 |
| hardware | The parts you can touch | Plug It In | 4 |
| setting | Something you choose on a screen. You cannot see it by looking at the machine | Autopilot Offline | 7 |
| switch | The sorting room. Sends each message down one cable only | The Sorting Room | 5 |
| hub | An older box that copies every message to every cable | Noisy Neighbours | 6 |
| interference (noise) | Other things making a racket on the same radio | Noisy Neighbours | 6 |
| access point | A box whose only job is to join Wi-Fi to the cables | Noisy Neighbours | 3 |
| 2.4 GHz and 5 GHz | Two sets of radio channels Wi-Fi can use | Noisy Neighbours, T | 6 |
| firewall | A guard on the door between two networks. It lets in answers to you, and stops strangers | Nobody Asked | |
| virus | A program that copies itself from one computer to another | Nobody Asked | |
| worm | A virus that crosses a network by itself | Nobody Asked, T | |
| IP address (house number) | The number that tells the network where to find a device | House Numbers | 7 |
| packet | A small piece of a message, with the address on the front | House Numbers | 7 |
| terminal, `help` | A screen where you type commands | House Numbers | 7 |
| `ping` | Calls an address to see if anything answers | House Numbers | 7 |
| reply, timed out | It answered. Nobody answered in time | House Numbers | 7 |
| ms | Thousandths of a second | House Numbers | 7 |
| `ping earth` | Calls outside. Much slower, because it is much further | House Numbers | 7 |
| server | A computer whose job is answering others. Vega runs on one | House Numbers | 7 |
| DHCP (ticket desk) | The part of the router that hands out addresses | Take a Ticket, T | 8 |
| lease, lease log (ticket) | An address you borrow for a while, and the list of who has which | Take a Ticket | 8 |
| range | The run of numbers the router hands out from | Take a Ticket | 8 |
| set by hand, manual entry | The address was set on the device itself, so the log does not know about it | Take a Ticket | 8 |
| `arp-scan` | Makes every device that is awake say its number | Take a Ticket | 8 |
| MAC address | The name a device is given in the factory | Take a Ticket | 8 |
| 169.254 | The number a device makes up when nobody gives it one | Take a Ticket, T | 8 |
| IP address conflict | Two devices with one address | Stolen Address | 9 |
| `flag`, DUP | `flag` is made up for the game. DUP is short for duplicate | Stolen Address | 9 |
| default gateway | The address of the way out | The Way Out | 10 |
| strong password | Long and hard to guess. Three random words | Stowaway | 11 |
| guest Wi-Fi | A separate Wi-Fi for visitors. Internet only | Stowaway | 11 |
| internet provider (ISP) | The company that runs the line outside | Full Bars, No Internet | 12 |
| hop | One step of a message's journey | Full Bars, No Internet | 12 |
| `traceroute` | Lists the routers on the way, and shows where they stop. The terminal and the tablet have it when Full Bars, No Internet is played again, and the win card tells everybody about it | Full Bars, No Internet | 12 |
| scan (for viruses) | Looks through a computer for the viruses on its list. Not the same as `arp-scan` | Clean Sweep | |
| update | A newer version of a program, with its weak spots mended | Clean Sweep | |

**LAN and WAN, word for word.** These are Vega's lines, from Two Boxes on:

> “LAN means Local Area Network. That is the small one, on board. WAN means Wide Area Network. That is the big one, outside.”

Vega answers on the Star Cruiser with exactly this.

**Words that trip people up.** “Reply” waits for House Numbers, so until then say “answer”, above all in Nobody Asked. “Scan” on its own waits for Clean Sweep: the command in Take a Ticket is always “`arp-scan`”. Null is a “hacker”, a word the intro brings in, but not a “somebody”: say “Null”, “it”, or “has been changed”. Null is not “a virus”: say “Null’s virus”, or “the virus”. Say “device” or “part” where you might say “hardware” before Plug It In. “Setting” waits for Autopilot Offline. The name of the mission “Plug It In” is fine, and so is “packet” in the name of the game.

### What Stolen Address still has to fix

Nothing is left. These were mended when House Numbers and Take a Ticket were built: `ping earth` with no modem says “no reply”, a line under the scan says what DUP is short for, the router's panel says it has two numbers, one for each side, and the switch's panel says what a MAC address is. “Server bay” stays: it is the name of a room, and House Numbers explains servers. The new story changes a few more lines, listed next.

## Lines in the game that must change

The game was built when Null was going to stay a mystery. These are the lines that the new story made wrong. **All of them were changed in step 7**, and “Today” is what they said before. That was when Null was to be a virus. Where the newer story, in which Null is a hacker, changed a line again, “Change it to” gives the newer one. File names are from before step 7 too, all in `src/js/` unless it says otherwise. Of the small touches to Patch's drawing, only the seam and bolts on the dome are done: the joints, grippers and charge light are not.

| File | Today | Change it to | Why |
| --- | --- | --- | --- |
| `71-bridge-cargo-airlock.js`, `ASK` | Who is Null? “Unknown. Null types in lower case and thinks turning the lights off is clever.” | The two answers under [Who is Null?](#who-is-null) | The game says who Null is, and from the end of Nobody Asked that it sends out a virus |
| `72-modem-hub.js`, `modem()` | Juno: “Unplugging keeps Null out, but it does not undo what Null already changed. We still need to find it.” | “Unplugging will not help. Null’s virus is already on board. We still need to find what it changed.” Before Nobody Asked has said “virus”: “Unplugging will not undo anything. We still need to find what is wrong.” | From Nobody Asked the virus is inside, so the modem does not keep it out |
| `36-cargo-ship.js`, `CARGO_NETS` | The comment says `not_null` comes “from somewhere just outside the nose”. Nothing is drawn there | It comes from the **docking radio**, a small aerial on the outside of the nose. Draw it, at the place the signal already comes from. Keep the place, the power and the wall, so the bars do not change | Null is far away, and has to use a radio that is there |
| `80-mission-06-autopilot-offline.js`, the setting found | “Somebody changed a **setting**.” | “A **setting** has been changed.” | It was not a somebody |
| Same file, `solved` | “Null told the autopilot to listen to a Wi-Fi called not_null.” and the three others like it | Keep them. When the network is `not_null`, add one sentence: “It comes from our own docking radio!” Under Tell me more (`debrief.more`): “That Wi-Fi comes from the docking radio on our own nose. Null has got into that too.” | This is where the player learns where `not_null` comes from |
| Same file, the win card | “The autopilot was listening to somebody else’s Wi-Fi.” (and the helm's) | “...to the wrong Wi-Fi.” | The docking radio is the cargo ship's own |
| `80-mission-07-sorting-room.js`, the reveal | “This is the shuttle’s gateway.” “Inside the shuttle’s gateway: ...” and the picture's description | “This is a gateway, just like the shuttle’s.” “Inside a gateway like the shuttle’s: ...” | The shuttle needs its gateway: Null is listening through it |
| `80-mission-11-stolen-address.js`, `solved` | “Null typed .20 into the games console by hand.” | “Null gave the games console the address .20. The router did not, so it was never in the lease log.” (The number and the devices still come from the case) | Null is far away |
| Same file, Spool | “Somebody changed something.” | “So something has been changed.” | As above |
| Same file, Latch | “Somebody set an address by hand on this ship.” | “One address on this ship did not come from the router.” | As above |
| `52-panels.js`, `WORDS.hand` | “Somebody typed the address in, so the lease log does not know about it.” | “The address was set on the device itself, so the lease log does not know about it.” | True whoever set it. The words “set by hand” stay, because that is what real settings pages say |
| `52-panels.js`, the lease log's tip | “A device whose address was typed in by hand never shows up in this log.” | “was set by hand” | As above |
| `52-panels.js`, `use()` and `blackout()`, the power cut | “Power is out. Get to the breaker...” and “No power. Nothing here works in the dark.” | Keep both. When the breaker is used, add Spool in the chat: “A computer runs the power, and Null told it to turn off. The breaker works by hand, so Null cannot reach it!” Draw the power computer beside the breaker | Says how Null can turn the power off |
| `13-missions.js`, `PLAN` | Stowaway: “Somebody extra is on board.” | “One radio too many.” | It is a device |
| `page.html`, the search description | “Walk round a small shuttle...” | “Play as Patch, a robot who repairs networks. Walk him round a small shuttle...” | It never says who you play as |
| `70-menus.js`, `lookPage()` | “Helmet”, “Suit colour”, and “Blue suit” and so on for a screen reader | “Head”, “Colour”, and “Blue” and so on | A robot has no helmet and no suit |
| `10-saves.js`, `GEARS` | “Fin”, “Antennas”, “Hood”, “Ears” | “Fin”, “Antennas”, “Dome”, “Ears”, in the same order | A hood is clothing. Saves keep the number and not the word, so no save changes |
| Comments in `70-menus.js` and the name `operator()` in `21-squad.js` | “the player, the helmet and the colour” | Mend the comments. The name of the function can stay | Nobody playing sees it |
| `page.html`, the search description | “name the device the hacker Null hijacked” | No change in the end | |
| `game.json` (repo root) | “A hacker is inside the ship's network. Find out what Null changed.” | “A virus is loose in the ship's network. Find out what Null changed.” | Shown on the page that lists the games |
| `README.md` | Says only that Null changes settings | Say that Null is a hacker with a virus | It must not claim that before the game does |

**Does Patch look like a robot?** Nearly. The glowing visor, the antennas, the ears and the round joints already match the rest of the squad, and nothing in the drawing shows a face or skin. But boots, a backpack and a hood could also be a person in a suit. So:

| Part | Needs to change? | What to do |
| --- | --- | --- |
| **The look page** | Yes, its words | The two rows above. The page itself stays |
| **The four heads** | Only the hood | Draw a seam and two bolts on it, so it is a metal dome and not cloth. Keep its outline. The fin, antennas and ears are fine |
| **The body**, `operator()` in `21-squad.js` | Not needed, but worth doing | Small touches, with the size and outline kept: a joint at each knee and elbow, grippers for hands, and a charge light on the pack, so that it is a battery |
| **Colours, saves, walking, carrying** | No | |

It is one drawing, used on the ship, in the chat, in the debrief and in the menus, so one change reaches them all. Look at it small, at the size on the ship, as well as big.

**Looked at, and fine as they are:**

- **The rest of what players read** about Patch. It says “you” or the player's name. Nothing calls Patch a person, “they” or “he”.

- **No Strings:** “No lock, and nobody knows whose it is.” Still true at that point. Nobody has found the docking radio yet.
- **Autopilot Offline:** every line Null says, “Null’s choice. Not ours.”, and the replay with killbot 3's karaoke machine.
- **House Numbers and Take a Ticket:** “Null swapped two lines” and “Null changed the ticket time”. Null can do both. Ledger's “somebody types a number in by hand” is about people, and is true.
- **Stolen Address:** “Which device did Null hijack?”, “Null got into one of our devices and changed a setting.”, and all of Null's own lines.
- **Plug It In, Sorting Room, Noisy Neighbours:** no line blames Null. Broken things are bad luck.

**The checks in `tests/run.py`** that look for lines in this table have to change with them: `autopilot`, `settings` and `hurry` (Autopilot Offline), `sorting` (the reveal) and `playthrough` (Stolen Address and the power cut). `title` covers the look page. The word lists need “firewall” and “virus” at Nobody Asked.

---

# The shuttle missions

<a id="mission-1-first-hello"></a>

## First Hello

**State:** built. It was Welcome Aboard. **Id:** `welcome`. **Teaches:** network, Ethernet cable, link light. Also how to move, use things and read the Intel chat. **Length:** about 3 minutes. **Ship:** shuttle, parked in the hangar at the depot. **Nothing is faulty.**

Patch carries a laptop on to the shuttle, plugs it into the gateway, and sends Spool a hello on the pilot computer.

Welcome Aboard used to be on the big ship, with Juno at the helm and Vega to ask. It moved to the shuttle, and the plug panel, the carried laptop, the message along the cable and the speech bubble came with it.

**Setting the scene**

- Patch starts outside, on the hangar floor by the side door, facing right, carrying the laptop. Nothing is in reach. The first line of the to-do list is “Go in through the open door of the shuttle”, the arrow points at the door until Patch is inside, and walking in ticks it.
- Spool is inside, between the tech workstation and the helm. Pip is with Patch. The tech workstation below the gateway is empty, and its label is “Tech workstation”.
- The pilot computer and the cargo computer are plugged in and lit. The WAN end of the gateway is behind its small metal door. Poke it: “That is a job for another day.”
- Outside, the broadband cable runs from a post on the hangar floor into the shuttle, and nobody mentions it.

**Opening panel** (Spool's picture)

| | What it says |
| --- | --- |
| Heading | Welcome aboard, {name} |
| Spool | “It’s me, Spool, your old friend! I look after the cables here. The door is open, so come in. Put your laptop on the tech workstation, plug it in, and send me a hello!” |
| Below | How to move, how to inspect |
| Button | Let’s go |

When it closes, Pip says in the chat: “I’m Pip, your drone. Anything people tell you is kept here, in Intel.”

**To-do list**

| Step | What it says |
| --- | --- |
| 1 | Put your laptop on the tech workstation |
| 2 | Plug two cables into your laptop |
| 3 | Plug the loose end into the gateway |
| 4 | Go to your laptop and send Spool a hello |

The arrow goes with the steps: the door, the workstation, the gateway, and the workstation again.

**The laptop and the gateway are two things in two places.** Nothing on the laptop's screen opens the gateway, and nothing on the gateway sends the hello. The player walks between them, which is the first thing the mission teaches: a cable has two ends, and each goes into a device.

**Step 1. The tech workstation.** Walk to it and press “Put it down”. If nobody moves for 8 seconds, Pip says: “Tap the floor where you want to go. Arrow keys work too.”

**Step 2. Try it, then plug it in.**

1. **The laptop's screen.** A message is ready: “To: Spool. Hello!” The battery says 9%. Press “Send hello”, and it says **Not connected**. The next button is “Find the cables”. The battery matters: a laptop with no power would show nothing, and the point is that power and messages are separate things.
2. **The laptop's sockets.** As today: a power cable with a lightning mark, an Ethernet cable with an envelope, a round socket and a square one.
3. **Out of the close-up.** With both cables in the laptop, the button is “Back to the shuttle”. The Ethernet cable now runs out across the floor, well short of the gateway, with a ring round its plug. Spool says: “One end is still loose. Plug it in at the gateway.”
4. **The gateway.** Walk to it and press “Plug in the cable”, for a close-up of the gateway. Two sockets on board are taken, two are free, and the one for outside is behind its door. Either free socket is right. A taken one: “That one is in use. Find an empty one.” Then “Back to the shuttle”, and Spool says: “The link light is on! Now go back to your laptop.”

| | What it says |
| --- | --- |
| Wrong shape | That does not fit. Look at the shapes. |
| Power goes in | That is the **power cable**. It brings electricity. The battery is filling up. |
| Ethernet goes into the laptop | That is an **Ethernet cable**. It carries messages. Now the other end needs somewhere to go. |
| Over the gateway | This is the gateway. Every cable on board ends here. Find an empty socket. |
| The other end goes in | Click! Two lights came on. That is the **link light**. The cable works, and something is awake at the other end. |
| Then | Your laptop and the two computers are one small network, here on board. You are part of it now. |

The link light is dark until both ends are in. With one end in, nobody is at the other end, and the loose end is drawn hanging from the laptop in its close-up, and lying on the floor of the shuttle. If the laptop is looked at before the gateway, its screen says: “**Not connected.** The other end of your cable is loose. Plug it in at the gateway.” If the gateway is done before the power cable, the workstation opens the two sockets again for the power. The sockets are called Socket 1 to 4, and the shut one Closed socket.

**Step 3. Send hello.** Back at the laptop, press “Send hello”. The panel closes and one bright envelope goes along the laptop's cable, through the gateway, and along the pilot computer's cable. Any tap skips it.

| | What it says |
| --- | --- |
| Pip, as it leaves | “There it goes, along the cable!” |
| Spool | “Hello, {name}. Loud and clear.” |

**Crew lines**

| When | What it says | Tell me more |
| --- | --- | --- |
| Spool, at the start | “You could just say hello. But I want to see it on my screen.” | |
| Spool, “What is a network?” | “Devices joined together so they can send each other messages. We have a small one in here.” | |
| Spool, with cables in hand | “See a little light next to a plug? If it is on, that cable is alive.” | First rule of fixing anything: look for that light. If it is off, start with the cable. |
| Cargo computer | “This one keeps the list of what we carry. Today that is you and a laptop.” | |
| The big hangar door | “That is the big hangar door. We are not going out today.” | |

**Win card**

| | What it says |
| --- | --- |
| Badge | First hello |
| What you learned | Your laptop joined a **network**: devices joined together so they can send each other messages. An **Ethernet cable** carried your hello. The network on board is small: just the things on this shuttle. |
| Own up | The gateway did more than join two cables: it chose which cable to use. |
| Tell me more | Your hello went along your cable, through the gateway, and along Spool’s cable. The **link light** proves the cable reaches something that is turned on. It does not prove your hello arrived. Spool’s answer did that. At home the things joined together in one house make a network like this one. |
| Field mission | With a parent, look at the back of your TV or games console. Can you find a square socket like your laptop’s? Is a cable in it? Look, but do not unplug anything. |

<a id="mission-2-come-in-earth"></a>

## No New Jobs

**State:** built. It was Come In, Earth. **Id:** `orders`. **Teaches:** broadband, internet, and that what is on board can work when the way out does not. **Length:** about 4 minutes. **Ship:** shuttle, parked in the hangar at the depot. **What is faulty:** the broadband cable has worked loose from the gateway. Nobody did it.

Patch's jobs come from the repair depot, on the Fix List. Today the list is empty. A message on board still arrives, and one to the depot does not, so the trouble is on the way out. Patch plugs the cable back in, and the Fix List loads, with Beacon's call for help at the top.

**Setting the scene**

- Patch starts by the laptop table. The laptop is on it, plugged into socket 2, and lit.
- Spool is on the right, below the cargo computer.
- The small metal door on the gateway hangs open. The blue cable's plug lies on the floor below it, and its light is out. The three lights on board are on.
- Outside, the broadband cable runs from a post on the hangar floor, marked “To the depot”, into the top of the shuttle.

**Opening panel** (Spool's picture)

| | What it says | Tell me more |
| --- | --- | --- |
| Heading | No new jobs | |
| Spool | “Our jobs come from the repair depot, on the **Fix List**.” “Today it is empty. Nothing has come in at all. Is it us, or is it them?” | Grown-ups call a place like the depot a **helpdesk**, and each job on the list a **ticket**. |
| Button | Let’s find out | |

**To-do list**

| Step | What it says |
| --- | --- |
| 1 | Send two messages from your laptop |
| 2 | Look at the gateway |
| 3 | Plug the broadband cable back in |
| 4 | Read the Fix List |

**Step 1. Two messages.** The laptop says “Fix List: empty” and has two buttons: “Message the cargo computer” and “Message the depot”. Each closes the panel and the envelope travels. It ends with a tick, or with a cross where it stopped.

| | What it says |
| --- | --- |
| Cargo computer | It arrived! Everything on board is fine. |
| Depot | It stopped at the gateway. It cannot get out. |

With both sent, two lines stay on the laptop. Then a guess, with nobody marked wrong: **“Where is the trouble?”** Answers: *On board* / *On the way out*. Spool: “Let’s have a look at the gateway.”

**Step 2. The gateway.** A close-up.

| | What it says | Tell me more |
| --- | --- | --- |
| On board, three lights on | Four sockets are for things on board. All their lights are on. | |
| Outside, light off | The one by itself is for the **broadband** cable, which brings the internet in from outside. Its light is off! | They can fail separately. Everything on board can work perfectly with no way out, so test both. |
| Spool, if they guessed “On the way out” | “You called it.” | |
| Spool, if not | “Surprised? Most people are.” | |

**Step 3. Plug it in.** The gateway again, with the loose plug. Two sockets are empty: socket 3 and the outside socket, which has a small world and an arrow over it. The plug fits both, so the shape does not help this time.

| | What it says |
| --- | --- |
| Instruction | This is the broadband cable, from outside. Where does it go? |
| Socket 3 | It fits, but nothing happens. That socket is for things on board. This cable comes from outside. |
| Outside socket | Click! The light is on. The depot can hear us. |

Then Spool: “It worked itself loose when we parked. Cables do that.” A wrong socket costs nothing and the plug can be moved at once.

**Step 4. The Fix List.** One envelope comes down the broadband cable, through the gateway, and along a cable to the laptop. Then the laptop shows the list:

| | What it says | Tell me more |
| --- | --- | --- |
| 1 | **Beacon, on the cargo ship:** “We have broken down! We have five killbots on board and we are late. Can anybody help?” | Grown-ups call a place like the depot a **helpdesk**, and each job on the list a **ticket**. |
| 2 | A greenhouse on the Moon: the sprinklers will not stop. *Another Tech Mech has it.* | |
| Below | Beacon’s call has been waiting since breakfast. Spool: “That one is ours!” | |
| Button | We’ll take it | |

Pressing the button wins the mission.

**On replay** one of three short messages from the depot is on the panel too. The fault is the same.

**Crew lines**

| When | What it says |
| --- | --- |
| Spool, step 1 | “Send one to the cargo computer and one to the depot. Watch where they go.” |
| Spool, step 2 | “One of those lights is off. Which one?” |
| Spool, “Where do jobs come from?” (a button) | “From the repair depot, on Earth. Anybody who needs help sends it a call, and it goes on the Fix List.” |
| Pilot computer | “No new messages.” |

**Win card**

| | What it says |
| --- | --- |
| Badge | Line open |
| What you learned | What is **on board** and what is **outside** can fail separately. Messages on board still arrived with the **broadband** cable out. Broadband is our way to the **internet**: everybody’s networks, joined together. |
| Own up | At home the line outside often has a plug of another shape, so it cannot go in the wrong hole. |
| Tell me more | A message on board goes in one side of the gateway and out to the other computer. One for the depot goes out of the socket by itself, and down the broadband cable. They can fail separately, so test both. The four sockets are for your own devices. At home the socket for the line outside may say Internet, DSL or Line. |
| Field mission | With a parent, look at the back of your internet box, which may be called a gateway. Can you find a row of sockets? Which socket goes outside? Look, but do not unplug: someone may be using it. |

**How it is built**

- `S.ports` and `boxLinks()` decide which lights are on and `boxTrip()` how far a message gets. The wrong socket is real state too: the plug is drawn where the player put it.
- The plug panel is `socketPanel()`, shared with First Hello.
- `dock: true` on the mission draws the hangar and the broadband cable in place of the dish's beam.
- A cable on board is never the loose one: the mission would teach the opposite of its name.
- The hangar is open to wander in, with its props from `BAY` and `RACKS` in `35-shuttle-box.js`. The shuttle takes off at the end of Unplugged, not here.

<a id="unplugged"></a>

## Unplugged

**State:** built. **Id:** `unplugged`. **Teaches:** satellite, and that the line outside can be changed while everything on board keeps working. **Length:** about 4 minutes. **Ship:** shuttle, parked in the hangar at the depot. **Nothing is faulty.** It is the last mission on Earth: at the end the shuttle takes off for the cargo ship. Satellite is met here first, and not on the cargo ship.

Beacon's job is on the Fix List, but a shuttle cannot fly with the broadband cable plugged into it. Patch checks the depot can hear him, unplugs the cable at the post in the hangar, and finds that messages on board still arrive while the depot goes quiet. The gateway changes over to the dish by itself the moment the cable is out, with nothing to plug in. It looks plugged into the dish, but the dish cannot see the sky in the hangar, so nothing gets out. Patch presses the big button by the hangar door, the door rolls up, the dish finds the satellite, the depot answers again, and the shuttle takes off.

**Setting the scene**

- As in No New Jobs: Patch by the tech workstation, the laptop on it in socket 2, Spool between the workstation and the helm.
- The broadband cable runs from the post, marked “To the depot”, into the roof and down to the outside socket. Its light is on. The big hangar door is shut.

**Opening panel** (Spool's picture): heading “Unplugged”. “Beacon is waiting for us. But a shuttle cannot fly with a cable plugged into it.” “How will we keep in touch with the depot?” Button: Let’s find out.

**To-do list**

| Step | What it says | What happens |
| --- | --- | --- |
| 1 | Send the depot a message | It arrives, down the broadband cable |
| 2 | Unplug the broadband cable at the post | Out in the hangar. The post's light goes out |
| 3 | Send two messages from your laptop | The cargo computer's arrives (“Everything on board still works”). The depot's goes up the cable to the dish and stops at the shut door, with a cross there (the gateway was already on the dish from the moment the cable came out). The dish swings from side to side, its waves end at the door, and its cable stays joined. Spool: “The gateway is trying the dish. It cannot see the sky. Press the big door button!” The gateway and the laptop both say the dish is chosen, with its light on, but that it cannot see the sky yet |
| 4 | Press the button to open the hangar door | Rings go out from the button. It sinks and turns green, the door rolls up on the sky with a satellite high up, and the dish swings and sends waves up to look for the satellite, with no message on the line. When it has found it, a still dashed beam joins the two, ready. Nothing travels until the player sends the message again from the laptop |
| 5 | Send the depot a message by satellite | The envelope goes up to the satellite, more slowly. “It arrived, by satellite! It went all the way up into space and back down.” Tell me more: about 36,000 km up, so even at the speed of light a message and its answer take about half a second |
| 6 | Take off from the helm | The refuelling hose comes off, the engines light up green, and Spool says “Hold on to something! Next stop, the cargo ship.” The win is banked at once, and the win card follows |

Spool has a button, “What is a satellite?”: “A **satellite** is a machine that flies round the Earth, very high up. Our dish sends messages up to it, and it sends them down to a dish at the depot.” The button says “Not yet” until step 4, and at step 4 the door says to press the button beside it.

**Win card**

| | What it says |
| --- | --- |
| Badge | Off the cable |
| What you learned | Our way **outside** changed from the **broadband** cable to a **satellite** dish, and everything **on board** kept working. Broadband comes in by cable. A satellite link goes through the air, up into space and back, so it works where no cable can reach. |
| Own up | A real gateway must be made ready before it can swap to a dish by itself, and a real dish has its own small box. We left those out. |
| Tell me more | The dish needs a clear view of the sky, so it could not connect with the hangar door shut. A gateway that can swap like this often has two outside sockets, one for each way out. Ours has one. Satellite is slower than broadband, because the message goes such a long way. Ships, planes and farms far from any town use it. |
| Field mission | Look out for dishes on roofs near you. Which way do they point? Most of them point at the same part of the sky, where the satellites are. |

**How it is built**

- `S.bb` is 0 once the cable is out at the post, `S.line` is `'dish'` once the gateway has changed over (as the second test message lands), `S.hangar` is set when the button is pressed, and `S.seek` while the dish is still finding the satellite. `lineDead()` in `35-shuttle-box.js` turns them into the outside light, and `boxTrip()` sends a message to the depot by way of `SAT`, the satellite, once the line is the dish's. Every message and light comes from them.
- The post is `bbpost`, a thing of this mission's own, drawn by `wallBox()`. The button, `doorbtn`, is one of the hangar's things (`BAY`), and `S.press` makes rings go out from it. `shuttleDish()` draws the dish, searching or still, and `depotHall()` rolls the door up.
- A save from before the button, with a `dish` step to plug the cable in by hand, loses that step and has the gateway changed over, when it is next played.
- `S.leaving` starts the take-off, and `step()` starts it again if the page is loaded in the middle.

---

# The cargo ship missions

All four happen on the cargo ship, with the shuttle docked at the back. Beacon, Spool and Crumb come aboard, each only where they have a part. See [Who is where](#who-is-where) and [The cargo ship](#the-cargo-ship).

<a id="mission-3-two-boxes"></a>

## Two Boxes

**State:** built on the cargo ship. **Id:** `boxes`. **Teaches:** modem, router. Also: change one thing, then test. **Length:** about 5 minutes. **Nothing is faulty.**

On the shuttle one box did everything. Here the same jobs are split between two. The player turns each one off and sees what stops.

It works on the cargo ship because every cable ends at the router. Turn the router off and everything on board stops. On the Star Cruiser it would not work: the switch is a separate box there, so devices can still talk to each other with the router off.

**Opening panel** (Beacon's picture)

| | What it says |
| --- | --- |
| Heading | All aboard |
| Beacon | “I’m Beacon. You came! We have been stuck here for two days. Can you check our network? Spool is beside the two boxes.” |
| Button | Let’s test it |

**To-do list**

| Step | What it says |
| --- | --- |
| 1 | Look at the two boxes |
| 2 | Send two messages from the helm |
| 3 | Turn the modem off and test |
| 4 | Turn the router off and test |
| 5 | Answer three calls for help |

**Step 1. The two boxes.** They are “Box 1” and “Box 2” until the player has looked at each one.

| | What it says | Tell me more |
| --- | --- | --- |
| Router | This is the **router**. Everything on board plugs in here, and it passes messages between them. A message for Earth goes out of the WAN socket. | Your own devices plug into the LAN sockets. The router works out which way each message needs to go, and sends the ones for outside through the WAN socket. |
| Modem | This is the **modem**. The line to Earth comes in here. It turns what arrives into messages a cable can carry. | A modem is a translator, and it works both ways. At home the line is fibre, cable or phone wire from the street. |
| Under the modem | At home the line comes in from the street. | |
| When both are seen | Spool: “The shuttle’s gateway is both of these in one. Some call it an ISP router, or just the router.” | |

**Step 2. Two messages.** From the helm to the cargo computer, and to Earth. Both arrive. The chart appears with its first row filled in.

| Message to | Cargo computer | Earth |
| --- | --- | --- |
| Everything on | ✓ arrives | ✓ arrives |
| Modem off | ✓ arrives | ✕ stops at the router |
| Router off | ✕ never leaves | ✕ never leaves |

Every cell is written down from what the envelope really did. Nothing is filled in by hand.

**Step 3. Modem off.** Turn it off, then guess: “The modem is off. What will still arrive?” *Both messages / Only the one to the cargo computer / Neither.* Nobody is marked wrong. Send both again. The one on board arrives: “Messages on board do not need the modem.” (Tell me more: “On board is the LAN, and nothing on it has changed.”)

**Step 4. Router off.** The modem comes back on by itself, so only one thing has changed. Same question, same two tests. Nothing arrives: “Everything plugs into the router, and the router is off.” (Tell me more: “Look at the link lights. Everything on the LAN has lost its own.”)

**Step 5. Three calls for help.** At Spool, with a curtain across the back wall while Spool breaks something. For call C the cargo computer's cable is pulled out, and hangs loose until the call is answered. Three big buttons: **Router**, **Modem**, **One device’s cable**. The chart stays on show. When the mission is played again the calls come in any order, and the chart waits behind a button, “Check the chart”.

| Call | What it says | Answer |
| --- | --- | --- |
| A | “We can message each other. We cannot reach Earth.” | Modem |
| B | “Nothing works. Not Earth. Not each other.” | Router |
| C | “I’m stuck! Everyone else is fine.” | One device’s cable |

The replies to right and wrong picks say “the helm”. The autopilot is plugged into LAN 3 and dark: “Asleep. That is a job for another day.”

**Crew lines**

| Who | What it says |
| --- | --- |
| Spool | “Turn it off, then send both messages again.” |
| Beacon | “I listen to space all day. At the moment it is very good at being quiet.” |
| Crumb | “I did not touch the boxes. I looked at them. From quite close.” |
| Ledger | “Twelve crates. Five killbots. One of you. I am keeping a list.” |

**Win card**

| | What it says |
| --- | --- |
| Badge | Two boxes |
| What you learned | The **router** joins your own devices together and passes messages in and out. The **modem** joins them to the line outside. In many homes one box does both jobs: a **gateway**, also called an **ISP router**, or just “the router”. |
| Own up | Really, a home router has more than one machine inside it. |
| Tell me more | The row of LAN sockets is a machine of its own, and a later mission is about it. And some boxes from an internet company are only a router, with the modem separate. Two good questions when something stops: who is stuck, and can they still reach each other? One device alone: start with its own cable. Everybody, on board too: look at the router. Only the way out: look at the modem. If the modem has its lights on, look further along the line. |
| Field mission | With a parent, find where the internet comes into your home. Is it one box or two? Look, but do not unplug: someone may be using it. |

<a id="mission-4-no-strings"></a>

## No Strings

**State:** built on the cargo ship. **Id:** `strings`. **Teaches:** Wi-Fi, signal, Wi-Fi password, and that Wi-Fi is not the internet. **Length:** about 6 minutes. **What is faulty:** nothing is broken. One killbot is too far away.

The killbots have no cables, because robots that roll about cannot have one. They listen by radio. Patch gets a tablet, joins the Wi-Fi, and finds out why the killbot at the far end is so hard to reach.

**Setting the scene**

- Patch starts in the cargo bay, near the cockpit door. Beacon is in the cockpit. Crumb is by the cargo computer. Spool is near the router.
- Every thing that carries messages is labelled except the autopilot.

**Opening panel** (Beacon's picture)

| | What it says |
| --- | --- |
| Heading | Roll call |
| Beacon | “I’m Beacon. I need to know all five killbots are awake. They have no cables! Come and get a tablet.” |
| Button | On my way |

**To-do list**

| Step | What it says |
| --- | --- |
| 1 | Get the tablet from Beacon |
| 2 | Join the ship’s Wi-Fi |
| 3 | Walk to the far killbot. Watch the bars |
| 4 | Call the roll |
| 5 | Choose: cable or Wi-Fi? |
| 6 | Unplug the modem. Send two messages |
| 7 | Plug the modem back in. Quick! |

**Step 1. The tablet.** Seen from all sides, it has no square socket.

**Step 2. Join the Wi-Fi.** Beside Beacon the list shows Cargo Ship (locked, 4 bars), `not_null` (no lock, 4 bars: it is loud, and Autopilot Offline needs it to be. It comes from the docking radio on the nose, which Null has got into. Nobody knows that yet, and nobody says) and K3 karaoke (locked, 2 bars). Picking a wrong one says why not. The name Cargo Ship is also printed on the front of the router, and Beacon points it out. Under Tell me more: “Never join a network just because it has no lock. You cannot tell who is listening.” The password is three words, tapped in order or typed.

| | What it says | Tell me more |
| --- | --- | --- |
| Connected | **Connected!** The router has a radio inside it. It hears your tablet, and passes your messages on. | One for the whole panel: Like most home ones, this router has a radio as well as sockets. The password also scrambles what you send, so anyone without it hears nonsense. On most Wi-Fi the capital letters in it matter. Here they do not. A LAN is everything joined together on board, by cable or by radio. |
| LAN | You are on the **LAN** now, and you have no cable at all. | |

**Step 3. Walk and watch the bars.**

| Where | Bars | What it says |
| --- | --- | --- |
| Cockpit | 4 | “Four bars. Loud and clear.” |
| Bay, near the cockpit door | 3 | Pip says nothing |
| Bay, middle | 2 | “Two bars. It is getting quieter.” |
| Far end, beside K-1 | 1 | “One bar. Only just.” |

At K-1 the signal check shows the last reading at each of the four places side by side: “The **signal** fades as you walk away. Walls make it worse.” Under Tell me more are the same four readings as numbers out of 100, and: “The signal spreads out as it travels, and every steel wall soaks some of it up. With one bar, messages still get through, but some have to be sent twice. A cable is the same at any distance on this ship.”

**Step 4. Roll call.** New. The tablet has one button, “Call the roll”. One wave goes out from the router, and the killbots answer in turn: K-5, K-4, K-3 and K-2 straight away. K-1 does not. The tablet tries again by itself, and half an answer comes back: “...ere!” The player then chooses what would help. Nobody is marked wrong.

| Answer | What happens |
| --- | --- |
| Shout louder | K-1: “I heard THAT. The radio did not.” |
| Turn the lights on | “Radio does not mind the dark.” |
| Bring K-1 closer | K-1 shuffles along to the near end of the row, beside K-5. Its bars go from one to three. “Here! I have been here the whole time.” |

This is real state: K-1 moves, and its bars come from the same sum as the tablet's. It stays there until the mission ends.

**Step 5. Cable or Wi-Fi?** Opens by itself after the roll call.

| Device | Pick | What they say |
| --- | --- | --- |
| Helm | Cable ✓ | “Good choice. It never moves, so give it the steady one.” |
| | Wi-Fi | “That would work. But it never moves, and a cable is steadier. Try the cable.” |
| Tablet | Wi-Fi ✓ | “Good choice. It goes where you go.” |
| | Cable | “There is no socket for one. Have another look.” |
| Pip | Wi-Fi ✓ | Pip: “Thank you. I like flying.” |
| | Cable | Pip: “I got as far as the door. Then I ran out of cable.” |

**Steps 6 and 7. The modem.** The modem is in the cockpit. The question is “The modem is unplugged. Can your tablet still reach the cargo computer?” The message to the cargo computer goes by radio to the router, then by cable, and arrives. Crumb: “Got it! I have hardly touched it.” The one to Earth stops at the router.

When both are sent: “So **Wi-Fi is not the internet**. Wi-Fi joins you to the ship. The modem joins the ship to Earth.” Under Tell me more: “Even four bars only tell you about the radio between you and the router. Nothing on the way to the cargo computer needs the modem.”

Beacon: “Now plug it back in before Earth notices. Quick!” Plugging it in wins.

**Crew lines**

| Who | What it says |
| --- | --- |
| Beacon | “Watch the bars as you walk. I can still hear you. Just about.” |
| Spool | “No cable? At all? I need to sit down.” |
| Ledger | “One tablet, borrowed. I would like it back with no jam on it.” |
| Crumb | “I am guarding the cargo computer. Nobody has touched it. I have touched it a bit.” |
| Killbots | “K-1 is at the back. K-1 is always at the back.” |

**Win card**

| | What it says |
| --- | --- |
| Badge | No strings |
| What you learned | **Wi-Fi** carries messages by radio. Cables are steady but stay put. Wi-Fi roams but fades. And **Wi-Fi is not the internet**. |
| Own up | At home, most chat apps go out to the internet and back, even to reach the next room. |
| Tell me more | Wi-Fi is the radio between your device and the router. After that it is cables. It can work perfectly with no internet at all. Our signal fades in a straight line. Real Wi-Fi drops quickly at first, then slowly. And our messenger goes straight to the cargo computer. A chat app that goes out to the internet would have stopped with the modem. |
| Field mission | With a parent, stand by your internet box and look at the Wi-Fi bars on a phone. Now walk to the furthest room. Where do they drop? What is in the way? |

**As built**

- `signal()` asks the place for its radio and its walls. On the cargo ship it is `100 − 0.09 × distance to the router − 17 × walls`, with no walls in the cockpit, one in the bay and two in the airlock. That gives four bars beside Beacon, three by the cockpit door, two in the middle of the bay, one beside K-1 and none in the airlock.
- With no signal at all, in the airlock, a message from the tablet goes nowhere, and the tablet says so. It is not written down as a test.
- A tap on the killbots during the walk takes the player all the way to K-1, then the signal check opens.
- K-1 is drawn on its own, and `S.k1` says how far along the row it is.
- The three networks are in `CARGO_NETS`, which Autopilot Offline uses too. `not_null` comes from just outside the nose with a power of 140 and one wall, so it has four bars all over the cockpit and none at the far end of the bay.
- The docking radio is drawn there, on the outside of the nose, in `holdShell()`.

<a id="mission-5-plug-it-in"></a>

## Plug It In

**State:** built on the cargo ship. **Id:** `plug`. **Teaches:** finding a fault by swapping one part at a time. **New words:** swap test, hardware. **Length:** about 6 minutes. **What is faulty:** a cable that looks perfect. A wire has snapped inside. Nobody broke it. Old cables do that.

The first mystery: one clue proves it.

**Story, first time.** The cargo computer says “Not connected”. Its list says what is in every crate, and Ledger will not let the ship move until somebody has read it.

| Opening panel (Spool's picture) | What it says |
| --- | --- |
| Heading | The missing list |
| Spool | “Spool here. The cargo computer has gone quiet, so nobody knows what is in the crates. One part is broken. Let’s find out which!” |

The ticking is a crate of alarm clocks. Crumb, after the win: “I KNEW it was clocks.”

**Suspects.** The cargo computer, its Ethernet cable, and its socket on the router.

**What the player does**

1. **Opening panel,** with “Remind me”: network, Ethernet cable, link light, router.
2. **Look.** The cargo computer has power but no link light. Its cable, under a magnifying glass: “No cuts, no kinks. Looks fine.” Its socket on the router is clean, with its light off. Looking proves nothing, and that is the point. This step can be skipped.
3. **Test.** Spool's test bench, in the cargo bay. Three slots: device, cable, socket. Each holds the old part, marked “?”, or a spare marked “✓”. Swap parts, then press **Plug it in** and watch the link light.
4. **Prove it.** One clue to Beacon. A wrong call costs nothing. A clue that proves nothing costs nothing: “It looks fine? Then why did you pick it? Show me a test.”
5. **Mend it.** The same three slots. Only the broken part stays changed.

| Parts changed | Light | What Spool says | Clue saved |
| --- | --- | --- | --- |
| None | Off | “This is how we found it. No light.” | None |
| One, not the broken one | Off | “No light. So it is not the cargo computer. Put it back, then try another part.” | It is not that part |
| Only the broken one | On | “The light is on! And you changed only one part. So now you know which one.” | **Proof** |
| Two, with the broken one | On | “Good! Which one was it? You changed two parts. Put one back, and plug it in again.” | None |
| Two, without the broken one | Off | “Two good parts, and still no light. So it has to be the old one.” | **Proof** |
| All three | On | “Three good parts. Of course it works! Put the old ones back, one at a time.” | None |

**The rest**

- **False leads.** Crumb was seen near the cable: “I know how this looks. I drove past that cable. I did not drive over it.” When it is played again there is one more. Ledger: “That is the oldest socket on the router. I have the receipt.”
- **Hints.** Change one part at a time, and watch the light. Then: try changing only the cable.
- **Crew.** Beacon: “I hear plenty from the crates. Nothing from the computer.”
- **Win card.** The badge is “Fault found”. “You changed one part at a time for one you knew worked. That is a **swap test**. The computer, the cable and the socket are **hardware**: the parts you can touch.”
- **Own up.** Some broken cables still light the link light, but messages go missing on the way. Under Tell me more: change two parts at once and you cannot tell which one it was, hardware can break without looking broken, and really you carry the spares to the fault, not the parts to a bench. And with a bad socket you would use another one, if one was free.
- **After the win.** One message from “unknown”: “nice cable.” Nobody says who it is.
- **Field mission.** With a parent, find something at home that could be fixed by swapping one part. A torch with a flat battery will do.
- **On replay.** The bad part is any of the three, on any of the three devices with a cable. Each device needs a story of its own. Helm: “Nobody can steer.” Autopilot: “Its link light is out. It is asleep most of the time, but it should at least have a light.” If the device itself is broken, it gets a new part, not a replacement. If the socket is the broken part, the extra false lead is Spool: “Somebody moved that machine yesterday. I do not like it when things get moved.” The last message names the part: “nice socket.”

**As built.** A mission's `judge` says who hears the evidence, here Beacon. The test bench is at (930, 440) in the bay, with Spool beside it, and the device that works is the laptop from the shuttle. A stretch of each device's cable lies on the floor, where it can be looked at. Autopilot Offline can use `judge` too.

<a id="mission-6-autopilot-offline"></a>

## Autopilot Offline

**State:** built on the cargo ship. **Id:** `autopilot`. **Teaches:** a setting can be wrong when every part is fine. **New word:** setting. **Length:** about 6 minutes. **What is faulty:** the autopilot is set to listen to the wrong Wi-Fi. Null changed it.

Null's first real move, and the first mission where swapping parts cannot help. Everything the player can touch works. The link lights are all on. The ship still will not go.

**Story.** The cargo ship is ready to fly to the Star Cruiser. Patch presses Go at the helm, and nothing happens.

**How the autopilot works.** It can take its orders from one place at a time, and a setting says which: the cable from the router, or a Wi-Fi network. It should be the cable. Null has set it to a Wi-Fi called `not_null`. That comes from the cargo ship's own **docking radio**, a small aerial on the outside of the nose that helps ships find each other. It has a computer in it, and Null has got into that too. So orders arrive at its socket, and it is not listening there. Its link light is still on, because a link light only says that the cable is alive.

**Setting the scene**

- Patch starts in the cockpit, near the door. Beacon is by the captain's chair, Spool by the router, Crumb and Ledger in the bay.
- The engines glow faintly. The autopilot's screen says “Waiting for orders”. No mask and no pink anywhere until the setting has been found.
- The helm has a big **Go** button. The name “Cargo Ship” is on a sticker on the router.

**Opening panel** (Beacon's picture), with “Remind me”: router, link light, Wi-Fi, swap test

| | What it says |
| --- | --- |
| Heading | Ready to go |
| Beacon | “I’m Beacon. Five killbots, all packed. The Star Cruiser is waiting. Press Go at the helm!” |
| Button | Let’s fly |

**To-do list**

| Step | What it says |
| --- | --- |
| 1 | Press Go at the helm, in the cockpit |
| 2 | Find out why the autopilot will not fly (“The helm, the autopilot and Spool are all in the cockpit”) |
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
| Speed (when it is played again) | Slow | “Cargo ships are slow. That is normal.” |
| Signal | Four bars | “A strong signal. But who from?” Saves a clue: “Autopilot: four bars.” It proves nothing on its own |
| Listening to | Wi-Fi: `not_null` | **This is the one** |

The player can compare it with the sticker on the router. When they tap the right line:

> That is not our Wi-Fi! Every part works. Somebody changed a **setting**. A setting is something you choose on a screen. You cannot see it by looking at the cable.

Then Null: “hi. i’m null. i changed one setting. took me four seconds.”

**Step 3. Prove it.** One clue to Beacon.

| | First time |
| --- | --- |
| Beacon asks | “What is stopping the autopilot?” |
| Suspects | The autopilot's cable, the router, the autopilot's setting. When it is played again, the helm's setting as well |
| False lead | Crumb: “I bumped that cable yesterday. Gently. It was like that when I bumped it.” The link light is on, and a new cable changes nothing |
| When it is played again | Ledger: “The helm is the oldest thing on this ship. I would start there.” It sends messages perfectly well |
| A weak clue | Four bars: “Four bars from whom?” |
| Wrong call: the cable | “Spool put a new one in. Did that help?” |
| Wrong call: the router | “The cargo computer heard us. That went through the router.” |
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

| Who | What it says |
| --- | --- |
| Beacon | “It worked before. Then it stopped. Nobody dropped it.” |
| Spool | “Want a new cable on it? Ask me. Then press Go and see.” |
| Crumb | The false lead |
| Ledger | “I wrote down every part of that autopilot. Nobody asked me to write down the settings.” When it is played again, the extra false lead |

That line of Ledger's says “settings”, so it only shows after the word has been taught. Before that: “I wrote down every part on this ship. They are all still here.”

**Win card**

| | What it says |
| --- | --- |
| Badge | Back on course |
| What you learned | Every part worked, but a **setting** was wrong. The autopilot was listening to somebody else’s Wi-Fi. A strong signal does not mean it is the right one. |
| Own up | Really, most machines with a cable and Wi-Fi use the cable without being told. |
| Tell me more | When every part passes, look at the **settings**. A swap test would never find one that is wrong. And the bars only tell you how strong a network is, not whose it is. A real autopilot would also check who an order came from before doing it. And joining a network with no password is never a good idea, for a ship or a phone. |
| Field mission | With a parent, look at the name of the Wi-Fi your tablet or TV has joined. Is it yours? |
| Last line, from Null | “fine. fly. i will find something else to press.” |

**Hints.** The order got there, so the cable is fine. Is the autopilot listening? Then: read the name on the router, and the name on the autopilot.

**On replay.** The wrong setting is on the autopilot or on the helm, which also has one saying how it sends its orders. If it is the helm, its envelope goes out by radio and off the ship, and the autopilot never hears a thing. “The helm's setting” joins the suspects. The wrong network is `not_null` or K3 karaoke. Every line of text must still be true.

**To build**

- `hacked: true`, so it gets the red alert and Null in the debrief. `TAUGHT.null` becomes 6, and so does `TAUGHT.setting`.
- The red alert starts after step 1, not when the mission opens.
- One function that says whether an order arrives and whether it is heard, from the cables and the settings. The helm, the autopilot, the envelope and the ending all ask it.
- Flying: the engines, the stars and the Star Cruiser in the window.
- The debrief with Beacon, from Plug It In.

**Changed in step 7.** The docking radio is drawn, and the player hears about it once the case is solved. Null is named and met here, and nobody finds out about its virus until Nobody Asked.

**As built**

- `order(to)` in the mission is the one function. From the helm's setting, the autopilot's setting and `cargoLinks()` it gives the way an order goes, whether it arrives and whether it is heard. Go, the helm's test, the screens and the flight all ask it.
- Both the helm and the autopilot have a screen, every time. Before the first Go the autopilot is asleep and says to press Go first, so the setting cannot be found before the alert.
- The helm's test and its screen appear on the helm after the first Go, so that step 1 has one button.
- Null's first message, “going somewhere?”, is signed “???” in the chat, with the mask. The name comes with “hi. i’m null.”
- The signal on a screen is worked out by `signal()`, so it is four bars for `not_null` and one for K3 karaoke. With one bar the line says “One bar. And who from?”, and the win card says “The bars do not say whose Wi-Fi it is” in place of the line about a strong signal.
- On replay the suspects are the autopilot's cable, the router and both settings. The other setting's alibi and the router's are worked out from the case: with the helm's setting wrong, the order never reaches the router.
- Spool swaps the cable only when asked, and only after the first Go. The cable keeps its colour.
- While it flies, the view reaches further forward and the Star Cruiser comes in from ahead of the nose, facing the cargo ship, rather than in the window, which is too small to see it in. Juno's call and Crumb's line are a panel with a Dock button, as well as in the chat.

**Step 6a, The Sorting Room and Noisy Neighbours** (built)

- A mission can move a thing on the big ship by giving its id again in `things()`, and lay cables of its own with `cables()` and `via()`. Everything goes back where it was for the next mission.
- Null only watches in both: no alert, and the last line of the win card is signed Null.
- The ship's own switch panel and hub say “message” until House Numbers and leave out addresses, and the MAC note waits for Take a Ticket.

**Step 6b, House Numbers and Take a Ticket** (built)

- Every result comes from `S.c.addr` (who really has which number). `S.labels` is only what the list claims, and the star map follows the number: nothing says by hand where it lands.
- The packets on the floor carry the real numbers, so somebody who watches them can see a packet for .20 go to the games console.
- The text never says a mission's number, because one may be added before these. Nor does it say how Null got in, or who Null is.

---

# The Star Cruiser missions

Each of these has a debrief at the ops table with Juno, as Stolen Address does. The first three need one clue, and the rest need two. Clean Sweep happens on board the shuttle, and Spool does the debrief. “On replay” is what changes. The first play is always the version described.

**Where to find what today's game already has:** the sorting puzzle and the hub are in `61-switch.js` and `72-modem-hub.js`, the terminal is in `60-terminal.js`, and a debrief with two culprits is in `tests/two-faults.js`.

<a id="mission-7-the-sorting-room"></a>

## The Sorting Room

**New:** what a switch does: one cable for each device, and each message goes down only the cable meant for it. Nothing else. **Place:** the rec deck and the server bay. **Crew:** Spool and Latch. Patch's first time on board the Star Cruiser.

- **Settled.** One idea, one fault. The games console stays on the Wi-Fi, exactly as in Explore, and the rec deck keeps nothing but the wall screen, the console and the sofa. There is no small switch on the rec deck in this mission (there is one in the operations bay in Lights Out), and no hub (that comes in Noisy Neighbours) and no “what do the broken things share?” puzzle: with one broken device there is nothing to compare.
- **On arrival.** The crew use the welcome lines Welcome Aboard had on the big ship, before it moved to the shuttle. Juno, if you try the captain's chair: “That is my chair.”

  | Who | What they say |
  | --- | --- |
  | Juno | You found me. Now do it the clever way. Go to your desk and send me a hello. |
  | Ledger | {name}. Bunk room. One laptop. You are now officially on my list. |
  | Latch | New face. I have my eye on you. |
  | Beacon | You made it! Your desk is at the far left. |
  | Crumb | I did not scratch that laptop. It came like that. |
  | Vega | Welcome aboard, {name}. I am Vega, the ship’s AI. Ask me anything. Except about the airlock. |

  In the game they are changed to fit games night: Patch comes across from the shuttle dock, and nobody sends anybody to a desk.
- **Why a switch?** A short first puzzle, with Spool in the server bay. Spool has the cargo ship's router on the bench, with three LAN sockets, and a whole armful of cables to plug in. After three there is nowhere to put the next one. “A router only has a few sockets. So we use one of these.” The switch has a socket for everybody, and one cable from it goes to the router.
- **Symptom.** It is games night, and the wall screen on the rec deck goes blank. Everything else, the console included, is fine.
- **Suspects.** The games console (Latch's pick, and on a replay maybe the smart fridge), the main switch in the server bay, the wall screen.
- **Culprit.** The wall screen: its cable has come out of the main switch, so the link light on it is off. Fix: plug it back in.
- **The clue that proves it.** “Main switch: only the message for the wall screen got nothing back. And the link light on the wall screen's cable is off.” Pip saves it once Patch has been the main switch and looked at the wall screen. Alone, each is weaker: the switch test says the screen is silent but not why, and the light says nothing about whether the switch is to blame. Looking at the console saves “working, on the Wi-Fi”, which is a clue against it, not proof.
- **Before the debrief.** Juno wants Spool's puzzle and the sorting done too, as well as the proof.
- **False lead.** Latch blames the console, because it was the loudest. It is on the Wi-Fi, so the cable has nothing to do with it. When it is played again, Latch may blame the smart fridge, and Ledger points out that the router is fine, as it is for everything else.
- **Main puzzle.** Be the main switch: sort messages down the right cable by the name on the front (the game in `61-switch.js`, with names instead of numbers). The console and Pip are on the Wi-Fi, so their messages go to the cargo bay and out by radio. The message for the wall screen comes back with nothing, which is the hint. Then look at the wall screen: its link light is off.
- **Tool.** Following the cable by eye: stand by the wall screen and its cable lights up.
- **The reveal.** After the fix and before the win card, Spool opens up the gateway from the shuttle: a modem, a router and the radio for the Wi-Fi, all in one case. And behind the sockets marked LAN is a small switch. “You have had one of these all along.”
  - What it says: “See the sockets marked LAN? Behind them is a little **switch**.”
  - Tell me more: “That is how two computers on the shuttle could swap messages. The Star Cruiser needs a bigger switch, so it has a box of its own.”
- **Own up.** A real switch goes by a name each device is given in the factory, not the name we call it. Under Tell me more: that name comes in a later mission, and you add a switch at home too, when the box runs out of sockets.
- **To build.** Nothing new on the ship. The reveal needs a drawing of a home box, open and from the back.
- **On replay.** Only who Latch blames, the console or the smart fridge, and Ledger's extra line about the router.
- **Field mission.** With a parent, look at the sockets on the back of your internet box. How many are there for your own devices? How many are in use? Look, but do not unplug.

<a id="mission-8-noisy-neighbours"></a>

## Noisy Neighbours

**New:** interference, the access point, and where to put one. **Place:** the mess and the cargo bay. **Crew:** Beacon and Crumb.

- **The access point.** On the cargo ship the Wi-Fi came from inside the router. This ship is too big for that, so the radio is in a box of its own, joined to the switch by a cable. You can put it where it is needed. That is an **access point**, and this is the first mission to say so.
- **Symptom.** It is film night. Every so often the killbots freeze and Pip drops to the floor. Then, two minutes later, they are fine.
- **Suspects.** The access point, the killbots' batteries, the microwave in the mess.
- **Culprit.** The microwave. Somebody moved the access point into the mess so the film would play better, right beside it.
- **The clue that proves it.** “Microwave on: half the messages go missing. Microwave off: none.”
- **False lead.** Flat batteries, says Beacon, but the killbots show 90%. The bars are the interesting part: they stay high while messages fail. The signal is strong, but the noise is louder.
- **Main puzzle.** Placing the access point, as the fix once Juno has heard the proof. First Patch tests the Wi-Fi from the tablet with the microwave on and off. Four spots, each with a live view of where the signal and the noise reach: the mess shelf (beside the microwave), behind the fridge (metal in the way), the rec deck (too far from the killbots), the cargo bay wall. The noise shade comes from the same figures as the messages lost, drawn as stripes so it is not only a second colour. Where the stripes pack together, the noise drowns the signal. The cargo bay wall wins, which is where the ship has it on every other mission.
- **Tool.** The signal meter from No Strings, with a line for noise under the bars: Quiet, Some or Loud.
- **A planted clue.** Beacon mentions that the Wi-Fi password was changed to something easy for the visitors. Nobody comments. See Stowaway.
- **Own up.** A microwave leaks a tiny bit of radio. It is safe for people, but loud to Wi-Fi. Under Tell me more: microwave ovens and a lot of Wi-Fi share the same radio channels, around 2.4 GHz. Most Wi-Fi can also use 5 GHz, well away from the microwave, and at home that is often the easiest fix.
- **On replay.** The noisy thing is the microwave or an old cordless baby monitor, which Crumb uses to listen to killbot 5 snoring. It stays in the mess, so the best spot is always the cargo bay wall.
- **The hub.** The word `hub` is taught here, as a side word, not part of the lesson: the old box in engineering has its name from this mission on, and its panel and “What if it was a hub?” on the switch's panel (see The Sorting Room) work from here. Nothing in the mission is about it.
- **Field mission.** With a parent, look at where your internet box lives. Is it in the open, or behind a TV or inside a cupboard? Is the microwave close by?

<a id="mission-9-nobody-asked"></a>

## Nobody Asked

**State:** built. **Id:** `firewall`. **Teaches:** a firewall guards the door between two networks, and it does not remove what is already inside. **New words:** firewall, virus. Worm is only under Tell me more. **Length:** about 6 minutes. **Place:** the operations bay and the server bay. **Crew:** Juno and Latch. Spool is on board the shuttle, and is only a voice. **What is faulty:** the firewall in the router is set to let everything in. Null did not change it. It came like that.

**Story.** Patch sends Spool a message on the shuttle. Spool's answer comes back. So does something else, and nobody asked for it.

**How it works.** The shuttle has a network of its own, so for the Star Cruiser it is *outside*, like Earth. A message to it goes out through the router and the modem to the dish, and across to the dish on the shuttle. Everything that comes in takes the same way back, through the router. The guard on that door is the **firewall**. It remembers who we have written to, so it can tell an answer from a stranger. It has one setting, which says what may come in.

**Setting the scene**

- Patch starts in the operations bay beside Juno, with the tablet in hand and joined to the Wi-Fi. The tablet does the sending, so nobody has to walk back to a desk.
- Latch is in the server bay, by the modem. Spool's usual place there is empty.
- No mask and no pink anywhere until the setting has been found.
- The router's panel has a new row, “Door to the outside”.

**Opening panel** (Juno's picture), with “Remind me”: LAN, WAN, router, modem, setting

| | What it says |
| --- | --- |
| Heading | Where is Spool? |
| Juno | “I’m Juno. Spool is out on the shuttle, and I need my torch back. Send a message and ask!” |
| Button | Let’s ask |

**To-do list**

| Step | What it says |
| --- | --- |
| 1 | Send Spool a message |
| 2 | Find out how the other message got in. Try the wall screen in the rec deck, and the modem and the router in the server bay |
| 3 | Tell Juno, at the ops table |
| 4 | Put it right |
| 5 | Send Spool another message |

**Step 1. One goes out, two come back.** The player watches the message leave: by radio to the access point, by cable to the switch and the router, out through the modem and from dish to dish. Then Spool's answer comes back the same way and lands on the tablet: “It was in the biscuit tin. Do not ask.” Right behind it comes a second envelope, grey, with a question mark on it. It comes in by the same door and goes to the wall screen, which now says: “hello, big ship”.

Juno: “Who sent *that*?” In the chat it is signed “???”, as Null's first message is in Autopilot Offline.

**Step 2. Find out.** Three things to look at, in any order. Each saves a clue.

| Look at | What it shows | Clue |
| --- | --- | --- |
| **The wall screen** | “Messages sent today: none. Messages received: one.” So it did not ask for anything | “Wall screen: got a message, and had not sent one.” |
| **The modem** | All its lights are on. “It turns what comes down the line into messages. It does not choose which ones.” | “Modem: working. It passes on everything, both ways.” |
| **The router** | A list of what came in through the door, and the setting. See below | “Firewall: set to let in everything, asked for or not.” **Proof** |

There is also a test on the tablet: **Wait and watch.** Send nothing for a moment. Another grey envelope comes in anyway. “We sent nothing, and something still came in.” It shows that Patch's message did not cause it. On its own it proves nothing about which part let it in.

**The router's door**

| Row | What it says |
| --- | --- |
| What came in | Spool’s answer: **we asked**. A message for the wall screen: **nobody asked**. When it is played again there is an older line too: last night, for the games console, nobody asked |
| Door to the outside | **Everything** |

When they tap the setting:

> This is a **firewall**. It guards the door between our network and outside. It should only let in answers to us. It is letting in everybody!

Under Tell me more: “It can tell an answer from a stranger, because it remembers who we wrote to. Nobody told it to check.”

The red alert starts, with the mask: “the door was open. so i said hello.”

**Step 3. Prove it.** One clue to Juno.

| | First time |
| --- | --- |
| Juno asks | “What let it in?” |
| Suspects | The wall screen, the modem, the firewall's setting. When it is played again, the switch as well |
| False lead | Latch: “It came in through the modem. I was standing right here. I say we arrest the modem.” It did come that way. So does everything else |
| When it is played again | Ledger: “The switch passed one on to the wall screen. I saw the light blink.” It did its job: the message had the wall screen's name on it |
| A weak clue | Wait and watch: “So nobody asked for it. Then what let it in?” |
| Wrong call: the wall screen | “I have not sent a thing all day. How could I ask?” |
| Wrong call: the modem | “Everything comes through me. Spool’s answer did too. It is not my job to choose.” |
| Wrong call: the switch (played again) | “By the time it got to me, it was already inside.” |
| Solved | “The firewall was set to let in everything. Spool’s answer came in, and so did something we never asked for.” |
| Solved, Tell me more | “It did not check who had been asked. Spool’s answer was asked for. The other one was not. One setting makes the difference. Nobody changed it: it came like that.” |

**Step 4. Put it right.** The setting again, as a list to choose from. Any choice can be tried, and the sample envelopes show what it does.

| Let in | Spool's answer | The stranger | What happens |
| --- | --- | --- | --- |
| Everything | ✓ | ✓ | “That is how it is now.” |
| Nothing | ✕ | ✕ | “Very safe. Now Spool cannot answer us either.” Not accepted |
| **Answers to us, and nothing else** | ✓ | ✕ | Right |
| Anything from the shuttle (when it is played again) | ✓ | ✓ | “The stranger came from the shuttle as well.” Not accepted |

**Step 5. Try it.** Patch sends Spool one more message: “Bring biscuits.” The answer comes in. The grey envelope gets as far as the router, and stops there with a cross. Latch: “Not today.”

**The twist.** Then the wall screen lights up again: “nice door. i am already inside.” The router's list is open beside it, and nothing new is on it. This message did not come from outside.

Vega has been reading the first one, and has worked out what it is:

| | What it says | Tell me more |
| --- | --- | --- |
| Vega | “Null is a hacker. It sends out a **virus**: a program that copies itself from one computer to another. That virus was on the shuttle, and now it is here too.” | One for the whole scene: This kind of virus crosses a network by itself, so its proper name is a **worm**. One copy is on the shuttle, and one is on board. A firewall checks what comes through the door. It does not search the rooms. |
| Pip | “But we shut the door!” | |
| Vega | “The firewall stops the next one. It cannot take out one that is already in.” | |
| Juno | “If something is broken, it is probably bad luck. If something has been changed, it might be Null. Keep your eyes open.” | |

Then: “Is it my fault? I wrote to the shuttle.” is a button. Juno: “No. The door was open before you wrote a word. You are the one who shut it.”

**Crew lines**

| Who | What it says | Tell me more |
| --- | --- | --- |
| Juno | “I asked one question. Why did I get two answers?” | |
| Latch | The false lead | |
| Ledger | “Messages out: one. Messages in: two. That does not add up.” When it is played again, the extra false lead | |
| Beacon | “From in here, the shuttle is outside. It has its own little network.” | The shuttle is parked one metre away, and it is still outside. It has a LAN of its own, so to us it is WAN. |
| Crumb | “I did not write it. I would have used capital letters.” | |
| Vega | “I read every message. That one was very rude. It did not say please.” | |
| Spool, by message | “It was in the biscuit tin. Do not ask.” | |

**Win card**

| | What it says |
| --- | --- |
| Badge | Doorkeeper |
| What you learned | A **firewall** guards the door between your network and outside. It lets in answers to you, and keeps strangers out. Null is a hacker, and its **virus** got in before the door was shut. |
| Own up | Your box at home almost certainly does this already, without being asked. |
| Tell me more | The usual setting is: let our own messages out, let the answers back in, and stop everything else. Real firewalls do not look at who is writing but at numbers on the front, and some owners let a few strangers in on purpose, to run a game for friends. A real **worm** also needs a weak spot in the computer it lands on. And no firewall stops a thing that somebody carries on board or downloads themselves. |
| Field mission | With a parent, look for the word “firewall” in the settings of a computer or your internet box. Is it on? Look, but do not change it. |
| Last line, from Null | “good door. shame about the timing.” |

**Hints.** One of the two messages was an answer. Did anybody ask for the other? Then: everything from outside comes in through the router. What is its door set to let in?

**On replay.** The stranger's message goes to the wall screen, the games console or the fridge, and that one is a suspect. The wrong setting is “Everything” or “Anything from the shuttle”. There is one more suspect, the switch, and one more false lead, Ledger's. Ledger's line names the device the stranger's message went to. Patch asks Spool for something else. Vega's last scene is shorter: “It is Null’s virus again.” Every line of text must still be true.

**As built**

- `lets(from, asked, set)` in the mission is the one function. What came to the door is kept in `S.came`, and the list, the wall screen, Ledger's count and the ending are worked out from it.
- The wall screen says `I`, like every other suspect in the game. “What let it in?” and not “who”, so that nobody is accused.
- “By hand” waits for Take a Ticket, so the win card says “carries on board”.
- `notYet()` holds back “firewall” until the setting is found, and “virus” until Vega says it: Vega's questions and the router's usual row would give them away.
- The everyday envelopes that go round the ship stay away from the wall screen and the modem, or they would contradict “Messages received: one”. `silent()` does it.
- Everything watched can be shown again from the beginning if the page is loaded again in the middle, and is counted once.
- The win is kept as soon as the stranger has been stopped, before the twist.

**What it needed**

- `TAUGHT.firewall` and `TAUGHT.virus` at Nobody Asked, two entries in `WORDS`, and the row “Door to the outside” in the router's panel from this mission on. From House Numbers on it says “Answers to us, and nothing else”. Vega gets “What is a firewall?” and the second answer to “Who is Null?”. That one waits for the twist, because `taught()` is true for the whole mission.
- One function that says whether something from outside gets in, from the setting and from what we have sent: `lets(from, asked)`. The envelopes, the router's list, the sample envelopes and the ending all ask it. Nothing is written down by hand.
- `radioTrip('shuttle')` for the big ship: the way to Earth as far as the dish, then across to the shuttle. The shuttle needs a small dish on its outside. Inside, it already has one on the roof.
- A grey envelope with a question mark, for `follow()`, and one that stops at the router. `stuck` does that already.
- `hacked` is a getter, as in Autopilot Offline: true from when the setting is found.
- The tablet's panel: a few messages to send, “Wait and watch”, and what came back.
- Say “answer” and never “reply”, which waits for House Numbers. Leave out addresses, packets and “log” too.

<a id="mission-9-house-numbers"></a>

<a id="mission-10-house-numbers"></a>

## House Numbers

**New:** IP addresses, packets, the terminal and `ping`. **Place:** the rec deck and the operations bay. **Crew:** Ledger.

- **Symptom.** Juno sends the star map to the wall screen. The mission opens with it on its way: three packets with .20 on the front, from Vega's server to the games console.
- **Suspects.** The wall screen, the games console, the switch, the label list on the terminal.
- **Culprit.** The label list, a setting. Null swapped two lines, so the wall screen's label says .20 and the console's says .12, and it is really the other way round.
- **The clues that prove it (2).** “The label list says .20 is the wall screen.” “With the games console unplugged, .20 stopped answering.” One shows what the list claims, the other shows what is true. “With the wall screen unplugged, .20 still answered” does just as well, and so does the same test on the other one of the two. A number only counts as gone quiet once it has answered, but the two pings can come in either order.
- **False leads.** The console looks like a thief. The switch looks like a bad sorter, but it sent the packets exactly where the address said.
- **Main puzzle.** Unplug one device, `ping` an address, see whether it still answers, plug it back in. Only one device can be unplugged at a time. It is the swap test from Plug It In with a new tool. Then, once Juno has heard the proof, swap the two lines back and watch the map arrive.
- **The label list** opens by itself the first time the terminal is used, and has a button there after that. Each device's panel shows its label too, copied from the list.
- **Null.** The red alert and Null's messages only start once a test has shown that the list is wrong.
- **Tool.** The terminal, with `help` and `ping` only. Each command has a button, and can be typed as well. Numbers appear on the packets from here on, and `ping earth` shows that further away means slower.
- **Teaches in passing.** A long message is cut into packets, each with the address on the front. The router has two numbers, one for each side. Vega runs on a server and answers at .3.
- **Own up.** Really, you could also look up a device's number in its own settings. Ours were locked for the night. Under Tell me more: silence does not always mean nobody is there, because some devices are set to ignore `ping`.
- **When it is played again** Latch has one more false lead.
- **On replay.** Which two of the four devices are swapped, which of them the map is for, and their numbers.
- **Field mission.** With a parent, find the IP address of a phone or laptop in its Wi-Fi settings. Does it start with 192.168 or 10?

<a id="mission-10-take-a-ticket"></a>

<a id="mission-11-take-a-ticket"></a>

## Take a Ticket

**New:** how addresses are handed out (the lease log, DHCP), `arp-scan`, MAC addresses. **Place:** the server bay and the operations bay. **Crew:** Ledger and Latch.

- **Symptom.** An inspector's tablet joins the Wi-Fi and shows full bars, but says “No address”. It cannot send a thing.
- **Suspects.** The tablet, the access point, the field laptop, the ticket time setting on the router.
- **Culprit.** The ticket time setting. Null changed it from one day to forever. Visitors from film night took tickets and went home, and none ever came back to the desk. The router has ten to give in this mission, .10 to .19, and all ten are out. (The killbots, Pip and the ship's own machines have numbers kept aside for them.)
- **The clues that prove it (2).** “Lease log: ten tickets, ten taken, kept forever.” “`arp-scan`: six of those ten do not answer.”
- **False leads.** The tablet has full bars, so it is not the Wi-Fi. The field laptop does not answer the scan either, but it is on its desk, asleep, and still needs its ticket. One visitor's phone does answer: it is down the back of the rec deck sofa.
- **The tablet** stands on a crate in the cargo bay, close to the access point, because that is where a device really has four bars.
- **Gathering.** The log shows who has each ticket. After a scan it also shows who answered. The clue “six of those ten do not answer” needs both, in either order. The red alert and Null's messages start then.
- **Main puzzle.** This is the fix, once Juno has heard the proof. Put the lease log beside the scan and free a ticket that nobody needs. Five of them are safe. Free the sleeping laptop's and Ledger stops you: “Wake it up and two devices have one number. That is a whole other case.” Then set the ticket time back to one day. The choices are one minute, one day and forever, and one minute is refused because everybody would be back at the desk all the time.
- **Tool.** The lease log and `arp-scan`. The second column of the scan is the MAC address, the name a device is given in the factory. `arp-scan` works by asking the whole ship “who has this number?”
- **Sets up Stolen Address.** Ledger: “Some devices never take a ticket. Somebody types the number in by hand, and my log knows nothing about it. They had better not pick one from my range.”
- **Own up.** Most routers have far more than ten numbers, so at home this is rare. It can happen in a busy café. Under Tell me more: the router hands out addresses with DHCP, and a real device with no ticket often makes up an address starting 169.254. If you ever see one, this is why.
- **When it is played again** Spool has one more false lead.
- **On replay.** Which visitor's device was left behind, who is asleep (the field laptop, the games console or the wall screen, and that one is a suspect), and the numbers.
- **Field mission.** With a parent, find the list of connected devices on your own router. Is there anything on it that left weeks ago?

<a id="mission-12-stolen-address"></a>

## Stolen Address

**State:** built. **Id:** `stolen`. **Teaches:** two devices cannot share a number. **Place:** the whole ship. **Null:** steals an address, then tells the power computer to turn everything off.

[null-signal.md](null-signal.md#the-mission-stolen-address) says how it plays. It has a “Remind me” list with the words from House Numbers and Take a Ticket, and when it is played again Latch has one more false lead and the addresses at the switch have to be looked up. Its own up: “The flag command is only in this game. ping and arp-scan are real.” Its field mission is: “With a parent, look at the Wi-Fi settings on a phone or laptop. Is its address automatic, or set by hand?”

<a id="mission-13-the-way-out"></a>

## The Way Out

**State:** built. **Id:** `wayout`. **Teaches:** the default gateway, the setting that says where the gateway is. **New words:** default gateway. **Place:** the operations bay and the server bay. **Crew:** Ledger and Crumb.

- **Builds on the shuttle.** “You met a gateway on the shuttle. This setting says where ours is.” Somebody who has not played First Hello is told instead that a gateway is the way out of a network.
- **Symptom.** The field laptop can message anyone on the ship but cannot reach Earth. Everything else can.
- **To-do list.** “Find out what the field laptop can reach, and what it cannot.” “Find out what is different about it.” “Prove it to Juno.”
- **Suspects.** The laptop's gateway setting, its cable, the switch, the router, the modem.
- **Culprit.** The gateway setting. It should be .1, the router. Null changed it to .3, which is Vega.
- **The clues that prove it (2).** “From the field laptop: the ship answers. Earth does not.” “Way out: the terminal says .1. The field laptop says .3.” What Vega says about the stray packets can stand in for the first.
- **False leads.** Crumb unplugged the modem last night and put it back, and it is fine. Spool gave the laptop a new cable, which made no difference. The laptop's address is different from the terminal's, but it is meant to be. When it is played again Latch also says that the laptop got a new number yesterday, which is true and is not the fault.
- **Tool.** `ping` from the laptop and from the terminal, to compare. The laptop has the terminal's window, with `ping` and `help` only. With the modem unplugged nobody reaches Earth, so that counts for nothing.
- **Main puzzle.** Two settings cards side by side, the laptop's and the terminal's. Press every line that is different (name, IP address, way out), then say which one should be the same. Not every difference is a fault. The words “default gateway” only appear once it is found, and so do the red alert and Null: “i didn’t break it. i just moved the door.”
- **The fix.** Once Juno has heard the proof, pick the right number for the way out. A wrong one is explained, and the laptop's own number “would be talking to itself”. Then three packets marked “Earth” go out through the router.
- **Best moment.** Vega: “Somebody keeps handing me packets for Earth. I am not the post office.” This is true. A computer that is not a router just drops them.
- **Win card.** Badge: Way finder. Null: “one little number. that is all it takes.”
- **Own up.** The gateway normally arrives with the ticket, so it only goes wrong when somebody sets it by hand. Under Tell me more: a device also has a setting that tells it which numbers count as on board.
- **On replay.** Which device is wrong (the laptop, the wall screen or the fridge, the ones with a cable), and where its gateway points: at Vega, at another device, or at a number nobody has.
- **Field mission.** With a parent, find the word “Router” or “Gateway” in a phone's Wi-Fi settings. What number is it?

<a id="mission-14-stowaway"></a>

## Stowaway

**State:** built. **Id:** `stowaway`. **Teaches:** strong passwords and guest Wi-Fi. **New words:** strong password, guest Wi-Fi. **Place:** the whole ship, ending at the back airlock. **Crew:** Latch, Ledger and Beacon.

- **Null in this mission.** Null's virus is on board already, since Nobody Asked. This is a second way in, for when somebody throws it out. Vega says that only if the player asks, and the question is only there once Null has spoken.
- **Symptom.** The Wi-Fi is slow tonight, and the access point has 11 radios on it. Latch counts 10.
- **To-do list.** “Find out who is on the Wi-Fi, and should not be.” “Find out how they got in.” “Find out where they are, with the tablet.” “Prove it to Juno.” The first two can be done in either order.
- **Suspects.** An old docking camera, the Wi-Fi password, the inspector's tablet, the smart fridge, the karaoke killbot, the access point.
- **Culprit.** The Wi-Fi password, a setting. It has been “popcorn1” since film night. The unknown device is how Null used it, but the easy password is the fault.
- **The unknown device** is the ship's own: an old **docking camera** on the outside of the hull, by the back airlock. It has a small computer and a radio, nobody has used it for years, and it is on nobody's list. Null got into it by radio, from the shuttle. Then it guessed the password and joined the Wi-Fi as “definitely-a-toaster”. Nobody stuck it there, and nobody is to blame. It can be seen on the hull from the start, by anyone who looks.
- **Why the firewall did not stop it.** It guards the line to the outside. Wi-Fi is another way in, with a lock of its own, and the lock is the password. Latch: “I have been guarding the front door. There was a window!”
- **The clues that prove it (2).** “Lease log: a ticket for definitely-a-toaster, which is not on the crew list.” “Access point log: 40 wrong passwords, then the right one.” `arp-scan` shows that the two are the same device, by its MAC address, and where it is will do for who it is as well.
- **False leads.** Killbot 3 really is streaming karaoke, but it is on the list. The inspector's tablet is new, and allowed. The fridge downloads a lot of pictures of cheese, by cable. When it is played again, Spool has fitted a louder aerial.
- **Main puzzle.** Three short parts. Press the name in the lease log that is not on Latch's crew list. Then the tablet's meter listens for that device and not the Wi-Fi: walk to where it is loudest, the back airlock, and look out of the window. Then, after the debrief, lock up: choose the strongest of four passwords (the old one, the old one with clever letters, somebody's name, three random words), and say which Wi-Fi each of five joins, the ship's or the guests'.
- **Shutting Null out.** Changing the password drops everyone. The killbots slump and Pip sinks to the floor until they have joined again. Players defend and fix. The camera tries its old password once more and gets a cross. Spool will bring it in and clean it, and needs no help from the player.
- **Nobody is blamed.** Juno: “We made it easy because visitors needed it. Next time, we make the right thing easy.” That is what guest Wi-Fi is for: it reaches the internet and nothing on the ship.
- **Win card.** Badge: Door keeper. Null: “fine. popcorn1 was a terrible password anyway.”
- **Own up.** Some real viruses do guess Wi-Fi passwords, from a list of easy ones. But an ordinary tablet cannot listen for one device like ours does. Under Tell me more: there is a quicker way to guess: record one device joining, then try millions of passwords on another computer, and the access point never knows. That is why long beats clever. Device names and MAC addresses can be made up as well.
- **On replay.** The name it joined with, which of the ship's old machines it is (the docking camera, a signal lamp or a dust sensor), the weak password, and how many tries it took.
- **Field mission.** With a parent, check your home Wi-Fi password. Is it long? Could it be three random words? Does your box have a guest Wi-Fi?

<a id="mission-15-full-bars-no-internet"></a>

## Full Bars, No Internet

**State:** built. **Id:** `fullbars`. **Teaches:** the internet provider, and testing one hop at a time. **New words:** internet provider, hop. **Place:** tablet in hand, from the cargo bay to the server bay. **Crew:** Beacon.

- **Symptom.** The Wi-Fi shows full bars and nothing from Earth will load. Film night is in danger.
- **To-do list.** “Work out the way from the tablet to Earth.” “Find out how far a message gets.” “Look at the first part that does not work.” “Prove it to Juno.”
- **Suspects.** The tablet, the access point, the router, the modem, the line outside.
- **Culprit.** The line outside, at the relay to Earth. The provider calls it “a small meteor situation”. The meteors can be seen round the relay, and no beam reaches it.
- **The clues that prove it (2).** “The router answers a ping. Earth does not.” “Modem: power on, ship side on, line light off.”
- **False leads.** Full bars, which only describe the radio to the access point. The modem, because in Two Boxes it was the modem: but this time its power light is on, and turning it off and on changes nothing. And Null, which is blamed and did nothing. There is no red alert. When it is played again, Spool has dusted the modem with a wet cloth.
- **Main puzzle.** On the tablet, put the journey in order (tablet, access point, router, modem, the line, Earth), then test it one hop at a time, near end first. The same list fills in with what each test found. Testing Earth first is allowed: it shows that something is wrong, and not where. The first hop that fails is where to look.
- **Tool.** `ping` from the tablet, in the terminal's window. The terminal has a cable, so what it can reach is a clue as well. When it is played again both have `traceroute`, which asks every router on the way in one go. The first time, the win card mentions it under Tell me more, as a command to look forward to.
- **The fix.** You cannot mend this yourself, and working that out is the win. The player picks which three facts to send the provider, out of six. While they wait, everything on board still works, so the film plays from Vega's server.
- **Win card.** Badge: Pathfinder. Null: “see? sometimes things just break. i missed the film too.”
- **Own up.** You often cannot `ping` a modem, so its lights are all you have. Under Tell me more: real journeys have ten or more hops, and some never answer even when they are fine. The list on the tablet says that it leaves out the switch.
- **On replay.** The fault is at any of the five, and the bars are full every time: the tablet has no IP address, the access point or the router is stuck, the modem has lost its power, or the line is down. All but the line can be mended on board, and then the film comes from Earth.
- **Field mission.** With a parent, find out who your internet provider is. Look at the lights on your box. Which one is for the line outside?

<a id="mission-16-clean-sweep"></a>

## Clean Sweep

**State:** built. **Id:** `sweep`. **Teaches:** how to get rid of a virus: cut it off, scan, update, join again. **New words:** update, scan. **Length:** about 8 minutes. **Place:** on board the shuttle, the one from First Hello. **Crew:** Spool and Pip. **What is wrong:** two of the shuttle's three computers have the virus's virus on them.

**Story.** The firewall on the Star Cruiser keeps turning the same visitor away. All day long, something on the shuttle has been knocking. Earth has sent what is needed to find it, and Patch goes back to the little ship where it all started.

**How it works.** The virus is on a computer or it is not (`sick`). Each computer also has the update or it does not (`updated`). Three rules, and everything on the screen comes from them:

1. A computer with the virus on it sends messages that nobody wrote. They go as far as the cables let them.
2. A clean computer catches Null again if it is joined to one that has it. An updated computer cannot catch it.
3. A scan only finds what is on its list. The old list does not have the virus on it. The new one does.

**Setting the scene**

- Patch starts just inside the door, beside Spool. The laptop is already on its table, with its cable out: beside two computers with the virus on them it would have caught it before the player arrived. When the mission is played again Spool has pulled all three cables, so that what is plugged in gives nothing away.
- The pilot computer and the cargo computer are plugged into the gateway. The outside line is in the WAN socket, and the beam is on.
- Small grey envelopes with a question mark go from two of the computers to the gateway and out to the dish, though nobody is typing.
- Spool has a **memory stick** with the new scan and the update on it. It came by hand, because nothing on this shuttle can be trusted to fetch it.

**Opening panel** (Spool's picture), with “Remind me”: virus, firewall, LAN, WAN

| | What it says |
| --- | --- |
| Heading | Time to tidy up |
| Spool | “{name}! Spool here. Null’s virus is on our shuttle. Let’s get it off!” |
| Button | Let’s clean |

**To-do list**

| Step | What it says |
| --- | --- |
| 1 | Run the scan that is already here |
| 2 | Cut the shuttle off from everybody else |
| 3 | Find out which computers have the virus |
| 4 | Clean them, and make sure they stay clean |
| 5 | Join up again, and say hello |

**Step 1. The old scan.** A button on the pilot computer. A bar fills, and it says: **“Nothing found.”** At the same moment, another envelope that nobody wrote leaves the computer. Under the result, in small letters: “This list was last updated before your first mission.”

| | What it says | Tell me more |
| --- | --- | --- |
| Spool | “It only looks for what is on its list. The virus is not on it!” | A scan looks for things it has on a list. “Nothing found” means nothing it *knows*. |
| Null | “it is only a little list. my virus is not on it :)” | |

**Step 2. Cut it off.** At the gateway, pull out one cable. It is the plug panel from No New Jobs, the other way round.

| Pulled | What happens |
| --- | --- |
| **The outside line (WAN)** | Right. The beam goes out. The envelopes get as far as the gateway and stop. “Now it cannot bother anybody else.” |
| A LAN cable | “That cuts off one computer. The others can still get out.” The plug can go back or stay out |

Under Tell me more, at the gateway: “First rule with a virus: stop it spreading. Then you can take your time.”

**Step 3. Find it.** All three computers look fine. There are two ways to tell, and a computer is only proved when both agree.

| Test | How | Clue |
| --- | --- | --- |
| **On its own** | Leave only one computer plugged in, and watch the gateway. Does anything arrive that nobody wrote? | “On its own, the pilot computer sent messages that nobody wrote.” |
| **The new scan** | Put the memory stick in, and run it | “New scan: the virus is on the pilot computer.” |

Pip keeps a table, and every cell is filled in by what really happened:

| | Sends by itself? | New scan |
| --- | --- | --- |
| Pilot computer | ? | ? |
| Cargo computer | ? | ? |
| Laptop | ? | ? |

Then tell Spool, who does the debrief here, at the tech workstation. It takes two clues for each one. There are two to find, so it happens twice: prove one and clean it, then prove the next. So the second one still has the virus on it while the first is being cleaned, and what is plugged in matters.

| | First time |
| --- | --- |
| Spool asks | “Which computer has it?” |
| Suspects | The pilot computer, the cargo computer, the laptop, the gateway |
| Has Null | The pilot computer and the cargo computer |
| False lead | The gateway's lights blink all the time. Spool: “I do not like how that box is blinking.” It blinks because it is passing on what the computers send |
| When it is played again | The laptop is slow, whenever it is one of the clean ones. Spool: “That laptop takes ages to wake up. Suspicious.” It is old, and that is all |
| A weak clue | The old scan: “That one says nothing is there. It would! The virus is not on its list.” |
| Wrong call: the laptop | “On its own, it did not make a sound. And the new scan found nothing.” |
| Wrong call: the gateway | “With every computer unplugged, it went quiet. It only passes things on.” |
| Solved | “It is on there, all right. Let’s get it off.” |

**Step 4. Clean it.** Each computer has two buttons: **Remove the virus** and **Update**. Either can come first. What matters is doing both, and what is plugged in meanwhile.

| What the player does | What happens |
| --- | --- |
| Removes the virus and updates | Clean, with a tick. It stays that way, whatever it is plugged into |
| Removes the virus, with no update, while joined to one that has it | It is back in four seconds. Null: “miss me?” Spool: “It came straight back down the cable. Take the cable out, or do the update.” |
| Removes the virus, with no update, on its own | Clean for now. Spool: “Good. But the way in is still open. Update it.” |
| Updates, and does not remove the virus | Spool: “That stops it getting in. It does not get it out.” |
| Leaves the laptop without the update | The last step asks: “The laptop is clean. Could it catch the virus tomorrow?” |

| | What it says | Tell me more |
| --- | --- | --- |
| What an update is | An **update** is a newer version of a program. It mends the weak spots that a virus gets in by. | Null’s virus got in through one of those weak spots. |

A clean computer that is left joined to one with the virus, without the update, catches it: Null says “ooh. a new one. thanks.”, Spool says no harm done, and it is one more to find, with new clues.

All three need the update, and so does the scan on the pilot computer. When they all have it, run the scan once more. “Nothing found.” This time the list is new.

Under Tell me more: “That is the best a scan can say. Nothing that it *knows*.”

**Step 5. Join up again.** Two things, at the gateway:

1. **The firewall.** The shuttle's gateway has one too, set to “Everything”. The player sets it to “Answers to us, and nothing else”. Spool: “So that is how the virus got on board here. We were docked with the cargo ship, the two networks were joined, and our door was open. Nobody did anything wrong. Nobody had looked.”
2. **The cable.** Plug the outside line back in. The beam comes on. Nothing leaves by itself. The line does not go back in before all three are clean and updated and the door is set.

Then send a hello to Juno from the laptop. The message goes out, the answer comes back, and nothing comes in behind it. Juno: “Hello, {name}. Loud and clear.” They are the words Spool said in the very first mission.

**Crew lines**

| When | What it says | Tell me more |
| --- | --- | --- |
| Spool, step 2 | “Which cable goes outside? You know this one.” | |
| Spool, step 3 | “Try them one at a time. Just like a swap test.” | |
| Spool, “What about the cargo ship?” | “I cleaned that one yesterday. The docking radio took me all day.” | The virus was in the autopilot and the docking radio. Everything with a computer in it has been cleaned. |
| Spool, “Did we bring it here?” | “It came here by itself. We are the ones sending it away.” | It copied itself. That is all it does. Any ship that had docked with that one would have got it. |
| Pip | “I have written it all down. Quiet, quiet, not quiet.” | |
| Door | “Not yet. Nobody leaves with a virus on board.” | |

**Win card**

| | What it says |
| --- | --- |
| Badge | Spotless |
| What you learned | To get rid of a **virus**: cut the computer off, **scan** it, **update** it, then join it up again. A scan only finds what is on its list, so the list has to be new. |
| Own up | Really, the newest list usually comes by itself, if you let a computer update. |
| Tell me more | Cut it off so it cannot spread, remove it, mend the way it got in with an **update**, and only then join it up again. Clean one without an update, beside one that has it, and it is back. A **scan** can only find what it knows, so “nothing found” is good news and not a promise. A real virus can hide from a scan, or turn it off. So experts often wipe the whole computer and put everything back from a copy that was saved earlier. Here a scan and an update are two buttons. Really they are lots of small jobs, and a home box needs updates too. |
| Field mission | With a parent, see if a phone, tablet or computer has an update waiting. Let them decide when to do it. |
| Last line, from Null | “i never liked that shuttle. too tidy.” |

**Hint.** Only one, and it says something about the step the player is on. While the virus keeps coming back, it is: look at what is still plugged in.

**On replay.** Which computers have the virus: any one or two of the three, so the laptop can have it and is then proved like the others. At least one is always clean, and the gateway never has it. The false leads must still be false. The old scan finds nothing every time.

**In the code:** `now()` is the one function for the three rules, and the envelopes, lights, tests, Pip's table and the ending all ask it. At the gateway there is a button for each cable, to pull it out or put it back. The first scan, run again at the end, is on the pilot computer. The scan is never called `arp-scan` here. A test on its own takes a few seconds, and with nothing plugged in it gives the clue about the gateway.

<a id="mission-17-lights-out"></a>

## Lights Out

**State:** built. **Id:** `lights`. **New words:** none. **Place:** the whole ship, in the dark. **Crew:** everyone, and no help.

- **Symptom.** Every light on board is out. There is power, so the network is still running. Null's virus is in the computer that runs the lights (the power computer), and tells it to keep them off. Earth has an update that throws it out, and only the field laptop can fetch it. The laptop cannot reach anything. The opening says all of this, and what a virus is, so it works for a child who has not played Clean Sweep.
- **The look.** The ship is dark, but not black. The squad have torches, what has power glows a little, and every working link has a green light. Labels stay readable.
- **The power computer is not a suspect.** It can be looked at. It has a cable to the hub in engineering, and a number of its own kept aside (.7), in every mission.
- **Two faults.** The first can be touched and is bad luck: the first time, the laptop's cable has snapped. The second is a setting that Null changed: the first time, the laptop's gateway points at Vega. The second cannot be proved until the first is mended, because while the laptop is cut off its settings make no difference. Null claims both.
- **Suspects.** The laptop and its cable, the switch, the access point, the router, the modem, the line outside, and the settings: firewall, label list, ticket time, the laptop's number, its gateway and the Wi-Fi password. The other devices are left out: nothing that happens to them could stop the laptop.
- **The clues that prove it.** Two for each, and nothing says which test to use:

| Fault | The two clues |
| --- | --- |
| Snapped cable | The link light is off. With a new cable, and nothing else changed, it comes on |
| Small switch with its plug out | The laptop's link light is off. The small switch has no lights |
| Access point moved | No signal in the mess. The access point is high up in the server bay, or the laptop joins when it is close to it |
| Gateway | From the laptop the ship answers and Earth does not. Its way out differs from the terminal's |
| Label list | From the laptop the ship answers and Earth does not. The list has a device's number beside Earth |
| Ticket time | The laptop has no number. All ten tickets are taken, and last forever |
| A shared number | Two devices answer to one number. The laptop's was typed in by hand |

- **Trying things.** “Change one part” offers the cable, the socket, or turning the laptop off and on. On the Wi-Fi it is “Try it somewhere else”. Each change is put back before the next, so only one thing is ever different.
- **Mending.** Three choices for each fault, one right. A wrong one says why and costs nothing.
- **Help.** One to-do line: “The laptop is dead. Find out why. All of why.” No hints, for anybody. Vega says only: “I am keeping everything else running. This one is yours.” The crew say what they saw. The terminal and the laptop keep their command buttons.
- **Own up.** Real networks often have two faults at once, so always test again after a fix. Under Tell me more: a real ship would not let a computer keep the lights off, there would be a way to do it by hand.
- **The ending.** The laptop fetches the update, which the player watches come down the line, and then go from the laptop to the power computer. Its screen says “ok. that was good. who taught you?” and then “Up to date”. The lights come back room by room, and Juno says “Go on, then. Sit in it.” as Patch takes the captain's chair. The win card ends on Null's line again.
- **After it.** There is no next mission. If any of the 17 has not been cleared, “Next mission” goes to the first of them. If all have, the card says so and the main button is “Back to base”, and Continue on the start page says “All 17 done”.
- **On replay.** One of the three faults you can touch, with one of the four settings. All twelve pairs can be proved.
- **Field mission.** Next time something at home stops working, do not guess. Find the nearest thing that still works, and test one step at a time from there.

---

# Notes for whoever builds these

**Names.** Field names such as `open`, `todo`, `crew`, `about` and `card` are explained in `CLAUDE.md`, under “Adding a mission”. `CLAUDE.md` describes the code as it is, and this plan describes what it should become. When you build something, bring both up to date.

**When a mission is built or moved:**

- Write one version of it, in short words. Put what more there is to say under Tell me more, and keep the extra leads and suspects for when it is played again.
- Give it a check that plays it from start to finish, the first time and again, by touch and by keyboard, and one that pokes everything in the wrong order. The word checks read Tell me more as well, open or not.
- Add its number to the word checks.
- In this file, change its state in the [table](#what-changes-old-number-and-new), take out its “What changes” table, and make the text match the game.
- Play it once straight from a new save, and once after loading an old one.

**Things several missions need that the game does not do yet:**

- Nothing is left on this list. The terminal has `help` and `ping` from House Numbers, `arp-scan` from Take a Ticket, `flag` in Stolen Address only, and `traceroute` in Full Bars, No Internet when it is played again.

**Choices made while writing this plan.** Each is easy to undo if it turns out to be wrong.

| Mission | Choice | Why |
| --- | --- | --- |
| First Hello and No New Jobs | No LAN or WAN: the game says “on board” and “outside” | The two words wait for Two Boxes, where the router has both on its case |
| First Hello and No New Jobs | The one box is called the gateway | It is a real name for it, and modem and router are not taught until Two Boxes |
| No New Jobs | “Broadband” and “internet” are taught here | The cable is one like a home has |
| No New Jobs | The loose plug fits a socket on board too | The player has to tell the two kinds apart |
| Two Boxes | The autopilot is there but asleep | It fills the router's third socket without starting Autopilot Offline early |
| No Strings | K-1 is moved closer, and nothing is repaired | Distance is the lesson, and there is no fault in it |
| No Strings | “Access point” moves to Noisy Neighbours | On the cargo ship there is no such box to point at |
| Plug It In and Autopilot Offline | Beacon hears the evidence | It is Beacon's ship, and Juno is on another one |
| Autopilot Offline | The autopilot has a cable and a radio, and a setting that picks one | The agreed drawing has it on a cable, and the agreed story has it on the wrong Wi-Fi. This makes both true |
| Autopilot Offline | Cable and Cargo Ship are both right answers | Both really would work |
| All | Patch is a robot, and “he” | It was open when the story was first written, and it has been decided since |
| All | Null is a hacker, and the game first says “virus” at the end of Nobody Asked | Autopilot Offline already has its new idea, the setting. And a firewall is easier to explain when you know what it keeps out |
| Nobody Asked | The firewall comes before addresses | Asked for or not asked for is enough to explain it. Who sent it and which number it has can wait |
| Nobody Asked | Messages to the shuttle go from dish to dish, not along a cable | The shuttle really is outside, like Earth, and everything comes in by the same door |
| Nobody Asked | Nobody changed the firewall. It came that way | If Null had opened the door, how did it get in to do that? |
| Nobody Asked and Clean Sweep | Patch's message did not let the virus in, and the game says so | Nobody is to blame |
| Stolen Address and Lights Out | A computer runs the power, and the breaker is worked by hand | Null can then turn the lights off, and cannot stop a hand |
| The Way Out | Vega's clue can stand in for the ping test | It says the same thing: packets for Earth are going to the wrong place |
| Stowaway | The stranger is the ship's own old camera | Somebody would have had to stick a gadget to the hull |
| Stowaway | The old machine is by the back airlock every time | It is the only window in the hull that the player can stand at. What changes is the machine, its name and the password |
| Full Bars, No Internet | A fault at the access point or the router is a box that is stuck | Its radio stays on, so the bars stay full, and the first hop that fails really is the broken one |
| Clean Sweep | It happens on the shuttle, though it is a Star Cruiser mission | The room is small enough to see all at once, and it goes back to where the player began |
| Clean Sweep | The old scan finds nothing | It shows that “nothing found” is not a promise, which is the truest thing about scans |
| Clean Sweep | The laptop starts with its cable out | Beside two computers with the virus on them it would have caught it already |
| Lights Out | Only the laptop and what lies between it and Earth are suspects | Nothing wrong with another device could stop it |
| All | One game, with the detail under Tell me more, and the harder parts when a mission is played again | It was two modes, and a child had to choose between them before knowing what either meant |
| The Sorting Room | The reveal opens the shuttle's box to find the switch inside | LAN is known by now, so it can be used to explain the switch |

## Facts checked

Looked up for this plan: LAN sockets that behave as a switch, and WAN sockets marked “Internet” ([Engadget](https://engadget.com/2240983/wan-vs-lan-port-difference-between-explained/), [LazyAdmin](https://lazyadmin.nl/home-network/wan-port-on-router-explained/)); machines that use the cable first when they also have Wi-Fi ([Microsoft](https://learn.microsoft.com/en-us/archive/blogs/clint_huffman/windows-prefers-wired-connections)).

Looked up for the new story:

- A firewall checks traffic, and may not help once a bad program is on the computer ([CISA](https://www.cisa.gov/news-events/news/understanding-firewalls-home-and-small-office-use)).
- A home router turns away what nobody asked for and lets in what belongs to something you started ([RFC 6092](https://www.rfc-editor.org/rfc/rfc6092.html), which is advice for the makers of home routers). Address sharing in most home routers has the same effect.
- A worm spreads by itself, and a virus in the strict sense needs a program to ride on ([Cisco](https://sec.cloudapps.cisco.com/security/center/resources/virus_differences)). So Null's virus is a worm, and “virus” is the everyday word. The game says so under Tell me more.
- Cut the machine off first ([NCSC](https://www.ncsc.gov.uk/section/respond-recover/malware)), and make sure it is clean before you join it up again ([UK Department for Education](https://cyber-security-hub.education.gov.uk/eradication-ransomware)). Wiping the machine is often safer than cleaning it ([Swiss National Cyber Security Centre](https://www.bacs.admin.ch/en/device-infected)).
- A scan that works from a list cannot find what is not on it yet ([Rutgers University notes](https://people.cs.rutgers.edu/~pxk/classes/419/notes/malware-6-defenses.html)).
- An update can close the way in. Computers that had the March 2017 update were protected from the WannaCry worm two months later ([Microsoft](https://www.microsoft.com/en-us/msrc/blog/2017/05/customer-guidance-for-wannacrypt-attacks)).
- A computer with Wi-Fi can send out a network of its own ([Microsoft](https://support.microsoft.com/en-us/windows/use-your-windows-pc-as-a-mobile-hotspot-c89b0fad-72d5-41e8-f7ea-406ad9036b85)), and one real virus spread by guessing the passwords of Wi-Fi networks nearby ([Trend Micro](https://www.trendmicro.com/vinfo/us/security/news/cybercrime-and-digital-threats/emotet-now-spreads-via-wi-fi)).

Checked from knowledge for The Way Out, Stowaway and Full Bars, No Internet, and not looked up: a computer that is not a router drops packets that are for somebody else; a Wi-Fi password can be guessed away from the access point once one device has been recorded joining; switches and access points that only pass things on do not show up in `traceroute`; many modems have no address to ping.

Looked up for the plan before it: microwave ovens and 2.4 GHz Wi-Fi ([University of Texas paper](https://users.ece.utexas.edu/~bevans/papers/2011/microwave/WiFiInterferenceICC2011Paper.pdf)); cables that fail partly ([Intel](https://www.intel.com/content/www/us/en/support/articles/000058908/ethernet-products.html)); 169.254 addresses ([Cisco](https://www.cisco.com/c/en/us/support/docs/troubleshooting/222255-troubleshoot-apipa-address-failure-in-th.pdf)); `DUP` in `arp-scan` ([manual page](https://manpages.debian.org/unstable/arp-scan/arp-scan.1.en.html)); three random words ([NCSC](https://www.ncsc.gov.uk/blog-post/three-random-words-or-thinkrandom-0)); the iPad canvas limit ([PQINA](https://pqina.nl/blog/canvas-area-exceeds-the-maximum-limit/); newer versions may allow more). The rest is standard networking, checked from knowledge and not looked up.

Clean Sweep and Lights Out add no networking facts beyond the ones above, and were not looked up again.

Mission lengths are guesses until a child plays them.
