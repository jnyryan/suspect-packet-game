/* ---------- saves ---------- */
const COLORS = [
  ['Cobalt', '#3f7fd6'],
  ['Crimson', '#cf3d3d'],
  ['Olive', '#7d9144'],
  ['Violet', '#8a63d2'],
  ['Orange', '#e8822e'],
  ['Ice', '#b9d3dc'],
];
const GEARS = ['Fin', 'Antennas', 'Dome', 'Ears', 'Mic'];
const BODIES = ['Patch', 'Rover', 'Strider', 'Toolbox']; // drawn by 21-squad.js and 23-bodies.js
/* The save: up to four players, each with a name, a look, and a best time and play count for each mission (`done`).
   `xp` is from when the game had points. It is kept as a save had it, and is never shown or added to.
   Older saves always had exactly two players, made up front, and are still read. docs/levels.md, “Keeping old saves” */
const KEY = 'suspect-packet-null-v1', // never changes
  SPARE_KEY = 'suspect-packet-null-v1-spare', // a copy, in case an older copy of the page, still open in another tab, writes over KEY
  MOST = 4, // saves
  STOLEN = 'stolen', // older saves and games in progress name no mission: this was the only one
  blank = (name, color, gear) => ({ name, color, gear, xp: 0, done: {} });
let save = { v: 2, slot: 0, sound: true, read: false, slots: [] };
/* nobody has a save yet: Explore walks round as Patch, and nothing is kept */
const guest = blank('Patch', 0, 0);
/* one player from storage, in today's shape. A player from before missions had ids had one best time, for Stolen Address */
function tidy(s) {
  if (!s || typeof s !== 'object') return null;
  if (!s.done || typeof s.done !== 'object') {
    s.done = s.best || s.plays ? { [STOLEN]: { best: s.best || 0, plays: s.plays || 0 } } : {};
    delete s.best;
    delete s.plays;
  }
  s.name = String(s.name ?? 'Patch');
  s.color = COLORS[s.color] ? s.color : 0;
  s.gear = GEARS[s.gear] ? s.gear : 0;
  if (!BODIES[s.body]) delete s.body; // saves from before there was a choice have none: two legs
  delete s.mode; // the game had two modes once, and players saved one
  s.xp = +s.xp || 0;
  if (s.intro !== undefined) s.intro = s.intro ? 1 : 0; // 0: the intro has not been seen yet. No field: it has
  if (s.found) s.found = Array.isArray(s.found) ? s.found.filter((k) => typeof k === 'string') : []; // the brain bonuses found
  return s;
}
/* An older save always had two players, used or not. One nobody used is not a save: it still has the name it came with, and
   has no XP and nothing cleared */
const unused = (s) => /^Operator [12]$/.test(s.name) && !s.xp && !Object.values(s.done).some((r) => r && r.plays);
function stored(text) {
  try {
    const d = JSON.parse(text);
    return d && Array.isArray(d.slots) ? d : null;
  } catch (e) {
    return null;
  }
}
/* a save in today's shape, from whatever is in storage. `d.v` says it was written by this page or a later one */
function adopt(d) {
  const all = d.slots.map(tidy),
    kept = all.filter((s) => s && (d.v || !unused(s))).slice(0, MOST),
    at = kept.indexOf(all[d.slot]);
  return { ...d, v: 2, slot: Math.max(0, at), slots: kept };
}
/* An older copy of the page wrote over the save: it only ever has its two players. Put back the saves it did not know about,
   and keep what it added to the ones it did */
function mend(old, spare) {
  const d = adopt(spare);
  for (const s of adopt(old).slots) {
    const q = d.slots.find((x) => x.name === s.name);
    if (!q) {
      if (d.slots.length < MOST) d.slots.push(s);
      continue;
    }
    q.xp = Math.max(q.xp, s.xp);
    if (s.found) q.found = [...new Set([...(q.found || []), ...s.found])];
    for (const [id, r] of Object.entries(s.done)) {
      const a = q.done[id];
      const best = [a?.best, r.best].filter((b) => b > 0);
      q.done[id] = { best: best.length ? Math.min(...best) : 0, plays: Math.max(a?.plays || 0, r.plays || 0) };
    }
  }
  return d;
}
try {
  const d = stored(localStorage.getItem(KEY)),
    spare = stored(localStorage.getItem(SPARE_KEY));
  if (d && !d.v && spare && spare.v) save = mend(d, spare);
  else if (d) save = adopt(d);
  else if (spare && spare.v) save = adopt(spare);
} catch (e) {} // a save that cannot be read is left in storage, untouched until something is saved
const keep = () => {
  try {
    const s = JSON.stringify(save);
    localStorage.setItem(KEY, s);
    localStorage.setItem(SPARE_KEY, s);
  } catch (e) {}
};
/* A new save, as the New game page makes it: never in place of another. Its look is one nobody else has yet */
function addSave(name) {
  const untaken = (n, k) =>
    [...Array(n).keys()].find((i) => !save.slots.some((s) => s[k] === i)) ?? save.slots.length % n;
  // intro: 0 is “not seen yet”. A save from before the intro has no such field, and counts as seen
  save.slots.push({ ...blank(name, untaken(COLORS.length, 'color'), untaken(GEARS.length, 'gear')), intro: 0 });
  save.slot = save.slots.length - 1;
  keep();
}
function dropSave(i) {
  const was = save.slots[save.slot];
  save.slots.splice(i, 1);
  save.slot = Math.max(0, save.slots.indexOf(was));
  keep();
}
/* “Patch”, or “Patch 2” if there is a Patch already, and so on */
const newName = () => {
  let n = 1;
  while (save.slots.some((s) => s.name.toLowerCase() === (n > 1 ? 'patch ' + n : 'patch'))) n++;
  return n > 1 ? 'Patch ' + n : 'Patch';
};
/* what operator() needs to draw a player's Patch */
const looks = (p) => ({ color: COLORS[p.color][1], gear: p.gear, body: p.body });
const me = () => save.slots[save.slot] || guest,
  record = (slot, id) => slot.done[id] || { best: 0, plays: 0 }; // one player's best time and play count on one mission
