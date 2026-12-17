/* ---------- sound ---------- */
let ac = null;
function tone(f, d = 0.12, w = 0, type = 'triangle', v = 0.11, to = 0) {
  if (!save.sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(),
      g = ac.createGain(),
      t = ac.currentTime + w;
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + d);
  } catch (e) {}
}
const sfx = {
  tap: () => tone(300, 0.05, 0, 'square', 0.04),
  key: () => tone(900 + rnd(200), 0.03, 0, 'square', 0.02),
  clue: () => {
    tone(440, 0.08, 0, 'square', 0.05);
    tone(660, 0.14, 0.08, 'square', 0.05);
  },
  no: () => tone(190, 0.35, 0, 'sawtooth', 0.07, 90),
  win: () => [392, 523, 659, 784].forEach((f, i) => tone(f, 0.28, i * 0.13, 'square', 0.05)),
  alarm: () => [0, 0.5, 1].forEach((w) => tone(420, 0.42, w, 'sawtooth', 0.035, 700)),
  down: () => tone(300, 1.1, 0, 'sawtooth', 0.08, 40),
  up: () => tone(60, 0.7, 0, 'sawtooth', 0.07, 420),
  glitch: () => [0, 0.05, 0.11, 0.15].forEach((w) => tone(200 + rnd(1500), 0.05, w, 'square', 0.04)),
};
