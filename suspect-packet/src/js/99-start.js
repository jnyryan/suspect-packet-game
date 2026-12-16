function start(d) {
  size();
  if (d && d.S && d.S.phase === 'play' && !d.S.fixed && MISSIONS[d.S.mission || STOLEN]) {
    if (d.slot === 0 || d.slot === 1) save.slot = d.slot;
    S = { mission: STOLEN, ...d.S };
    S.go = 1;
    shade.hidden = true;
    mode = 'play';
    cam.x = S.x;
    cam.y = S.y;
    pet = { x: S.x, y: S.y - 96 };
    enter();
  } else title();
  requestAnimationFrame(frame);
}
try {
  window.claude?.hot?.snapshot(() => ({ S, slot: save.slot }));
} catch (e) {}
window.suspectPacket = {
  get state() {
    return S;
  },
  get mode() {
    return mode;
  },
  things: STUFF,
  toScreen: (x, y) => [(x - cam.x) * sc + vw / 2, (y - cam.y) * sc + vh / 2],
};
if (window.claude?.hot?.ready) window.claude.hot.ready(start);
else start(window.claude?.hot?.data ?? {});
document.fonts?.ready.then(() => paintShip()).catch(() => {});
