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
- **Switch or hub:** every device has its own cable into the switch. "What if it was a hub?" copies every packet down every cable.
- **Wi-Fi:** the killbots, Pip, the games console and Vega's projector have no cables and reach the network through an access point. A small wave sign marks them.
- **Latency:** `ping earth` is far slower than anything on board.

## Simplifications

- The switch sorts by IP address here. A real switch uses the MAC address. The switch says so, under Tell me more.
- `flag` is not a real command. The win card says so. `ping` and `arp-scan` are real, with simplified output.
- Vega's answers are scripted, not a live AI.

## Not tested yet

- A real tablet, including whether the on-screen keyboard covers the terminal or the Wi-Fi password in No Strings (mission 4). The checks only pretend to have one.
- Sound effects and read aloud, by ear.

## The ship

This is the big ship, the Star Cruiser. The plan leaves its rooms, cables and devices as they are. The shuttle and the cargo ship are described in [levels.md](levels.md).

- **The hull:** rec deck and server bay at the top (from the back: lease log, switch, router, modem), ops deck across the middle, barracks and mess at the bottom.
- **The nose, at the front:** the bridge, wide at the door and narrow at the window, with the helm facing the glass, the captain's chair and the projector that shows Vega. A short corridor, nearly all door, joins it to the ops deck.
- **The top flange:** Vega's server bay, with the AI server inside and the dish on an arm off its front end, close to the modem.
- **The bottom flange:** the cargo bay, with the killbots and the Wi-Fi access point (mission 8 is where its name is taught). The shuttle is always docked at the front end. At the back end is the airlock, with nothing outside: open it and the rushing air takes you along, and the game says why.
- **Two passageways**, one up and one down, run from the middle of the ops deck. They are the only way into the flanges.
- **Three ion drives, at the back:** only for show. The plume is purple because hot nitrogen glows that colour.
- **The gutters:** every cable lies in an open channel, with a bar across now and then. Cables go through walls as well as along the floor, so each takes a short way and the floors stay clear. A steel collar marks each hole. Stand at a device and its own cable lights up all the way to the switch. Stand at the switch and they light up one by one.

## Ideas, not yet built

The plan is in [levels.md](levels.md): 17 missions on three ships, a small shuttle, a cargo ship and this one, which it calls the **Star Cruiser**. Most of it is not built yet: so far the shuttle and its two missions, the cargo ship with missions 3 to 6, and five missions on this ship. The plan also has a new story for Null, which is not in the game yet, and it gives the missions after Noisy Neighbours new numbers. Noisy Neighbours (mission 8) covers interference, so Radio Silence would build on it. The ideas below are not part of that plan.

- **Clogged link:** a giant game update fills the link to Earth, and the player decides what goes first. Teaches broadband.
- **Radio Silence:** Null jams the Wi-Fi and the killbots freeze. Choose Bluetooth (short range), Zigbee (each bot passes messages on) or LoRa (very long range, tiny messages) for each job.
- **Bridge upgrades:** long-range radio, sensor station with a live traffic map, red alert switch.
- **Saboteur mode:** one player hides a fault and the other finds it.
