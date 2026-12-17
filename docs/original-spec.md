# Suspect Packet: game spec

Dec 15, 2026

Suspect Packet is a top-down mystery game that teaches networking. Something on the ship's network is broken. Players walk the rooms, fix things, collect evidence, then call a meeting and name the culprit. It has 24 levels in three worlds: Home, Business and Internet. Every level is open from the start.

## How a level plays

Each level is one mystery, about 5 to 10 minutes long. The suspects are devices, cables and settings, and the crew are witnesses, so finding the culprit is real network troubleshooting.

1. **Alarm.** A crew member reports a symptom in plain words: "The TV keeps dropping out."
2. **Explore.** Walk the rooms. Every suspect device can be opened and inspected.
3. **Do tasks.** Short hands-on puzzles repair part of the network or unlock a clue.
4. **Test.** Use tools such as ping to rule suspects in or out. Clues go into a notebook.
5. **Call a meeting.** Pick one suspect and attach the clues that prove it.
6. **Verdict.** A right answer opens the final fix. A wrong one has the accused explain why it is innocent, which teaches the missing idea.
7. **Watch it work.** Packets flow again, and a card gives the concept's real name and something to find at home.

Three rules keep it fair:

- The clues for each fault point to exactly one culprit. Guessing is never needed.
- Nobody dies and nothing is lost. Wrong accusations cost a star, not progress.
- The culprit and clue positions change on replay, so memorising the answer does not work.

## Worked example: Level 4, Two of a Kind

The TV keeps dropping out. The culprit is the console, because someone typed in an address that already belonged to the TV.

*Diagram: The TV and the console are using the same address (Level 4 floor plan · 4 rooms, 6 things to inspect, 2 tasks)*

The winning accusation is the console, with the scan and the address book as proof. The player then gives the console a free address and watches both devices stay online.

| If they accuse | It replies |
| --- | --- |
| TV | "I have used .20 since Monday. Check the address book." |
| Router | "The laptop and fridge both work through me, and they are fine." |
| Laptop or fridge | "Nobody else has my number." |

Take-home mission: find the list of connected devices on your own router with a parent, and spot the TV's address.

## Components and concepts

The game keeps the real names and pairs each with a one-line picture a child can hold on to. "Later" marks good material for expansion levels.

### Components

| Component | What it does, for kids | Level |
| --- | --- | --- |
| Device (laptop, TV, console) | Anything that sends or receives messages | 1 |
| Network cable and port | A road for messages, and the door it plugs into | 1 |
| Link light | A blinking light that says "I can feel a cable" | 1 |
| Switch | A sorting room that passes messages between wired devices | 2 |
| Wi-Fi access point | Turns cable messages into radio, and back | 3 |
| Router | The door between your network and everyone else's | 6 |
| Fibre box (ONT) or modem | Translates the signal on the line from the street | 8 |
| Internet provider (ISP) | The company that connects your home to the rest | 8 |
| Patch panel and rack | A wall of labelled sockets, one per desk | 9 |
| Power over Ethernet (PoE) | Electricity and messages down the same cable | 9 |
| Server | A computer whose job is answering requests | 14 |
| Firewall | A guard with a list of who may pass | 15 |
| DHCP server | The desk that hands out addresses | 5, 16 |
| DNS server | Looks up a name and gives back its address | 20 |
| Internet exchange | A meeting point where big networks join up | 23 |
| Undersea cable | Fibre on the sea floor that links continents | 23 |
| Content delivery network (CDN) | Copies of popular things, kept close to you | 24 |
| Load balancer | Shares visitors out between several servers | Later |

### Concepts

