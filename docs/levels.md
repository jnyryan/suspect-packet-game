# Suspect Packet: level plan

The plan for Null Signal's 13 levels: what each one teaches, in what order, and how it plays. Levels 1 to 3 are written out in full. Level 4 has a page, and the rest have half a page each.

Levels 1, 2, 3, 4 and 9 are built. What is written here about the first four matches the game, so if you change one, change the other.

## The 13 levels

| # | Level | What a child learns | What has gone wrong | What it turns out to be |
| --- | --- | --- | --- | --- |
| | **Guided: you cannot fail** | | | |
| 1 | Welcome Aboard (built) | Devices joined by cable can send each other messages | Nothing. Your laptop needs setting up | |
| 2 | Two Boxes (built) | What the modem does, what the router does | Nothing. The shuttle needs a safety check | |
| 3 | No Strings (built) | Wi-Fi is radio, and it is not the internet | Nothing. You get a tablet | |
| | **First mysteries: one clue proves it** | | | |
| 4 | Plug It In (built) | Find a fault by swapping one part at a time | The smart fridge is cut off | A broken cable that looks fine |
| 5 | The Sorting Room | The switch, which sorts messages. Ask what the broken things share. What LAN and WAN mean on a home box | The rec deck goes quiet all at once | A small switch with no power |
| 6 | Noisy Neighbours | Other things can drown out Wi-Fi | The killbots freeze when somebody makes popcorn | The microwave |
| | **Addresses and the terminal: two clues prove it** | | | |
| 7 | House Numbers | Every device has a number, and you can call it | The star map goes to the wrong screen | Two swapped lines in the label list |
| 8 | Take a Ticket | Numbers are handed out like tickets, and can run out | A visitor's tablet cannot get a number | Tickets set to last forever |
| 9 | Stolen Address (built) | Two devices cannot share a number | Two devices keep dropping out | A device set by hand to a number already in use |
| | **Harder cases: more suspects, more false leads** | | | |
| 10 | The Way Out | Messages for outside need to know which door to use | One laptop reaches the ship but not Earth | That laptop's "way out" setting |
| 11 | Stowaway | Strong passwords, and a separate Wi-Fi for visitors | The Wi-Fi is slow and has one radio too many | A weak Wi-Fi password |
| 12 | Full Bars, No Internet | Somebody runs the line outside. Test one step at a time | The Wi-Fi looks perfect but nothing loads | The line outside is down |
| | **Finale** | | | |
| 13 | Lights Out | Nothing new. Everything at once | It is dark and the laptop is dead | Two faults, one hiding the other |

The office and galaxy levels in `original-spec.md` (its levels 9 to 24) come after these. This plan does not change them.

## Rules for every level

1. **Teach it before you use it.** No level shows a networking word that it, or an earlier level, has not taught. The [word table](#every-networking-word-and-where-it-is-taught) is the list to check against.
2. **Plain words first, then the real term.** "It carries messages" comes before "Ethernet cable". Say "turn off", never "switch off", so that "switch" only ever means one thing.
3. **Help fades.** See the next table.
4. **Every level is open from the start.** Operators can skip levels 1 to 3. From level 4 on, the opening panel has a "Remind me" button that shows the words the level relies on, one line each. Nobody has to open it.
5. **Each level stands alone.** A child may play level 8 first, so no line of text may need an earlier level's story to make sense.
6. **The culprit is a device or a setting, never a crew member.** Crumb often looks guilty and never is.
7. **Say it is simplified when it is.** Each level below has an "Own up" line for Operator mode.

### How help fades

| Levels | To-do list | Suspects | Clues needed | False leads | Hints (Recruit) | Getting it wrong |
| --- | --- | --- | --- | --- | --- | --- |
| 1 to 3 | One step at a time, with an arrow to the next place | None | None | None | Not needed, the steps tell you | Told why, try again, costs nothing |
| 4 to 6 | Every task, and which room it is in | 3 | 1 | 1 | 2 | Costs a patch, not progress |
| 7 to 9 | Every task, no rooms | 4 or 5 | 2 | 2 or 3 | 2 | Same |
| 10 to 12 | What to find out, not how | 5 or 6 | 2 | 2 or 3 | 1 | Same |
| 13 | One line | All of them | 2 for each fault | 2 | None | Same |

Operators get no hints from level 4 on, type their own commands, and have one more false lead.

### What the ship may say, and when

The ship is covered in words: labels, floor text, numbers on packets, Vega's questions. Rule 1 covers those too, so each level shows only what has been taught.

| On the ship | First shown | Before that |
| --- | --- | --- |
| `router` and `modem` labels | Level 3 (the words are taught on the shuttle in 2) | Drawn, but no label |
| `ap` label | Level 3 | No label |
| `plates` (switch) label | Level 5 | No label |
| Orange and blue floor text (LAN, WAN), and “WAN” on envelopes from outside | Level 5, once the reveal has explained them | Left out. The cables keep their colours |
| `scanner` (terminal) label, numbers on packets | Level 7 | Messages are drawn as plain envelopes |
| `book` (lease log) label | Level 8 | No label |
| Rows that show an IP address (`server`, `ap`, `bots`) | Level 7 | Row left out |
| Rows that show a MAC address | Level 8 | Row left out |
| Vega's "What is...?" questions | One for each word taught up to this level | Question left out |

If a player tries something that has no label yet, Pip says: “That is a job for another day.”

## Null

Null is a hacker, so Null can change settings. Null cannot snap a cable, spill a drink or run a microwave. Keeping to that makes the story teach something true: the first mysteries are ordinary faults, and the hacker arrives with the first level about settings.

| Level | What Null does | What the player sees |
| --- | --- | --- |
| 1, 2 | Nothing | Nothing |
| 3 | Leaves a trap nobody mentions | A network called `not_null` in the Wi-Fi list |
| 4 | Watches | After the win, one message from “unknown”: “nice cable.” |
| 5 | Watches | “unknown”: “so that is what a switch does. good to know.” |
| 6 | Watches | “unknown”: “mmm. popcorn.” |
| 7 | **First named.** Swaps two lines in a list | “hi. i’m null. i swapped two numbers. took me four seconds.” |
| 8 | Sets tickets to last forever | “forever is a nice long time :)” |
| 9 | Steals an address, then cuts the lights | As built |
| 10 | Changes one setting on one laptop | “i didn’t break it. i just moved the door.” |
| 11 | Is found on the Wi-Fi and shut out | “fine. popcorn1 was a terrible password anyway.” |
| 12 | Nothing. Juno is sure it was Null | “wasn’t me. mine is down too. this is awful.” |
| 13 | Cuts the lights and changes a setting. The other fault is plain bad luck | “one of these is mine. guess which.” After the win: “ok. that was good. who taught you?” |

Two threads run underneath for anyone who notices. In level 6 the crew make the Wi-Fi password easy for film night, and in level 11 that turns out to be how Null got in. Visitors from the same film night used up the tickets in level 8.

Null writes in lower case, is cheeky, and is never nasty to the player. The title screen is called “Null Signal”, so the name is no secret. Inside the levels, the name and the mask first appear in level 7, apart from the network name in level 3.

## Every networking word, and where it is taught

"O" means only Operators see the word. A word in brackets is a plain word used before the real one.

