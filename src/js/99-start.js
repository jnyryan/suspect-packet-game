function start(d) {
  size();
  const game = d?.S,
    known = game && MISSIONS[game.mission || STOLEN];
  if (known && save.slots[d.slot]) {
    save.slot = d.slot;
    credit(game);
  }
  if (known && game.phase === 'play' && !game.fixed) {
    S = { mission: STOLEN, ...game };
    S.go = 1;
    shade.hidden = true;
    mode = 'play';
    cam.x = S.x;
    cam.y = S.y;
    pet = { x: S.x, y: S.y - 96 };
    enter();
    if (!free(S.x, S.y)) {
      // a game from before the ship was rebuilt may have left the player inside a wall
      const k = nearCell(S.x, S.y);
      S.x = GX + (k % GW) * CELL + 10;
      S.y = GY + ((k / GW) | 0) * CELL + 10;
    }
  } else {
    title();
    tapped = sprang = -Infinity; // nobody has tapped anything yet
  }
  requestAnimationFrame(frame);
}
try {
  window.claude?.hot?.snapshot(() => ({ S, slot: save.slot }));
} catch (e) {}
window.suspectPacket = {
  get intro() {
    return intro;
  },
  get state() {
    return S;
  },
  get mode() {
    return mode;
  },
  get hint() {
    return hint;
  },
  get mail() {
    return mail && { from: mail.path[0], rise: mail.pop * mail.size }; // for the checks: where the last message started
  },
  tell: (who, text, anon) => msg(who, text, 0, anon), // for the checks: a line in the chat, and so a bubble
  later,
  get pipSay() {
    return pipSay && { text: pipSay.text, who: pipSay.who, side: pipSay.side, x: pipSay.x, y: pipSay.y }; // Pip's bubble
  },
  get near() {
    return near;
  },
  get alert() {
    return !!S && hacked() && !S.fixed; // the red alert is on
  },
  get found() {
    return me().found; // the brain bonuses the player has found
  },
  get cruise() {
    return cruise; // how far the Star Cruiser has come into view ahead of the cargo ship
  },
  get view() {
    return here.view; // set while the camera pulls back to show everything at once
  },
  get aboard() {
    return Object.keys(here.things || {}); // the things of the place the player is in, if it is not the big ship
  },
  things: STUFF,
  tall: TALL, // how far up a tap still picks each thing
  toScreen,
};
if (window.claude?.hot?.ready) window.claude.hot.ready(start);
else start(window.claude?.hot?.data ?? {});
document.fonts?.ready.then(() => paintShip()).catch(() => {});