| Concept | The picture in a child's head | Level |
| --- | --- | --- |
| Wired and wireless | A private road, or shouting across a shared room | 1, 3 |
| Signal and interference | Walls muffle Wi-Fi, and other radios talk over it | 3 |
| IP address | A house number. Two houses cannot share one | 4 |
| DHCP | Getting a numbered ticket when you walk in | 5 |
| Gateway | "Not for anyone here? Take it to this door" | 6 |
| Passwords, encryption, guest Wi-Fi | Locked doors, and a separate room for visitors | 7 |
| Inside and outside faults | Full Wi-Fi bars do not mean the internet works | 8 |
| MAC address | The name stamped on a device at the factory | 10 |
| Broadcast and loops | Shouting to everyone, and an echo that never stops | 11 |
| Subnet | Is this address on my street, or another one? | 12 |
| VLAN | Invisible walls that split one switch into several | 13 |
| Client, server and port number | A building with numbered counters | 14 |
| Firewall rules | The guard reads the list from the top and stops at a match | 15 |
| Packets | A long letter cut into numbered postcards | 17 |
| NAT | One receptionist sends everyone's post from one address | 18 |
| Routing and hops | Asking directions at every junction | 19 |
| DNS | Looking up a friend's number by name | 20 |
| Bandwidth and latency | How wide the road is, and how long the trip takes | 21 |
| TCP and UDP | Signed-for post, or a live radio show | 17, 21 |
| HTTPS and certificates | A sealed envelope, and an ID card you can check | 22 |
| Networks of networks (BGP) | Networks telling their neighbours where they can deliver | 23 |
| Redundancy | Two roads out of town, in case one closes | 23 |
| VPN | A private tunnel through a public place | Later |
| IPv6 | A new numbering plan, because the old numbers ran out | Later |
| Phishing and denial of service | A fake letter, and a crowd blocking the door | Later |

## Level plan

Each level adds one new idea and reuses earlier ones. The last level of each world is a bigger mystery that combines them. The culprit listed is the first-play version, and replays draw from a small pool of similar faults.

### World 1: Home pod

A small family spaceship with five rooms, where every device is one the kids know.

| # | Level | New idea | Symptom | Culprit |
| --- | --- | --- | --- | --- |
| 1 | Plug It In | Cables, ports, link lights | The laptop is cut off | A snapped cable that looks fine from outside |
| 2 | The Sorting Room | Switch | The whole lounge went quiet at once | The lounge switch, which lost its power |
| 3 | Radio Silence | Wi-Fi, signal, interference | Wi-Fi dies every time someone makes popcorn | The microwave |
| 4 | Two of a Kind | IP addresses | The TV keeps dropping out | The console, set by hand to the TV's address |
| 5 | Take a Ticket | DHCP | A visitor's tablet cannot join | The address desk, which has run out of tickets |
| 6 | The Way Out | Router, gateway | One laptop reaches the printer but no websites | The laptop's gateway setting |
| 7 | Stowaway | Wi-Fi security, guest network | Everything is slow and there is an extra device | A neighbour's ship that guessed a weak password |
| 8 | Full Bars, No Internet | Fibre box, ISP | Wi-Fi looks perfect but nothing loads | The line outside, proved by testing one hop at a time |

### World 2: Company station

A large station with offices, a server room and many more suspects.

| # | Level | New idea | Symptom | Culprit |
| --- | --- | --- | --- | --- |
| 9 | Wall of Wires | Patch panel, rack, PoE | One desk phone has no power | A mislabelled cable in a port without PoE |
| 10 | Who Goes Where | MAC addresses, how a switch learns | Messages for a PC that moved desks go missing | The switch, still remembering the old port |
| 11 | The Endless Echo | Broadcasts, loops | The whole station freezes | A spare cable with both ends plugged into the wall |
| 12 | Same Street? | Subnets | A printer answers some PCs and ignores others | The printer's wrong subnet mask |
| 13 | Invisible Walls | VLANs | A new starter cannot see the team's files | A wall port set to the guest VLAN |
| 14 | Knock on Port 443 | Servers, port numbers | The server is on, but its website is not | The web service, which has stopped |
| 15 | The Guard's List | Firewall rules | The payroll server is open to visitors | An "allow everyone" rule sitting at the top |
| 16 | The Impostor Desk | Rogue DHCP, plus levels 9 to 15 | Random people lose the internet | A home router someone plugged in under a desk |