| Word or command | In plain words | Level |
| --- | --- | --- |
| network | Devices joined together so they can send each other messages | 1 |
| message | What devices send each other | 1 |
| connected | Joined to the network. Stolen Address also says “online” | 1 |
| Ethernet cable | The cable that carries messages. Not the one that brings electricity | 1 |
| link light | The little light that says the cable works and something is awake at the other end | 1 |
| router | Joins your own devices together and passes messages in and out | 2 |
| modem | Turns the line from outside into messages a cable can carry | 2 |
| internet | Everything outside, joined together. “Earth” in the game | 2 |
| Wi-Fi | Messages carried by radio | 3 |
| access point | The box that joins Wi-Fi to the cables | 3 |
| signal, bars | How well the radio gets through | 3 |
| password (Wi-Fi) | Keeps strangers off, and scrambles what you send | 3 |
| swap test (known-good part) | Change one part for one you know works, and see if that fixes it | 4 |
| hardware | The parts you can touch | 4 |
| switch | The sorting room. Sends each message down one cable only | 5 |
| hub | An older box that copies every message to every cable | 5 |
| LAN | Your own side. On a home box, the sockets marked LAN are the switch | 5 |
| WAN | The outside | 5 |
| interference (noise) | Other things making a racket on the same radio | 6 |
| 2.4 GHz and 5 GHz | Two sets of radio channels Wi-Fi can use | 6, O |
| setting | Something you change by typing, not by touching | 7 |
| IP address (house number) | The number that tells the network where to find a device | 7 |
| packet | A small piece of a message, with the address on the front | 7 |
| terminal, `help` | A screen where you type commands | 7 |
| `ping` | Calls an address to see if anything answers | 7 |
| reply, timed out | It answered. Nobody answered in time | 7 |
| ms | Thousandths of a second | 7 |
| `ping earth` | Calls outside. Much slower, because it is much further | 7 |
| server | A computer whose job is answering others. Vega runs on one | 7 |
| DHCP (ticket desk) | The part of the router that hands out addresses | 8, O |
| lease, lease log (ticket) | An address you borrow for a while, and the list of who has which | 8 |
| range | The run of numbers the router hands out from | 8 |
| set by hand, manual entry | Somebody typed the address in, so the log does not know about it | 8 |
| `arp-scan` | Makes every device that is awake say its number | 8 |
| MAC address | The name a device is given in the factory | 8 |
| 169.254 | The number a device makes up when nobody gives it one | 8, O |
| IP address conflict | Two devices with one address | 9 |
| `flag`, DUP | `flag` is made up for the game. DUP is short for duplicate | 9 |
| gateway | The address of the way out | 10 |
| strong password | Long and hard to guess. Three random words | 11 |
| guest Wi-Fi | A separate Wi-Fi for visitors. Internet only | 11 |
| internet provider (ISP) | The company that runs the line outside | 12 |
| hop | One step of a message's journey | 12 |
| `traceroute` | Lists the hops, and shows where they stop | 12, O |

### What Stolen Address uses that nothing has taught

I checked every panel, command and crew line the built level can show (`src/js/`, commit `40df8da`) against the table. With `arp-scan`, MAC addresses, the lease log and "set by hand" all placed in level 8, nearly everything is covered. These are not:

| In Stolen Address | Who sees it | Suggested fix |
| --- | --- | --- |
| “Broadband: 500 Mbps down, 50 Mbps up” in the modem panel | Operator | Done: cut, with the sentence that explained it. No level here teaches speed. It belongs to the "Clogged link" idea in `null-signal.md` |
| `earth: no route` when the modem is unplugged | Both | Say “earth: no reply.” The rest of the line already explains it |
| `(DUP: 2)` in the scan | Both | Add one line under the scan: “DUP is short for duplicate. That address answered twice.” This is level 9's own new idea, so it should say it out loud |
| The router's second address, 203.0.113.7 | Both | Level 7's router panel should say “The router has two numbers, one for each side.” |
| “Server bay”, a room name on the floor from level 1 | Both | Leave it. It is a name, and level 7 explains servers |

Two things in it also stop being true once there are other levels:

| Where | Now | Should be |
| --- | --- | --- |
| Switch panel, Operator (`61-switch.js`) | MAC addresses come “in a later level” | “You met those in level 8” |
| `arp-scan`, lease log, access point panel | Done: 15 devices, .101 to .106, “5 killbots, Pip” | It was 13 until Pip got an address in level 3, and 14 until Vega's projector on the bridge joined the Wi-Fi |

---

# Level 1: Welcome Aboard

**Teaches:** network, Ethernet cable, link light. Also how to move, use things and read the Intel chat.
**Length:** about 3 minutes. **Place:** the ship. **File:** `80-mission-01-welcome-aboard.js`.

The player steps in through the shuttle dock carrying the field laptop and sets it up at their desk. It is the same laptop that is a suspect in Stolen Address.

**Setting the scene**

- Start just inside the shuttle dock's outer door (1274, 1395), facing left, carrying the laptop. Any closer to the panel on the wall and the first thing offered is “Check the dock”.
- Juno stands at the helm (1985, 530), because a message needs a device at the other end and the helm is on the network. The rest of the crew are in their usual places.
- Crew, Vega, the helm game, the captain's chair and the killbots work. Network devices other than the desk have no label, and nor do the ops table, the fridge, the wall screen, the games console and “Relay to Earth”. Each belongs to a later level.
- Lights a little brighter than usual. No red alert. No Null.
- The shuttle is docked with its door shut, as it is on every level.

