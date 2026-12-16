# Suspect Packet

A mystery game that teaches kids how networks work. Walk the ship, gather clues, then prove which device broke the network.

There are two versions of the same level ("Two of a Kind" / "Stolen Address", an IP address conflict):

- **Null Signal** (`src/`): the one being developed. Night-time patrol ship, a hacker called Null, a real terminal.
- **Classic** (`classic/index.html`): the first, brighter version. Kept as it was.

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

This plays all of Stolen Address at four screen sizes and walks through every door. It also checks the modem, the airlock, the keyboard, that old saves still load, and that a second mission can be added. It takes a few minutes. Screenshots land in `tests/shots/`.

To run just one check, name it: `playthrough`, `doors`, `network`, `keyboard`, `saves` or `missions`. For example, `python3 tests/run.py doors`.

## Docs

- `docs/original-spec.md`: the 24-level plan, concepts and crew. Written for the classic version.
- `docs/null-signal.md`: what Null Signal changed, and ideas for later.
- `docs/levels.md`: the 13 levels for Null Signal, with full scripts for the first three. Build from this.