### World 3: The galaxy

Planets are networks, and the routes between them are the internet.

| # | Level | New idea | Symptom | Culprit |
| --- | --- | --- | --- | --- |
| 17 | Postcards | Packets, order, resending | A photo arrives with pieces missing | A noisy link that drops some postcards |
| 18 | One Front Door | NAT, public and private addresses | Replies reach the wrong crew member | A mixed-up row in the translation table |
| 19 | Ask at Every Junction | Routing, hops, traceroute | Messages to one planet never arrive | Two routers that each point at the other |
| 20 | The Name Finder | DNS | A site opens by number but not by name | An out-of-date DNS record |
| 21 | Wide Road, Long Road | Bandwidth, latency, TCP and UDP | A video call stutters | A giant game update filling the link |
| 22 | Sealed Envelope | HTTPS, certificates | The café Wi-Fi shows a certificate warning | A fake hotspot using the café's name |
| 23 | The Cut Cable | BGP, undersea cables, redundancy | Half the galaxy goes dark | A broken cable, fixed by choosing another route |
| 24 | One Click | The whole journey, CDN | "The internet is broken" | Three random faults from earlier levels, one meeting each |

## Puzzle types and tools

Seven puzzle types cover all 24 levels, so most new levels need new data rather than new code.

| Puzzle | What the player does | Main levels |
| --- | --- | --- |
| Connect | Run cables between the right ports | 1, 2, 9, 11 |
| Place | Position access points to cover every room | 3 |
| Match | Pair devices with addresses, names or ports | 4, 5, 10, 14, 18 |
| Sort | Send moving packets down the right chute | 2, 12, 13, 15 |
| Order | Put packets or steps back in sequence | 8, 17, 24 |
| Route | Draw a path across a map, avoiding slow or broken links | 6, 19, 21, 23 |
| Spot the fake | Compare two things and find what is wrong | 7, 16, 20, 22 |

Test tools are simplified versions of real ones. Each level supplies the tools it needs, so jumping ahead never leaves a player stuck.

| Tool | Real equivalent | What it tells you | First used |
| --- | --- | --- | --- |
| Link torch | Port lights | Is the cable alive? | 1 |
| Signal meter | Wi-Fi analyser | How strong is the Wi-Fi here? | 3 |
| Address scan | Network scanner | Who is using which address? | 4 |
| Echo | `ping` | Can I reach it, and how long does it take? | 6 |
| Breadcrumbs | `traceroute` | Which hop does the message stop at? | 8 |
| Counter check | Port check | Is that service answering? | 14 |
| Packet lens | Wireshark | What is written on this packet? | 17 |
| Name finder | `nslookup` | Which address does this name give? | 20 |

## Difficulty, level select and modes

Difficulty rises in three ways: more suspects, clues that need combining, and longer chains between symptom and cause. These ranges are starting points to tune in playtests.

|  | World 1 | World 2 | World 3 |
| --- | --- | --- | --- |
| Suspects | 3 to 6 | 5 to 8 | 6 to 10 |
| Clues needed as proof | 2 | 2 | 3 |
| False leads | 0 to 1 | 1 to 2 | 2 to 3 |

**Two settings per level.** Players can switch at any time.

- **Cadet:** aimed at a 9-year-old. Short text, a read-aloud button, two hints and friendly tool names.
- **Engineer:** aimed at a 12-year-old. Real command names and values, one more false lead and no hints.

**Level select.** A star map shows all 24 levels, and none are locked. Opening a level that builds on earlier ideas offers a 20-second recap, which can be skipped.

**Stars.** One for solving it, one for no wrong accusations, one for using no hints. There is no countdown clock.

