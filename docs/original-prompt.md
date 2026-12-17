# The original prompt

This is the request the game started from, word for word. It was written for Claude by a parent who wanted to teach their two children, aged 10 and 12, how home and business networks work.

Everything else in this repository grew from it: the spec, the classic version, Null Signal and the plan for what comes next. The airlock that sends you floating away, the killbots, the Intel chat and the rule that the same key opens and closes things are all in the first paragraph or two.

## The prompt

```text
I want to create a game to teach my kids (10 and 12) about home and business
networks, and then the internet. Make it a puzzle game in the style of Among Us,
with many levels that get harder as they teach more concepts. You can jump to
any level.

First, list the network components and concepts we can use, and write a spec.
Then build one level I can play.

- It's a web page that works on a tablet and a laptop. Single player for now.
- It's set in space. You design the crew.
- Make it a bit military and not childish. Still cartoony and soft, but with
  enough of an edge to get tweens into it. Not too edgy.
- The ship needs a bridge to fly it from, with an AI server and interface, and
  a cargo bay with killbots lined up ready to deploy, all wireless.
- Add an airlock. If you go through it, you float away going "whyyyy", then
  restart inside and carry on. The game doesn't end. It's just for fun.
- The network has to make sense. Anything that uses it must be connected to it.
  Show what a switch does, and work in a modem and broadband, so kids learn
  the difference between a LAN and a WAN.
- Clues are logged automatically in a chat window that's easy to find. The same
  key opens and closes things.
```

## What it asked for, and where it is now

| In the prompt | Where it ended up |
| --- | --- |
| A puzzle game that gets harder, with levels you can jump to | `docs/original-spec.md` has the 24-level plan. Null Signal has 13 levels today, and `docs/levels.md` plans 15 missions on three ships. Every one is open from the start |
| "First, list the network components and concepts ... and write a spec" | `docs/original-spec.md` |
| Works on a tablet and a laptop, single player | One HTML file with touch and keyboard controls, checked at tablet, laptop and phone sizes |
| In space, with a crew | A patrol ship with a squad of robots. Spool, Juno, Ledger, Latch, Beacon and Crumb, plus Pip the drone and Vega the AI |
| A bit military, with some edge, but not too edgy | Null Signal: a night-time ship, and a hacker called Null who is cheeky but never nasty |
| A bridge with an AI server, and killbots in the cargo bay, all wireless | The bridge, Vega and the killbots are all on the ship. The killbots join by Wi-Fi |
| An airlock that is just for fun | Still there. You float away, and carry on |
| A network that makes sense, with a switch, a modem and broadband, and the difference between a LAN and a WAN | Every device needs a cable or a radio link. The modem comes in Two Boxes. In the plan, LAN and WAN come in the first two missions and the switch in mission 7 |
| Clues logged automatically in a chat window | The Intel chat |
| The same key opens and closes things | E or Space opens and closes, and so does a tap |

## Feedback along the way

The levels were shaped by questions and feedback as they were built. Some of what changed after the first version:

- A parent asked that the early levels teach each idea before using it, with a modem and a router told apart on the very first levels.
- The first level starts with the field laptop, plugged in by Ethernet. A later level gives you a tablet that has to join the Wi-Fi, to show how Ethernet and Wi-Fi differ.
- After playing level 1, the cables became something you drag, and whatever is in reach shows a prompt saying what you can do.

Add to this list as more comes in.
