/* ---------- missions: CLAUDE.md lists what one can define ---------- */
const MISSIONS = {}, // filled in by the 80-mission files, and shown on the title screen in that order
  mission = () => MISSIONS[S.mission];
/* The level that teaches each thing, from docs/levels.md. Until then the ship draws it but never names it */
const TAUGHT = {
  tv: 2, // plain things, but level 1 is about one laptop
  console: 2,
  fridge: 2,
  router: 3,
  modem: 3,
  ap: 3,
  table: 4, // where debriefs happen
  hardware: 4,
  swap: 4,
  plates: 5,
  scanner: 7,
  server: 7,
  book: 8,
  relay: 2, // “Relay to Earth”, written in space above the ship
  wifi: 3,
  sides: 5, // the words LAN and WAN
  address: 7, // IP addresses, and the numbers on packets
  packet: 7, // before this they are messages, drawn as envelopes
  null: 7,
  mac: 8,
  setby: 8,
  yesterday: 2, // not a word: level 1 is the player's first day
};
const taught = (k) => !S || (mission().level || 99) >= (TAUGHT[k] || 0);
/* how help fades, from docs/levels.md: how many of a mission's hints this player may ask for. Operators get none */
const helpful = (m) => (pro() || !m.hints || m.level > 12 ? 0 : m.level > 9 ? 1 : 2);
const fresh = (id) => ({
  mission: id,
  phase: 'play',
  c: healthy(),
  clues: [],
  seen: {},
  tasks: {},
  off: {},
  term: [],
  chat: [],
  arp: false,
  power: 'on',
  dark: 0,
  wrong: 0,
  hints: 0,
  time: 0,
  x: 640,
  y: 700,
  fixed: false,
  ...MISSIONS[id].state(),
});
/* ---------- intel ---------- */
const clueText = (id) => mission().clue(id);
function learn(id) {
  const text = mission().clue?.(id);
  if (!text || S.clues.includes(id)) return false;
  S.clues.push(id);
  sfx.clue();
  msg('pip', text, 1);
  list();
  return true;
}