**Opening panel** (Juno's picture)

| | Recruit | Operator |
| --- | --- | --- |
| Heading | Welcome aboard, {name} | Welcome aboard, {name} |
| Juno | “I’m Juno. Your bunk is in the barracks. Put that laptop on the desk, then send me a hello. I’ll be at the helm.” | “I’m Juno. Your bunk is in the barracks, at the far left. Set that laptop up and send me a hello over the ship’s network. I’ll be at the helm.” |
| Below | The two existing control lines, Move and Inspect | Same |
| Button | Let’s go | Let’s go |

When the panel closes, Pip says in the chat: “I’m Pip, your drone. Anything people tell you is kept here, in Intel.”

**To-do list** (finished lines and the current one only)

| Step | Recruit | Operator |
| --- | --- | --- |
| 1 | Carry the laptop to your desk, far left | Take the laptop to your desk in the barracks |
| 2 | Plug in two cables | Plug in both cables |
| 3 | Send Juno a hello | Send Juno a hello |

### Step 1. Walk to the desk

- **Player does:** walks from the shuttle dock through the cargo bay, up the passageway and across the ops deck to the barracks. It takes about 7 seconds by the shortest route.
- **Player sees:** an orange arrow at the edge of the screen, pointing along the walking route and not straight through the walls. Once the desk is in view, the arrow hangs over it. The desk is labelled “Your desk” and is empty. The button and the prompt over the desk say “Put it down”.
- **If they get stuck:** after 8 seconds without moving, Pip says: “Tap the floor where you want to go. Arrow keys work too.” After 40 seconds of wandering: “Follow the orange arrow. Your desk is at the far left.”

### Step 2. Try it, then plug it in

**Panel: Your laptop.** A picture of the screen with a message ready: “To: Juno. Hello!” The battery shows 9%.

| | Recruit | Operator |
| --- | --- | --- |
| Text | It is running on its battery. Try sending Juno a hello. | It is running on battery, 9% left. Try sending Juno a hello. |
| Button | Send hello | Send hello |
| After pressing | **Not connected.** Nothing is plugged in, so your hello has no way out. | **Not connected.** The laptop works, but nothing joins it to the ship. Your hello has no way out. |
| Next button | Look behind the desk | Look behind the desk |

The battery matters. A laptop with no power would show nothing at all, and the point is that power and messages are separate things.

**Panel: Two plugs, two sockets.** One picture. On the left is the ship's wall with two cables, each with its plug. On the right is the side of the laptop with a square socket, a small dark light beside it, and a round socket. The plugs are named from the start: “Power cable”, with a lightning mark, and “Ethernet cable”, with an envelope. The sockets are “Round socket” and “Square socket”, and say “✓ Plugged in” once they are filled.

- **Player does:** drags each plug across to its socket. Tapping a plug and then a socket works too, in either order, and so does the keyboard: Tab or the arrow keys to move, Enter to pick. Either cable can go first.
- **The button:** “Send hello” is there from the start, greyed out until both cables are in, so the panel never changes size.

| | Recruit | Operator |
| --- | --- | --- |
| Instruction | Drag each plug across to the socket it fits. | Drag each plug across to its socket. Go by the shape. |
| Wrong socket | That does not fit. Look at the shapes. | Wrong shape. Round goes to round, square goes to square. |
| Power goes in | That is the **power cable**. It brings electricity. The battery is filling up. | That is the **power cable**. It brings electricity and nothing else. |
| ...if Ethernet is not in yet, add | Still not connected, though. | The battery is charging, but the laptop still says “Not connected”. |
| Ethernet goes in | Click! That is an **Ethernet cable**. It carries messages. | Click. That is an **Ethernet cable**. It carries messages. This one runs all the way to the server bay. |
| The light comes on | See the green light? That is the **link light**. The cable works, and something is awake at the other end. | The green **link light** means the laptop can feel something turned on at the far end. |
| ...if power is not in yet, add | Now the battery, before it runs out. | Now the power, before the battery dies. |
| Button | Send hello | Send hello |

Each cable keeps its own paragraph, and both stay up in the order they went in. A wrong socket makes a soft thud, the plug stays picked, and nothing is lost. Opening the laptop again once both are in shows: “Everything is plugged in. Your hello is ready to go.”

### Step 3. Send hello

- **Player does:** presses “Send hello”. The screen now says “Connected”.
- **Player sees:** the panel closes and the camera follows one bright envelope along the desk's own cable to the server bay, then along the helm's cable to Juno. At about twice the normal packet speed this takes 5 seconds. Any tap or key skips it. With reduced motion, the route lights up as a dotted line and the reply comes after 1 second.

| | Recruit | Operator |
| --- | --- | --- |
| Pip, as it leaves | “There it goes, along the cable!” | “Along your cable, through the server bay, and down the helm’s cable.” |
| Juno, in a speech bubble over them and in the Intel chat | “Hello, {name}. Loud and clear.” | “Hello, {name}. Loud and clear. Welcome to the network.” |

Then the win card.

### Crew lines

| Who | Recruit | Operator |
| --- | --- | --- |
| Juno | “You found me. Now do it the clever way. Go to your desk and send me a hello.” | “You walked all the way here to say hello? The network is quicker. Desk. Laptop. Hello.” |
| Spool | “See a little light next to a plug? If it is on, that cable is alive.” | “First rule of fixing anything: look for the little light by the plug. No light? Start with the cable.” |
| Ledger | “{name}. Barracks. One laptop. You are now officially on my list.” | “One laptop, two cables, one {name}. I like it when things add up.” |
| Latch | “New face. I have my eye on you.” | “Four minutes aboard and you are already carrying our equipment. Noted.” |
| Beacon | “You made it! Your desk is at the far left.” | “Nearly there. Desk at the far left. Two cables behind it.” |
| Crumb | “I did not scratch that laptop. It came like that.” | “If anything here is broken, it was like that when I got here.” |
| Vega | “Welcome aboard, {name}. I am Vega, the ship’s AI. Ask me anything. Except about the airlock.” | Same |
| Vega, asked “What is a network?” | “Devices joined together so they can send each other messages. This ship has one. Plug your laptop in and it will be part of it.” | Same |
| Vega, asked “Can I keep a killbot?” | “No. You have only been here a few minutes.” | Same |
| Shuttle dock | “Sealed. The shuttle is docked right outside.” It goes on to say why this end is safe | Same, in longer words |
| Airlock button, at the other end of the cargo bay | The big red button. The first time, the player learns why they flew out: the air inside pushes, and space does not pull | Same, with the pressure: ten tonnes on every square metre |

### Win card

| | Recruit | Operator |
| --- | --- | --- |
| Patch | First hello | First hello |
| What you learned | Your laptop joined the ship’s **network**: devices joined together so they can send each other messages. An **Ethernet cable** carries the messages. The **link light** shows the cable is alive. | A **network** is two or more devices joined so they can pass messages. An **Ethernet cable** is one way to join them. The **link light** proves the cable reaches something that is turned on. It does not prove your hello arrived. Juno’s answer did that. |
| Own up | | Your hello went through a box in the server bay that chose which cable to use. You will meet it in level 5. |
| Field mission | With a parent, look at the back of your TV or games console. Can you find a square socket like your laptop’s? Is a cable in it? Look, but do not unplug anything. | Same |

### What it added for later levels

Carrying, the guide arrow, one message to follow, speech bubbles, crew positions for each level, hiding words until they are taught, and the shuttle's outside. `CLAUDE.md` says how to use them, under "Pieces the guided levels share".

---

# Level 2: Two Boxes

**Teaches:** router, modem, internet. Also: change one thing, then test.
**Length:** about 5 minutes. **Place:** the shuttle. **File:** `80-mission-02-two-boxes.js`.

The shuttle that brought the player has a small network of its own, set up like one in a house. It has to be ready to fly at any time, so Spool wants it tested.

It has to be the shuttle and not the ship. On the ship the router and the switch are separate machines, so with the ship's router off its devices could still talk to each other. In a home router box both are in one case, and turning it off stops everything.

**Setting the scene**

- Start inside the shuttle (2818, 1134), out of reach of everything. Spool is at (3076, 1128). The door to the airlock is shut: “Test first. Tour later.”
- The whole room and Earth are on the screen at once, so the camera never moves. A dashed beam runs from the dish on the roof to Earth while the line is up.
- On the back wall, left to right: pilot computer, router, modem, cargo computer. Each computer has its own cable to the router, one cable joins the router to the modem, and a line goes from the modem up through the roof.
- All cables and lights are real state: turn a box off and its lights, and the link lights that depend on it, go out. So does the beam to Earth.
- Recruits see the labels “Box 1” and “Box 2” until they have looked at each one. Then they say “Router” and “Modem”. Operators see the names from the start.

**Opening panel** (Spool's picture)

| | Recruit | Operator |
| --- | --- | --- |
| Heading | Shuttle check | Shuttle check |
| Spool | “I’m Spool. This shuttle has to be ready to fly at any time. It has a tiny network of its own, like a house does. Help me test it!” | “I’m Spool. The shuttle has to be ready to fly at any time, so its network needs a safety check. It is set up like a house: two computers, two boxes, one line to Earth.” |
| Button | Let’s test it | Start the check |

**To-do list**

| Step | Recruit | Operator |
| --- | --- | --- |
| 1 | Look at the two boxes | Inspect the router and the modem |
| 2 | Send two messages from the pilot computer | Send a message on board, and one to Earth |
| 3 | Turn the modem off and test | Test with the modem off |
| 4 | Turn the router off and test | Test with the router off |
| 5 | Answer three calls for help | Answer three calls for help |

Spool opens each step with a speech bubble, under them so that it hides nothing on the wall, and in the chat. If nobody moves for 8 seconds at the start, Pip says: “Tap the floor where you want to go. Arrow keys work too.”

### Step 1. Look at the two boxes

**Panel: Router.** The sockets have plain labels. Facts, both modes: “On board 1: pilot computer. On board 2: cargo computer. Outside: modem.” Each has its link light beside it.

| Recruit | Operator |
| --- | --- |
| This is the **router**. Both computers plug in here, and it passes messages between them. A message for Earth goes on to the modem. | This is the **router**. Both computers plug into the sockets marked On board. The one marked Outside leads to the modem. The router works out which way each message needs to go. |

**Panel: Modem.** Facts, both modes: “Power: on. Line to Earth: on.”

| Recruit | Operator |
| --- | --- |
| This is the **modem**. The line to Earth, and the whole **internet**, comes in here. It turns what arrives into messages a cable can carry. | This is the **modem**, a translator. It turns what comes down the outside line into messages a cable can carry, and back again. Everyone else’s networks, joined together, are the **internet**. |
| At home the line comes in from the street. | At home the line is fibre, cable or phone wire from the street. |

### Step 2. Send two messages

**Panel: Pilot computer.** It says “Connected” or “Not connected”, and what is off. Two buttons: “Message the cargo computer” and “Message Earth”. Each one closes the panel and the envelope travels. Any tap or key skips it. It ends with a tick, or with a cross where it stopped, and the panel opens again with the result.

Before both boxes have been looked at, it says: “Look at the two boxes first. Then come back and send a message.” (Operator: “Boxes first. You need to know what your messages will go through.”)

| | Recruit | Operator |
| --- | --- | --- |
| Cargo computer | It arrived! Into the router, and out to the other computer. | Delivered. In through one On board socket and out of the other. The modem was not involved. |
| Earth | It arrived! Router, then modem, then Earth. | Delivered. Router, then modem, then the line to Earth. |

When both are sent, a small chart appears in the panel with its first row filled in. It stays until the end of the level. Later rows show “✕ stops” for a message that does not arrive. Every cell is written down from what the envelope really did.

| Message to | Cargo computer | Earth |
| --- | --- | --- |
| Everything on | ✓ arrives | ✓ arrives |
| Modem off | ? | ? |
| Router off | ? | ? |

### Step 3. Modem off

- Spool: “Go on, turn the modem off. That is what tests are for.”
- The modem panel now has a “Turn it off” button. Pressing it turns the modem off and asks for a guess:

| | Both modes |
| --- | --- |
| Question | The modem is off. What will still arrive? |
| Answers | Both messages / Only the one to the cargo computer / Neither |
| After any answer | Spool: “Let’s find out.” |

No guess is marked wrong. If the player shuts the question without answering, the pilot computer asks it again. Then the player sends both messages again.

| | Recruit | Operator |
| --- | --- | --- |
| Cargo computer | It still arrived! Messages on board do not need the modem. | Delivered. On board, nothing has changed. |
| Earth | No answer. The way out is shut. | No answer. The router has your message and nowhere to send it. |
| If they guessed right | Spool: “You called it.” | Spool: “Called it.” |
| If not | Spool: “Surprised? Most people are.” | Spool: “Surprised? Most people are. That is why we test.” |

The chart's second row fills in. “Earth” stops at the router, because the router and its cables still work.

### Step 4. Router off

- Spool: “Modem back on. Now the other one.” The modem comes back on by itself, so only one thing has changed.
- The router panel has a “Turn it off” button. Same question, same three answers, then the same two tests.

| | Recruit | Operator |
| --- | --- | --- |
| Cargo computer | Nothing. Both computers plug into the router, and the router is off. | Nothing. Look at the link lights. Both computers have lost theirs. |
| Earth | Nothing. The modem is fine, but nothing can reach it. | Nothing. The modem still has its line to Earth, and nobody to talk to. |

The chart's third row fills in. These messages never leave the pilot computer, because its link light is out. When the panel closes, the router comes back on and Spool says: “Router back on. Come over here. Three calls for help!” (Operator: “...have come in.”)

### Step 5. Three calls for help

The arrow points at Spool, whose button says “Answer the calls”. Spool breaks something behind a curtain, and the player reads the call and picks where to look first. Three large buttons: **Router**, **Modem**, **One computer’s cable**. The order of the calls is shuffled on replay. Recruits see the chart the whole time. Operators have a “Check the chart” button. The right answer opens the curtain, and there is the real fault: the box with no lights, or the cable lying on the floor. A curtain hangs across the wall of the room too, and trying to use anything behind it gets “No peeking!”.

| Call | Recruit | Operator | Answer |
| --- | --- | --- | --- |
| A | “We can message each other. We cannot reach Earth.” | “We can message each other, but neither of us can reach Earth. One of the boxes has no lights.” | Modem |
| B | “Nothing works. Not Earth. Not each other.” | “Nothing gets through, on board or out. Both our link lights are off.” | Router |
| C | “I’m stuck! The other computer is fine.” | “The cargo computer cannot reach anything. The pilot computer can still reach Earth.” | One computer’s cable |

| Call | Right answer, Recruit | Right answer, Operator |
| --- | --- | --- |
| A | Yes. Only the way out is broken, so look at the modem. | Yes. Everything on board works, so the fault is on the way out. If the modem had its lights on, you would look further along the line. |
| B | Yes. Everything on board goes through the router. | Yes. One box is shared by everything that stopped. |
| C | Yes. One computer in trouble? Start with its own cable. | Yes. Both boxes are working for the pilot computer. Start with the part only the cargo computer uses. |

| Wrong pick | What Spool says, both modes |
| --- | --- |
| A, Router | “If the router were off, they could not message each other. They can.” |
| A, cable | “One bad cable stops one computer. Both of these are stuck.” |
| B, Modem | “With the modem off, they could still message each other. They cannot.” |
| B, cable | “One bad cable stops one computer. Both of these are stuck.” |
| C, Router | “The pilot computer is using the router right now, and it is fine.” |
| C, Modem | “The pilot computer can reach Earth, so the modem is fine.” |

A wrong pick goes grey and the player picks again. It is not counted anywhere, and it is not remembered if the panel is closed. Until the first pick, the panel shows Spool's line for step 5.

### Crew lines

Only Spool is here.

| When | Recruit | Operator |
| --- | --- | --- |
| Step 1 | “Two boxes on the wall. Go and see what they do.” | “Start with the boxes. Everything in here plugs into one of them.” |
| Step 2 | “Try the pilot computer. Send one to the other computer, and one to Earth.” | “Pilot computer, two messages. Watch which way each one goes.” |
| Steps 3 and 4 | “Turn it off, then send both messages again.” | “Change one thing, then test. Never two things at once.” |
| Step 5, in the panel | “Ask who is stuck. One computer, or both?” | “Two questions. Who is stuck? And can they still reach each other?” |
| Shut door | “Test first. Tour later.” | Same |
| Cargo computer (a panel) | This is the other computer. Messages from the pilot computer come out here. | The other end of the test. Whatever the pilot computer sends on board comes out here. |

### Win card

| | Recruit | Operator |
| --- | --- | --- |
| Patch | Two boxes | Two boxes |
| What you learned | The **router** joins your own devices together and passes messages in and out. The **modem** joins them to the line outside, and so to the **internet**. In many homes, one box does both jobs. | The **router** joins your own devices together and decides which messages go outside. The **modem** translates for the outside line, which leads to the **internet**. In many homes one box does both jobs. |
| Own up | | A home router has more than one machine inside it, and only one of them is really a router. Level 5 takes it apart. |
| Field mission | With a parent, find where the internet comes into your home. Is it one box or two? Look, but do not unplug: someone may be using it. | Same |

### What it added for later levels

| | |
| --- | --- |
| **Places** | `place: 'shuttle'` puts a mission in the shuttle. A place has its own floor, things and camera. See `CLAUDE.md` |
| **`guess()`** | The guess question. Level 3 uses it too |
| **`follow()`** | Now takes a speed and a size, and can end in a message that does not arrive |
| **`keysFor()`, `choices()`** | Keyboard help for panels with big buttons |

**The shuttle room.** It is a room of its own off to the right of the ship, at x 2680 to 3160, y 900 to 1180. Its floor can only be walked on in a mission that happens there, and then the ship's cannot, so a tap never aims at a room nobody can reach. The shuttle is painted on a canvas of its own, so the ship's does not have to stretch to hold it. The ship's canvas is as sharp as 16 million pixels allow (`MAX_PIXELS`), and the shuttle's is at most 1750 by 1225, 2.1 million. Older iPads refuse anything over 16.7 million.

The shuttle is always docked at the front end of the cargo bay, and level 2 goes inside it. The airlock joke in `eject()` is at the other end, where nothing is docked. The first time, `whyOut()` says why it happened.

---

# Level 3: No Strings

**Teaches:** Wi-Fi, access point, signal, Wi-Fi password, and that Wi-Fi is not the internet.
**Length:** about 6 minutes. **Place:** the ship. **File:** `80-mission-03-no-strings.js`.

**Setting the scene**

- Start on the ops deck (640, 700). Beacon is in the cargo bay (1080, 1395), near the access point. Crumb is in the barracks (300, 1050), sitting with the player's laptop. Everyone else is in their usual place.
- The shuttle is docked and the airlock button at the back works. No red alert.
- Labelled from this level on: router, modem and access point.

**Opening panel** (Beacon's picture)

| | Recruit | Operator |
| --- | --- | --- |
| Heading | A present from Beacon | Something without strings |
| Beacon | “I’m Beacon. I have something for you in the cargo bay. No cables needed. Come and get it!” | “I’m Beacon. Cargo bay, please. I have a tablet for you, and it has nowhere to plug a cable in.” |
| Button | On my way | On my way |

**To-do list**

| Step | Recruit | Operator |
| --- | --- | --- |
| 1 | Get the tablet from Beacon in the cargo bay | Collect the tablet from Beacon |
| 2 | Join the ship’s Wi-Fi | Join the ship’s Wi-Fi |
| 3 | Carry it to your desk. Watch the bars | Carry it to your desk and watch the signal |
| 4 | Choose: cable or Wi-Fi? | Choose cable or Wi-Fi for three devices |
| 5 | Unplug the modem. Message your laptop | Unplug the modem and test the tablet |
| 6 | Plug the modem back in. Quick! | Plug the modem back in |

If nobody moves for 8 seconds, Pip says: “Tap the floor where you want to go. Arrow keys work too.” If the tablet is the next thing to use and it has been shut for a few seconds, Pip says how to open it again, and the meter pulses.

### Step 1. Get the tablet

| | Recruit | Operator |
| --- | --- | --- |
| Beacon | “One tablet. Look all round it. No square socket anywhere! It talks by radio.” | “One tablet, no Ethernet socket. It talks by radio, and that box on the wall listens.” |
| Button | Take it | Take it |

The panel shows the tablet from the front, the side and the back, so anybody can see there is no square socket.

The player now carries the tablet. A signal meter appears under the to-do list: four bars, the word (Strong, Good, Weak, Very weak, None), and in Operator a percentage. Tapping it, or pressing T, opens the tablet.

### Step 2. Join the Wi-Fi

**Panel: Choose a network.** It opens by itself, next to Beacon, where the bars are as below. If the player shuts it and opens it somewhere else, the bars are what the tablet can hear from there, and a network it cannot hear is not in the list.

| Name | Lock | Bars |
| --- | --- | --- |
| Patrol Ship | Yes | 4 |
| not_null | No | 2 |
| K3 karaoke | Yes | 3 |

| | Recruit | Operator |
| --- | --- | --- |
| Text | **Wi-Fi** carries messages by radio. Which one is ours? | **Wi-Fi** carries messages by radio instead of a cable. The tablet can hear three networks. Which one is ours? |
| Beacon, at first | “This is a patrol ship. So which name looks like ours?” | “We are on a patrol ship, and our network is named after it.” |
| Picks not_null | “No lock, and nobody knows whose it is. Pick ours.” | “No lock and no owner. Never join a network just because it is free.” |
| Picks K3 karaoke | “That is killbot 3’s karaoke machine. Trust me. No.” | Same |
| Picks Patrol Ship | “The password is three words: otter, rocket, jam.” | “The password is otter-rocket-jam. Do not tell anybody.” |

**The password.** Recruits tap three of six shuffled word buttons in order: otter, rocket, jam, moon, sock, piano. Operators type it in a box that shows the letters. Only the letters count, so capitals, spaces and dashes do not matter. The panel stays at the top of the screen, clear of an on-screen keyboard.

| | Recruit | Operator |
| --- | --- | --- |
| At first | Tap the three words in order. | Capitals do not matter here. On most Wi-Fi they do. |
| Wrong | Not quite. Otter, then rocket, then jam. | The ship said no. Check the spelling. |
| Right | **Connected!** That box on the wall is the **access point**. It hears your tablet’s radio and passes your messages to a cable. | **Connected.** The **access point** on the wall turns radio into messages on a cable, and back. The password also scrambles what you send, so anyone without it hears nonsense. |

Both then say how to look at the tablet again: “Tap the bars under the list”, or “Press T, or click the bars under the list” with a mouse.

### Step 3. Walk and watch the bars

- **Player does:** walks from the cargo bay to their desk. About 7 seconds without stopping.
- **Player sees:** waves coming from the access point to the tablet, getting thinner with distance and with every wall. The meter drops as they go. Pip speaks up once at each mark, and says nothing at three bars:

| Where | Bars | Recruit | Operator |
| --- | --- | --- | --- |
| Cargo bay | 4 | “Four bars. Loud and clear.” | “Four bars. Nothing in the way.” |
| Ops deck | 2 | “Two bars. The walls are soaking it up.” | “Two bars. That is two steel walls and a long walk.” |
| Your desk | 1 | “One bar. Only just.” | “One bar. Messages still get through, but some have to be sent twice.” |

**Panel at the desk: Signal check.** Shows the last reading from each of those three rooms, side by side.

| Recruit | Operator |
| --- | --- |
| The **signal** fades as you walk away. Walls make it worse. | The **signal** spreads out as it travels, and every wall soaks some of it up. Your laptop’s cable is the same at any distance on this ship. |

Wandering is fine. The meter works everywhere and nothing goes wrong.

### Step 4. Cable or Wi-Fi?

Opens from the “Next” button on the signal check. Three cards, each with two buttons: **Cable** and **Wi-Fi**.

| | Recruit | Operator |
| --- | --- | --- |
| Text | A cable is steady, but it ties you to one spot. Wi-Fi lets you roam, but it fades. What suits each one? | A cable is steady and ties you to one spot. Wi-Fi lets you roam and fades with distance. Choose for each device. |

| Device | Pick | Both modes |
| --- | --- | --- |
| Wall screen | Cable ✓ | “Good choice. It never moves, so give it the steady one.” |
| | Wi-Fi | “That would work. But it never moves, and a cable is steadier. Try the cable.” |
| Tablet | Wi-Fi ✓ | “Good choice. It goes where you go.” |
| | Cable | “There is no socket for one. Have another look.” |
| Pip | Wi-Fi ✓ | Pip: “Thank you. I like flying.” |
| | Cable | Pip: “I got as far as the door. Then I ran out of cable.” |

Nothing is marked wrong. A right answer stays right, and Done works once all three are.

### Step 5. Unplug the modem

- **Player does:** walks to the modem in the server bay (1440, 200), about 6 seconds away. The signal there is 1 bar: it is the far side of three steel walls, and the messages still get through.
- Beacon, on the intercom: “Now the fun bit. Pull the plug on the modem.”
- The modem panel asks for a guess, as in level 2. Then the tablet opens by itself, and the player sends two messages. The camera follows each one: waves as far as the access point, then along the cables. The one to Earth stops at the router.
- Messages can be sent before this too, from anywhere on the ship. Both arrive, and nothing is ticked off.

| | Recruit | Operator |
| --- | --- | --- |
| Modem panel | This modem joins the ship to Earth. Ready to pull the plug? | This is the ship’s modem. It does the same job as the one on a house. Ready to pull the plug? |
| Question | The modem is unplugged. Can your tablet still reach your laptop? | Same |
| Answers | Yes / No | Same |
| Message my laptop | It arrived! Radio to the access point, then cable to your laptop. | Delivered. Radio to the access point, then cables all the way. Nothing on that path needs the modem. |
| Crumb replies | “Got it! Your laptop is fine. I have hardly touched it.” | Same |
| Message Earth | No answer. The way out is unplugged. | No answer. The router has your message, and the way out is unplugged. The Wi-Fi is fine. |
| When both are sent | So **Wi-Fi is not the internet**. Wi-Fi joins you to the ship. The modem joins the ship to Earth. | So **Wi-Fi is not the internet**. Even four bars only tell you about the radio between you and the access point. |
| Beacon, if the guess was right | “You called it. Now plug it back in before Juno notices. Quick!” | Same |
| Beacon, if not | “Surprised? Most people are. Now plug it back in before Juno notices. Quick!” | Same |

### Step 6. Plug it back in

Plugging the modem back in ends the level. Beacon: “Well done. Juno never noticed. The tablet can go on charge now.” The tablet goes back on its stand beside Beacon with its screen dark, so no later level has to list it.

### Crew lines

| Who | Recruit | Operator |
| --- | --- | --- |
| Juno | “Take that tablet for a walk. Tell me where it stops working.” | “I want to know where our Wi-Fi is weak. Walk the ship and find out.” |
| Spool | “No cable? At all? I need to sit down.” | “Radio. Fine. But when it fades, you will come back to me and my cables.” |
| Ledger | “One tablet, borrowed. I would like it back with no jam on it.” | “One tablet, signed out to {name}. I do not have a column for sticky fingerprints.” |
| Latch | “Never tell a stranger the password. I would not even tell me.” | “A password is a lock. Tell everybody, and it is just a door.” |
| Beacon | “Watch the bars as you walk. I can still hear you. Just about.” | “Distance and steel. Those are the two things that eat a radio signal.” |
| Crumb | “I am guarding your laptop. Nobody has touched it. I have touched it a bit.” | Same |
| Vega | Adds “What is Wi-Fi?”: “Messages carried by radio. The access point in the cargo bay listens for them.” | Same |

### Win card

| | Recruit | Operator |
| --- | --- | --- |
| Patch | No strings | No strings |
| What you learned | **Wi-Fi** carries messages by radio, and the **access point** passes them to a cable. Cables are steady but stay put. Wi-Fi roams but fades. And **Wi-Fi is not the internet**. | **Wi-Fi** is radio between your device and the **access point**. After that it is cables. It fades with distance and walls, and it can work perfectly with no internet at all. |
| Own up | At home, most chat apps go out to the internet and back, even to reach the next room. | Our signal fades in a straight line. Real Wi-Fi drops quickly at first, then slowly, and steel is about the worst wall there is. A real metal ship would have an access point in nearly every room. Our messenger goes straight to the laptop. Most chat apps go out to the internet and back, so they would stop too. |
| Field mission | With a parent, stand by your internet box and look at the Wi-Fi bars on a phone. Now walk to the furthest room. Where do they drop? What is in the way? | Same |

### What it added for later levels

| | |
| --- | --- |
| **`signal()`** | How well any spot on the ship can hear a radio. The meter, the waves, the tablet and Pip all ask it |
| **The signal meter** | Under the to-do list while the player carries the tablet, with the T key. Levels 6 and 11 use it again |
| **The tablet** | Carried like the laptop. What it opens is up to the mission |
| **`radioTrip()`** | The way a message goes from the tablet, by radio and then by cable, and where it stops |
| **`follow()`** | Can start by radio, drawn as waves |
| **Unplugging the modem** | `plugModem()`, and modem, router and access point panels that use only the words taught so far |

`CLAUDE.md` says how to use them, under “Radio”.

**Signal strength.** `100 − 0.024 × distance to the access point − 17 × walls`. Walls: cargo bay 0; airlock, shuttle dock and the passageway down to the cargo bay 1; mess, ops deck and the passageway up 2; everywhere else 3. Four bars from 75, three from 50, two from 30, one from 8. On the real map that gives 98 beside the access point, about 48 on the ops deck, 28 at the desk, 22 at the modem, 19 at the helm and 16 at the wall screen. Nowhere on the ship is out of range, so a message can be sent from anywhere. The walls are counted from the cargo bay, so if level 6 moves the access point it needs its own list.

**What is on the Wi-Fi.** The killbots, Pip, the games console and Vega's projector. Each has a small wave sign beside it (`AIRED` in 31-cables.js). Messages to them go down the access point's cable, then by radio. That is why the games console is never the broken one in level 4.

**Pip has an address.** Pip is on the Wi-Fi, so Pip is `.106`, in `FIXED`, the lease log and the access point panel. `arp-scan` in Stolen Address finds 15 devices.

---

# Levels 4 to 8

Each of these has a debrief, as Stolen Address does, but levels 4 to 6 need only one clue. "On replay" is what changes. The first play is always the version described.

## Level 4: Plug It In

**Built.** **New:** finding a fault by swapping one part at a time. **New words:** swap test, hardware. **Place:** the mess, the server bay and the ops deck. **Crew:** Spool.

**Story.** The smart fridge says “Not connected”, so nobody can find out who ate the last yoghurt. Spool thinks one part is broken, and wants to know which.

**Suspects.** The fridge, its Ethernet cable, and its socket in the server bay. (Not "switch" yet. That is level 5.)

**Culprit.** The cable. It looks perfect, but a wire has snapped inside. Nobody broke it. Old cables do that.

### What the player does

1. **Opening panel.** Spool, how to move, and “Remind me”, which shows one line each for network, Ethernet cable and link light.
2. **Look.** The fridge has power but no link light. Its cable, under a magnifying glass: “No cuts, no kinks. Looks fine.” Its socket is clean, with its light off. Looking proves nothing, and that is the point. This step can be skipped.
3. **Test.** Spool's test bench, in the server bay. See below.
4. **Prove it.** One clue to Juno at the ops table. A wrong call costs a patch, not progress. A clue that proves nothing costs nothing, and Juno says why: “It looks fine? Then why did you pick it? Show me a test.”
5. **Mend it.** The same three slots. Only the broken part stays changed: “It works. But one of those old parts was fine as well. Put that one back.”

### The test bench

Three slots: device, cable, socket. Each holds the old part, marked “?”, or a spare marked “✓” that is known to work. Drag a part up or down, tap it, or use the arrow keys and Enter. Then press **Plug it in** and watch the link light.

The button is what makes two at once a real mistake. If the light followed every swap, the player would always see which swap turned it on.

| Parts changed | Light | What Spool says (Recruit) | Clue saved |
| --- | --- | --- | --- |
| None | Off | “This is how we found it. No light.” | None |
| One, not the broken one | Off | “No light. So it is not the smart fridge. Put the fridge back, then try another part.” | It is not that part |
| Only the broken one | On | “The light is on! And you changed only one part. So now you know which one.” | **Proof** |
| Two, with the broken one | On | “Good! Which one was it? You changed two parts. Put one back, and plug it in again.” | None |
| Two, without the broken one | Off | “Two good parts, and still no light. So it has to be the old one.” | **Proof** |
| All three | On | “Three good parts. Of course it works! Put the old ones back, one at a time.” | None |

Once two parts are ruled out, Spool still asks for the third test: “That leaves one. Try it, to be sure.” The old parts go back on the bench every time the panel opens.

### The rest

- **False leads.** Crumb was seen near the cable: “I know how this looks. I drove past that cable. I did not drive over it.” Operators get one more: Ledger says the socket is the oldest one in the server bay.
- **Hints (Recruit).** Change one part at a time, and watch the light. Then: try changing only the cable.
- **Win card.** The patch is “Fault found”. “You changed one part at a time for one you knew worked. That is a swap test. The fridge, the cable and the socket are hardware: the parts you can touch.”
- **Own up.** Some broken cables still light the link light, but messages go missing on the way. Operators also read that really you carry the spares to the fault, not the parts to a bench.
- **After the win.** One message from “unknown”: “nice cable.” Nobody says who it is.
- **Field mission.** With a parent, find something at home that could be fixed by swapping one part. A torch with a flat battery will do.
- **On replay.** The bad part is any of the three, on any of the three devices with a cable. Each has its own story: the yoghurt, the star map, supper. If the device itself is broken, it gets a new part, not a replacement. If the socket is the broken part, the Operator's extra false lead is Latch instead, who says somebody moved the device yesterday. The last message names the part: “nice socket.”

### What it added for later levels

| | |
| --- | --- |
| **A debrief with one clue or two** | And suspects that are not on the ship, such as a cable |
| **Faults with no Null behind them** | No red alert, no remarks. A mission says `hacked: true` to bring Null in |
| **Two culprits** | For level 13: prove one, mend it, and the mission carries on until both are done |
| **“Remind me”** | One line each for the words a level relies on. Levels 7 and 8 have to add theirs |
| **Hints that fade** | Worked out from the level number, as in the table at the top |
| **A level's own things on the ship** | The test bench and the coil of cable are only there in this level |

`CLAUDE.md` says how to use them.

## Level 5: The Sorting Room

**New:** the switch, and asking what the broken things share. At the very end, the labels LAN and WAN. **Place:** the rec deck and the server bay. **Crew:** Spool and Latch.

- **To settle first.** The games console is on the Wi-Fi now, so it would not go quiet with the rec deck's small switch. Give it a cable for this level, or use another device.
- **Symptom.** It is games night, and the whole rec deck goes quiet at the same moment: wall screen, games console, and the field laptop somebody borrowed. Every other room is fine.
- **Suspects.** The games console, the main switch in the server bay, the small switch on the rec deck.
- **Culprit.** The small switch. Its power lead has come out.
- **The clue that proves it.** “All three dead devices plug into the small switch, and it has no lights.”
- **False lead.** Latch blames the console, because it was the loudest. Operators also hear that all three devices use the router. So does everything that still works, and that rules it out.
- **Main puzzle.** First, be the main switch: sort messages down the right cable by the name on the front. This is the existing game in `61-switch.js` with names instead of numbers. Then “What do they share?”: pick from same room, same switch, same router, same kind of cable. The answer has to be shared by every broken device and by no working one. “Same room” is the trap: Pip is in that room too, on the Wi-Fi, and Pip is fine.
- **Tool.** Following cables by eye. “What if it was a hub?” moves here as an optional extra, with its text reworded to avoid addresses.
- **The reveal.** After the fix and before the win card, Spool opens up a home internet box: a router, a switch and an access point in one case, often with the modem too. “Your one box at home is all of these. The ship keeps them apart so you can see them.”
- **LAN and WAN.** Spool then turns the box round to show the sockets. The ones marked LAN are the switch, so the new label lands on the thing the child has just learned.
  - Recruit: “These sockets are the switch. They say **LAN**. That means your own side. This one says **WAN**. That means outside.”
  - Operator: “The sockets marked **LAN**, local area network, are the switch. That is your own side, and your Wi-Fi is part of it too. The one marked **WAN**, wide area network, leads outside.”
  - When the panel closes, the ship's floor text appears for the first time: orange for LAN, blue for WAN. Then the win card, which is about the switch and gives LAN and WAN one sentence.
- **Own up.** Our switch sorts by name. A real one uses a name each device is given in the factory, which comes in level 8. Home boxes are not all labelled the same: some just number the LAN sockets, and some say Internet instead of WAN.
- **To build.** As drawn, every device runs to one switch, so no fault could silence a single room. For this level only, Spool has put a small second switch on the rec deck for games night. Each device still has its own cable into it, so the rule about shared lines holds. The one cable between the two switches is how real networks do it. The reveal needs a drawing of a home box, open and from the back.
- **On replay.** Which room has the small switch, and whether the fault is its power or the cable between the switches.
- **Field mission.** With a parent, look at the sockets on the back of your internet box. Can you find LAN, and WAN or Internet? How many are in use? Look, but do not unplug.

## Level 6: Noisy Neighbours

**New:** interference, and where to put an access point. **Place:** the mess and the cargo bay. **Crew:** Beacon and Crumb.

- **Symptom.** It is film night. Every so often the killbots freeze and Pip drops to the floor. Then, two minutes later, they are fine.
- **Suspects.** The access point, the killbots' batteries, the microwave in the mess.
- **Culprit.** The microwave. Somebody moved the access point into the mess so the film would play better, right beside it.
- **The clue that proves it.** “Microwave on: half the messages go missing. Microwave off: none.”
- **False lead.** Flat batteries, says Beacon, but the killbots show 90%. The bars are the interesting part: they stay high while messages fail. The signal is strong, but the noise is louder.
- **Main puzzle.** Placing the access point. Four spots, each with a live view of where the signal and the noise reach: the mess shelf (beside the microwave), behind the fridge (metal in the way), the rec deck (too far from the killbots), the cargo bay wall. The cargo bay wall wins, which is where level 3 had it, so the ship matches later levels.
- **Tool.** The signal meter from level 3, with a second needle for noise.
- **A planted clue.** Beacon mentions that the Wi-Fi password was changed to something easy for the visitors. Nobody comments. See level 11.
- **Own up.** Microwave ovens and a lot of Wi-Fi share the same radio frequencies, around 2.4 GHz. The leak is tiny and safe for people, but loud to a radio. Most Wi-Fi can also use 5 GHz, well away from the microwave, and at home that is often the easiest fix.
- **On replay.** The noisy thing is the microwave or an old cordless baby monitor for the ship's cat. Its position changes, and so does the best spot.
- **Field mission.** With a parent, look at where your internet box lives. Is it in the open, or behind a TV or inside a cupboard? Is the microwave close by?

## Level 7: House Numbers

**New:** IP addresses, packets, the terminal and `ping`. **Place:** the rec deck and the barracks. **Crew:** Ledger. **Null's first real move.**

- **Symptom.** Juno sends the star map to the wall screen. It turns up on the games console, in the middle of a boss fight.
- **Suspects.** The wall screen, the games console, the switch, the label list on the terminal.
- **Culprit.** The label list, a setting. Null swapped two lines, so the wall screen's label says .20 and the console's says .12, and it is really the other way round.
- **The clues that prove it (2).** “The label list says .20 is the wall screen.” “With the games console unplugged, .20 stopped answering.” One shows what the list claims, the other shows what is true.
- **False leads.** The console looks like a thief. The switch looks like a bad sorter, but it sent the packets exactly where the address said.
- **Main puzzle.** Unplug one device, `ping` an address, see whether it still answers, plug it back in. It is the swap test from level 4 with a new tool. Then put the two lines back.
- **Tool.** The terminal, with `help` and `ping` only. Recruits have buttons. Numbers appear on the packets from here on, and `ping earth` shows that further away means slower.
- **Teaches in passing.** A long message is cut into packets, each with the address on the front. The router has two numbers, one for each side. Vega runs on a server and answers at .3. A setting is something you change by typing, not by touching.
- **Own up.** Device panels show only the label here, because settings are locked for the night. Really you could read the address off the device. Also, silence does not always mean nobody is there: some devices are set to ignore `ping`.
- **On replay.** Which two devices are swapped, and their numbers.
- **Field mission.** With a parent, find the IP address of a phone or laptop in its Wi-Fi settings. Does it start with 192.168 or 10?

## Level 8: Take a Ticket

**New:** how addresses are handed out (the lease log, DHCP), `arp-scan`, MAC addresses. **Place:** the server bay and the barracks. **Crew:** Ledger and Latch.

- **Symptom.** An inspector's tablet joins the Wi-Fi and shows full bars, but says “No address”. It cannot send a thing.
- **Suspects.** The tablet, the access point, the field laptop, the ticket time setting on the router.
- **Culprit.** The ticket time setting. Null changed it from one day to forever. Visitors from film night took tickets and went home, and none ever came back to the desk. The router has ten to give in this level, .10 to .19, and all ten are out. (The killbots, Pip and the ship's own machines have numbers kept aside for them.)
- **The clues that prove it (2).** “Lease log: ten tickets, ten taken, kept forever.” “`arp-scan`: six of those ten do not answer.”
- **False leads.** The tablet has full bars, so it is not the Wi-Fi. The field laptop does not answer the scan either, but it is on its desk, asleep, and still needs its ticket. One visitor's phone does answer: it is down the back of the rec deck sofa.
- **Main puzzle.** Put the lease log beside the scan and free a ticket that nobody needs. Five of them are safe. Free the sleeping laptop's and Ledger stops you: “Wake it up and two devices have one number. That is a whole other case.” Then set the ticket time back to one day.
- **Tool.** The lease log and `arp-scan`. The second column of the scan is the MAC address, the name a device is given in the factory. `arp-scan` works by asking the whole ship “who has this number?”
- **Sets up level 9.** Ledger: “Some devices never take a ticket. Somebody types the number in by hand, and my log knows nothing about it. They had better not pick one from my range.”
- **Own up.** The ticket desk is called DHCP. Ten tickets is far fewer than most routers have, so at home this is rare. It happens more in busy cafés and schools. Tickets normally come back by themselves when their time runs out. A real device with no ticket often makes up an address starting 169.254. If you ever see one, this is why.
- **On replay.** Who has left, who is asleep, and the numbers.
- **Field mission.** With a parent, find the list of connected devices on your own router. Is there anything on it that left weeks ago?

Stolen Address has nearly the same field mission. Once level 8 is built, change level 9's to: “Look at the Wi-Fi settings on a phone or laptop. Is its address automatic, or set by hand?”

---

# Levels 10 to 13

## Level 10: The Way Out

**New:** the gateway. **Place:** the barracks and the server bay. **Crew:** Ledger and Crumb.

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

## Level 11: Stowaway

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

## Level 12: Full Bars, No Internet

**New:** the internet provider, and testing one hop at a time. **Place:** tablet in hand, from the cargo bay to the server bay. **Crew:** Beacon.

- **Symptom.** The Wi-Fi shows full bars and nothing from Earth will load. Film night is in danger.
- **Suspects.** The tablet, the access point, the router, the modem, the line outside.
- **Culprit.** The line outside, at the relay to Earth. The relay company calls it “a small meteor situation”.
- **The clues that prove it (2).** “The router answers a `ping`. Earth does not.” “Modem: power on, ship side on, line light off.”
- **False leads.** Full bars, which only describe the radio to the access point. The modem, because in level 2 it was the modem: but this time its power light is on, and turning it off and on changes nothing. And Null, who is blamed and is innocent.
- **Main puzzle.** Put the journey in order (tablet, access point, router, modem, the line, Earth), then test it one hop at a time, near end first. The first hop that fails is where to look.
- **Tool.** `ping`, one hop at a time. Operators also get `traceroute`, which does the same in one go.
- **The fix.** You cannot mend this yourself, and working that out is the win. The player picks which three facts to send the provider, who then knows where to look. While they wait, everything on board still works, so the film plays from Vega's server.
- **Own up.** You often cannot `ping` a modem, so its lights are all you have. Real journeys have ten or more hops, and some never answer even when they are fine.
- **On replay.** The fault is at any hop, so full bars never give the answer away.
- **Field mission.** With a parent, find out who your internet provider is. Look at the lights on your box. Which one is for the line outside?

## Level 13: Lights Out

**New:** nothing. **Place:** the whole ship, in the dark. **Crew:** everyone, and no help.

- **Symptom.** Null cuts the lights, and the breaker will not hold. The network gear runs on batteries. The field laptop cannot reach anything, and Juno needs it to call Earth.
- **The look.** The player has a torch, and the link lights glow in the dark. The one that is not glowing is the first clue.
- **Suspects.** Everything: the four devices, their cables, the switch, the access point, the modem, the line, and every setting from levels 7 to 11.
- **Two culprits.** The laptop's cable has snapped, which is bad luck. Its gateway is also wrong, which is Null. The second cannot be seen until the first is fixed.
- **The clues that prove it.** Two for each. Cable: the link light is off, and it comes on with only the cable changed. Gateway: the ship answers and Earth does not, and the settings do not match the terminal's.
- **False leads.** After the cable is fixed the laptop still cannot reach Earth, which makes it look as though the cable was wrong. It was right. Null claims both faults.
- **Main puzzle.** Choosing the tool. Nothing says which test to use.
- **Help.** One to-do line: “The laptop is dead. Find out why. All of why.” No hints in either mode. Vega is saving power and will only say so. Recruits keep their command buttons, because typing is not the test.
- **To build.** Lights off while the network stays on. Today `out()` turns off both.
- **Own up.** Nothing to add. Real networks often have two faults at once, so always test again after a fix.
- **The ending.** The lights come back room by room. Juno, who has said “That is my chair” since level 1: “Go on, then. Sit in it.”
- **On replay.** One fault you can touch (cable, switch power, access point in the wrong place) and one setting (labels, tickets, a shared address, gateway). Leave out pairs where one makes the other impossible to prove.
- **Field mission.** Next time something at home stops working, do not guess. Find the nearest thing that still works, and test one step at a time from there.

---

# Notes for whoever builds these

**Names.** Field names such as `open`, `todo`, `crew`, `about` and `card` are explained in `CLAUDE.md`, under "Adding a mission". If the two differ, `CLAUDE.md` is right and this is out of date.

**Things several levels need that the built game does not do:**

- Text in the shared panels that depends on the level, so no word appears early. This includes Vega's questions.
- A different set of terminal commands for each level: `help` and `ping` in 7, `arp-scan` from 8, `flag` in 9 only.
- “Remind me” on Stolen Address. It needs one line each for the words from levels 7 and 8.

**Where this differs from the outlines that were agreed, and why:**

| Level | Change | Why |
| --- | --- | --- |
| 1 | Juno is at the helm, not just "on the ship" | A message has to arrive at a device that is on the network |
| 1 | The laptop starts on a low battery | With no power it could not say “Not connected” |
| 1 | The walk is about 7 seconds, not 11 | The route is about 2,080 long since the ship was rebuilt, and the player covers 285 a second |
| 2 | “Internet” is taught here | It is what the modem leads to, and level 3 needs the word to say that Wi-Fi is not the internet |
| 2 | “One computer's cable” is a third answer | With only two boxes to pick from, half the guesses would be right |
| 2 | The shuttle is sealed off, and always docked | No new doorway to build. The airlock joke has an airlock of its own at the back |
| 4 | A “Plug it in” button on the test bench | Without it the light answered after every single swap, so nobody could ever change two parts at once and be fooled |
| 5 | A small second switch, for this level only | With one switch, no fault could silence a single room |
| 5 | LAN and WAN are taught here, in the reveal | Stolen Address uses both. They are printed on many home boxes, and the LAN sockets are the switch, so the two belong together. Level 2 already has three new words |
| 6 | The access point starts in the mess | So placing it correctly puts the ship back as later levels expect |
| 8 | `arp-scan` and MAC addresses arrive here | It is the natural way to spot tickets nobody is using, and level 9 needs both |

## Facts checked

Looked up for this plan: microwave ovens and 2.4 GHz Wi-Fi ([University of Texas paper](https://users.ece.utexas.edu/~bevans/papers/2011/microwave/WiFiInterferenceICC2011Paper.pdf)); cables that fail partly ([Intel](https://www.intel.com/content/www/us/en/support/articles/000058908/ethernet-products.html)); 169.254 addresses ([Cisco](https://www.cisco.com/c/en/us/support/docs/troubleshooting/222255-troubleshoot-apipa-address-failure-in-th.pdf)); `DUP` in `arp-scan` ([manual page](https://manpages.debian.org/unstable/arp-scan/arp-scan.1.en.html)); three random words ([NCSC](https://www.ncsc.gov.uk/blog-post/three-random-words-or-thinkrandom-0)); the iPad canvas limit ([PQINA](https://pqina.nl/blog/canvas-area-exceeds-the-maximum-limit/); newer versions may allow more). The rest is standard networking, checked from knowledge and not looked up.

Level lengths are guesses until a child plays them.

## Who is Null?

Decided: nobody ever finds out. Null is never explained or unmasked, in any level, and no level should hint at an answer. The finale keeps Null's last line as written: “ok. that was good. who taught you?” When a player asks Vega who Null is, the answer starts with “Unknown.”, and it stays that way.
