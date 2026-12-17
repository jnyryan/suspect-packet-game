/* ---------- missions: CLAUDE.md lists what one can define ---------- */
const MISSIONS = {}, // filled in by the 80-mission files, and shown on the title screen in that order
  mission = () => MISSIONS[S.mission];
/* The title screen's plan: five groups of levels, and, for each level that is not built yet, what it will teach. Taken from docs/levels.md.
   A built mission says its own `learn` (plain words) and `words` (the words it brings in, for the shelf). When a level is built,
   move its entry here into the mission file. Until then it shows as Coming soon. No entry here may name what is wrong. */
const GROUPS = [
  ['Guided', 1, 3],
  ['First mysteries', 4, 6],
  ['Addresses and the terminal', 7, 9],
  ['Harder cases', 10, 12],
  ['Finale', 13, 13],
];
const PLAN = {
  5: {
    name: 'The Sorting Room',
    learn:
      'A box that sorts messages, so each one goes down one cable only. Which side of the box is yours, and which is the outside.',
    words: ['switch', 'LAN', 'WAN'],
  },
  6: {
    name: 'Noisy Neighbours',
    learn: 'Other things in the room can drown out radio.',
    words: ['interference'],
  },
  7: {
    name: 'House Numbers',
    learn: 'Every device has a number, and you can call it from a screen where you type commands.',
    words: ['IP address', 'packet', 'terminal', 'ping'],
  },
  8: {
    name: 'Take a Ticket',
    learn: 'Numbers are handed out like tickets, for a while. They can run out.',
    words: ['lease', 'MAC address'],
  },
  10: {
    name: 'The Way Out',
    learn: 'A message for the outside needs to know which door to use.',
    words: ['gateway'],
  },
  11: {
    name: 'Stowaway',
    learn:
      'The longer a secret is, the harder it is to guess. And visitors should get a separate network of their own.',
    words: ['strong password', 'guest Wi-Fi'],
  },
  12: {
    name: 'Full Bars, No Internet',
    learn: 'Not every fault is inside your home. Test one step at a time, in order, to find where it stops.',
    words: [],
  },
  13: { name: 'Lights Out', learn: 'Nothing new. Everything you have learned, at once.', words: [] },
};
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
