/* ---------- saves ---------- */
const COLORS = [
  ['Cobalt', '#3f7fd6'],
  ['Crimson', '#cf3d3d'],
  ['Olive', '#7d9144'],
  ['Violet', '#8a63d2'],
  ['Orange', '#e8822e'],
  ['Ice', '#b9d3dc'],
];
const GEARS = ['Fin', 'Antennas', 'Hood', 'Ears'];
const RANKS = [
  [0, 'Rookie'],
  [300, 'Scout'],
  [700, 'Specialist'],
  [1200, 'Agent'],
  [2000, 'Squad lead'],
  [3000, 'Ghost'],
];
const KEY = 'suspect-packet-null-v1',
  STOLEN = 'stolen', // older saves and games in progress name no mission: this was the only one
  blank = (name, color, gear, mode) => ({ name, color, gear, mode, xp: 0, done: {} });
let save = {
  slot: 0,
  sound: true,
  timer: false,
  read: false,
  slots: [blank('Operator 1', 0, 0, 'recruit'), blank('Operator 2', 1, 1, 'operator')],
};
try {
  const d = JSON.parse(localStorage.getItem(KEY));
  if (d && d.slots && d.slots.length === 2) {
    for (const s of d.slots)
      if (!s.done) {
        s.done = s.best || s.plays ? { [STOLEN]: { best: s.best || 0, plays: s.plays || 0 } } : {};
        delete s.best;
        delete s.plays;
      }
    save = d;
  }
} catch (e) {}
const keep = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch (e) {}
};
const me = () => save.slots[save.slot],
  pro = () => me().mode === 'operator',
  both = (easy, full) => (pro() ? full : easy), // Recruit words, Operator words
  record = (slot, id) => slot.done[id] || { best: 0, plays: 0 }; // one player's best time and play count on one mission
const rank = (xp) => {
  let i = 0;
  while (i < RANKS.length - 1 && xp >= RANKS[i + 1][0]) i++;
  return i;
};
