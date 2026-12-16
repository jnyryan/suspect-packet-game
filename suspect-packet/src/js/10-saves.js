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
  blank = (name, color, gear, mode) => ({ name, color, gear, mode, xp: 0, best: 0, plays: 0 });
let save = {
  slot: 0,
  sound: true,
  timer: false,
  read: false,
  slots: [blank('Operator 1', 0, 0, 'recruit'), blank('Operator 2', 1, 1, 'operator')],
};
try {
  const d = JSON.parse(localStorage.getItem(KEY));
  if (d && d.slots && d.slots.length === 2) save = d;
} catch (e) {}
const keep = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch (e) {}
};
const me = () => save.slots[save.slot],
  pro = () => me().mode === 'operator';
const rank = (xp) => {
  let i = 0;
  while (i < RANKS.length - 1 && xp >= RANKS[i + 1][0]) i++;
  return i;
};
