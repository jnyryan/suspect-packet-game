# Null Signal

A darker version of the game for tweens. Same mystery and networking as the classic level, with new art, writing and tools.

## The mission: Stolen Address

1. Inspect four devices. Two of them keep cutting out.
2. Use the terminal: `arp-scan`, `ping`, then `flag` the address that answers twice.
3. Null cuts the power after the first task. Find the breaker by torchlight.
4. Sort packets at the switch until two devices fight over the same address.
5. Call the debrief, name the hijacked device and prove it with two clues: one showing the address is shared, one showing who took it.
6. Give that device a free address.

The first case on a device is always the games console stealing the wall screen's address. After that it is random.

## Teaching ideas built into the ship

- **LAN and WAN:** inside the hull is the LAN, outside is the WAN. The modem translates between them. Unplug it and the LAN keeps working.
- **Switch or hub:** every device has its own cable into the switch, and the switch sends each message down the one cable meant for it (The Sorting Room). "What if it was a hub?" copies every packet down every cable, and waits for Noisy Neighbours.
- **Wi-Fi:** the killbots, Pip, the games console and Vega's projector have no cables and reach the network through an access point. A small wave sign marks them.
- **Latency:** `ping earth` is far slower than anything on board.

## Simplifications

- The switch sorts by IP address here. A real switch uses the MAC address. The switch says so, under Tell me more.
- `flag` is not a real command. The win card says so. `ping` and `arp-scan` are real, with simplified output.
- Vega's answers are scripted, not a live AI.

## Not tested yet

- A real tablet, including whether the on-screen keyboard covers the terminal or the Wi-Fi password in No Strings. The checks only pretend to have one.
- Sound effects and read aloud, by ear.

## The ship

This is the big ship, the Star Cruiser. The shuttle and the cargo ship are described in [levels.md](levels.md). It is the same in every mission, unless the story moves something, and then the mission says why.

- **The hull:** the main deck across the middle, with four rooms round it. At the top are the rec deck (the wall screen, the games console and the sofa) and the operations bay (the terminal, the field laptop and the ops table), and at the bottom the bunk room (beds, lockers and the crew's charging pods) and the mess. The lease log is in the server bay, at the left-hand end. Each has one door, to the main deck.
- **Engineering, at the back:** the breaker, the power computer, an old hub and the engine core, with the backs of the three engines behind a striped line. The **engine core** makes the light the engines use. It has an address like everything else, so the bridge can ask how it is doing. The **hub** joins it and the power computer to one cable from the switch, and copies every message to both. Watch the two cables to see it. It is there to compare with the switch.
- **The bridge, at the front:** wide at the door and narrow at the window, with the helm facing the glass, the captain's chair and the projector that shows Vega. The hull tapers straight from the main ship to the window, with no neck between.
- **The top flange:** the server bay. From the back: the AI server, the switch, the router and the modem, with the dish on an arm off the front end, close to the modem.
- **The bottom flange:** the cargo bay, with the killbots and the Wi-Fi access point (Noisy Neighbours is where its name is taught). The shuttle is always docked at the front end. At the back end is the airlock, with nothing outside: open it and the rushing air takes you along, and the game says why.
- **One wide corridor** goes straight up and down through the middle, with a light along each side. It is the only way into the flanges. Signs on the floor say where each way leads.
- **Sliding doors:** every way between two places has a door that slides apart for the player. The big ones are for the bridge, engineering, the server bay and the cargo bay. A lamp is amber while a door is shut and green while it is open.
- **Three ion drives, at the back:** only for show. The plume is purple because hot nitrogen glows that colour.
- **The gutters:** every cable lies in an open channel, with a bar across now and then. From the switch they go down a channel of their own beside the corridor, so nobody walks along them, and where people do cross one the floor is see-through mesh. Cables go through walls as well as along the floor, so each takes a short way and the floors stay clear. A steel collar marks each hole. Stand at a device and its own cable lights up all the way to the switch. Stand at the switch and they light up one by one.

## Ideas, not yet built

The plan is in [levels.md](levels.md): 17 missions on three ships, a small shuttle, a cargo ship and this one, which it calls the **Star Cruiser**. All of them are built. It also says who Null is: a hacker nobody knows, whose virus the player finds out about in Nobody Asked. Noisy Neighbours covers interference, so Radio Silence would build on it. The ideas below are not part of that plan.

- **Clogged link:** a giant game update fills the link to Earth, and the player decides what goes first. Teaches broadband.
- **Radio Silence:** Null jams the Wi-Fi and the killbots freeze. Choose Bluetooth (short range), Zigbee (each bot passes messages on) or LoRa (very long range, tiny messages) for each job.
- **Bridge upgrades:** long-range radio, sensor station with a live traffic map, red alert switch.
- **Saboteur mode:** one player hides a fault and the other finds it.
