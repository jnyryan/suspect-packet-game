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
- **Wi-Fi:** the killbots and Pip have no cables and reach the network through an access point.
- **Latency:** `ping earth` is far slower than anything on board.

## Simplifications

- The switch sorts by IP address here. A real switch uses the MAC address. Operator mode says so.
- `flag` is not a real command. `ping` and `arp-scan` are real, with simplified output.
- Vega's answers are scripted, not a live AI.

## Not tested yet

- A real tablet, including whether the on-screen keyboard covers the terminal or the Wi-Fi password in level 3. The checks only pretend to have one.
- Sound effects and read aloud, by ear.

## The ship

- **The hull:** rec deck and server bay at the top (from the back: lease log, switch, router, modem), ops deck across the middle, barracks and mess at the bottom.
- **The nose, at the front:** the bridge, with the helm, the captain's chair and Vega. An empty neck joins it to the ops deck.
- **The top flange:** Vega's server bay, with the AI server inside and the dish on an arm off its front end, close to the modem.
- **The bottom flange:** the cargo bay, with the killbots, the Wi-Fi access point and the airlock. The shuttle docks at the airlock.
- **Two passageways**, one up and one down, run from the middle of the ops deck. They are the only way into the flanges.
- **The engine, at the back:** only for show.

## Ideas, not yet built

The 13 levels, what each one teaches and the scripts for the first three are in [levels.md](levels.md). Stolen Address is level 9 there, and Full Bars, No Internet is level 12. Noisy Neighbours (level 6) covers interference, so Radio Silence would build on it. The ideas below are not part of that plan.

- **Clogged link:** a giant game update fills the link to Earth, and the player decides what goes first. Teaches broadband.
- **Radio Silence:** Null jams the Wi-Fi and the killbots freeze. Choose Bluetooth (short range), Zigbee (each bot passes messages on) or LoRa (very long range, tiny messages) for each job.
- **Bridge upgrades:** long-range radio, sensor station with a live traffic map, red alert switch.
- **Saboteur mode:** one player hides a fault and the other finds it.