**Saboteur mode (later, two players).** One player secretly picks a fault and where to hide it, then passes the device over. The other has to find it. This keeps the hidden-impostor feel with two players, and choosing a good fault means understanding it.

## Crew

The crew are repair robots, and each one's shape shows what it knows. The player is Pip. The others give statements, hand over tools and speak up in meetings.

*Diagram: Seven robots, each with its own shape and job (The crew · 7 robots)*

| Robot | Role in the game | Personality | Sounds like | Main levels |
| --- | --- | --- | --- | --- |
| Pip | The player. The antenna bulb blinks like a link light when a clue is near | Curious, never speaks for the player | Beeps only | All |
| Captain Juno | Raises the alarm and runs the meeting | Calm, wants proof | "Good theory. Show me two clues." | All |
| Spool | Cables, ports and packets | Cheerful, forever tangled | "If the light's off, start with the cable!" | 1, 2, 9, 11, 17, 23 |
| Beacon | Wi-Fi, reach and routes | Excitable, chatty | "I can hear it from here. Just about." | 3, 6, 8, 19, 21 |
| Ledger | Addresses, names and lists | Precise, hates duplicates | "One device, one address. That is the rule." | 4, 5, 10, 12, 14, 18, 20 |
| Latch | Passwords, firewalls and fakes | Trusts nobody, secretly kind | "And who let you in?" | 7, 13, 15, 16, 22 |
| Crumb | Cleans the floors and bumps into things | Innocent, looks guilty | "I only moved it a little." | False leads anywhere |

- **The crew are never villains.** A robot may have caused a fault by accident, but the culprit is always the device, cable or setting.
- **Accused devices wake up.** A suspect grows eyes and answers back in the meeting, so the console or the microwave becomes a character too.
- **Players can make Pip their own** by choosing a colour and an antenna topper. Every choice is open from the start.
- **Nobody relies on colour.** Each robot can be recognised from its outline alone.

## Look and technology

The game borrows the top-down rooms, tasks and meetings of Among Us, with its own crew, ships and art.

- **View:** top-down cutaway rooms, bold outlines, flat bright colours, and a camera that follows the player.
- **Crew:** small original repair robots, each with a different shape and tool as well as a colour.
- **Packets:** glowing parcels that visibly travel along cables and through the air. This is the main teaching visual, and it reuses the additive glow effects from Void Gambit.
- **Colour-blind safe:** every cable, VLAN and status has an icon or pattern as well as a colour.
- **Technology:** one standalone HTML file using Canvas 2D and no libraries, the same approach as Void Gambit.
- **Controls:** the game runs on tablet and laptop. On a tablet, tap a spot to walk there and drag to move cables. On a laptop, use arrow keys or WASD, or click. Nothing depends on hovering or right-clicking. Buttons are finger-sized and rooms fit a landscape tablet screen.
- **Levels as data:** each level is a description of rooms, devices, faults, clues and text. The same network simulation answers every tool, so clues always agree with each other.
- **Saving:** stars and settings are stored in the browser, so each device keeps its own. Each child has a separate save slot. Every level is open on both. There are no accounts, chat or online play.

### Simplifications to own up to

The recap card in Engineer setting corrects these where they matter.

- A home router is usually a router, switch, access point, firewall and DHCP server in one box. The game shows them separately.
- A real switch relearns a moved PC as soon as that PC sends something. Level 10 slows this down so it can be seen.
- TCP resends lost packets by itself. Level 17 makes the player do it by hand first.

## Build order

The first version is single player.

1. **Prove the fun:** Level 4 only, with walking, inspecting, the scan tool and the meeting. Watch both kids play it before building more.
2. [Play the Level 4 test](https://claude.ai/artifact/8QZSEeNFq667KhVdyo3MqS)
3. **World 1:** the network simulation, levels 1 to 8, star map, Cadet and Engineer settings.
4. **World 2,** then **World 3.**
5. **Later:** Saboteur mode for two players, then expansion levels on VPN, IPv6, load balancers, phishing and denial of service.
