/* ---------- missions: CLAUDE.md lists what one can define ---------- */
const MISSIONS = {}, // filled in by the 80-mission files, and shown on the title screen in that order
  mission = () => MISSIONS[S.mission];
/* The title screen's plan: the three ships, and, for each mission that is not built yet, what it will teach. Taken from docs/levels.md.
   A built mission says its own `learn` (plain words) and `words` (the words it brings in, for the shelf). When a mission is built,
   move its entry here into the mission file. Until then it shows as Coming soon. No entry here may name what is wrong. */
const LEVELS = 15,
  GROUPS = [
    ['Shuttle', 1, 2],
    ['Cargo ship', 3, 6],
    ['Star Cruiser', 7, 15],
  ];
const PLAN = {
  6: {
    name: 'Autopilot Offline',
    learn: 'The ship will not fly itself, and every part of it looks fine. Find out why.',
    words: ['setting'],
  },
  7: {
    name: 'The Sorting Room',
    learn: 'Why a big network needs a box that sorts messages, so each one goes down one cable only.',
    words: ['switch', 'hub'],
  },
  8: {
    name: 'Noisy Neighbours',
    learn: 'Other things in the room can drown out radio. And a box whose only job is the radio.',
    words: ['interference', 'access point'],
  },
  9: {
    name: 'House Numbers',
    learn: 'Every device has a number, and you can call it from a screen where you type commands.',
    words: ['IP address', 'packet', 'terminal', 'ping'],
  },
  10: {
    name: 'Take a Ticket',
    learn: 'Numbers are handed out like tickets, for a while. They can run out.',
    words: ['lease', 'MAC address'],
  },
  12: {
    name: 'The Way Out',
    learn: 'A message for the outside needs to know which door to use.',
    words: ['gateway'],
  },
  13: {
    name: 'Stowaway',
    learn:
      'The longer a secret is, the harder it is to guess. And visitors should get a separate network of their own.',
    words: ['strong password', 'guest Wi-Fi'],
  },
  14: {
    name: 'Full Bars, No Internet',
    learn: 'Not every fault is inside your home. Test one step at a time, in order, to find where it stops.',
    words: [],
  },
  15: { name: 'Lights Out', learn: 'Nothing new. Everything you have learned, at once.', words: [] },
};
/* The mission that teaches each thing, from docs/levels.md. Until then the ship draws it but never names it */
const TAUGHT = {
  tv: 3, // plain things on the big ship, but the shuttle's missions are about one laptop
  console: 3,
  fridge: 3,
  router: 4, // on the big ship. Its panel says more than mission 3 does
  modem: 4,
  crouter: 3, // the cargo ship's router and modem
  cmodem: 3,
  autopilot: 6, // the word itself is fine before that, but the label waits until the autopilot matters
  ap: 8, // the access point: the cargo ship's Wi-Fi comes from its router
  table: 5, // where debriefs happen
  hardware: 5,
  swap: 5,
  null: 6,
  plates: 7,
  scanner: 9,
  server: 9,
  book: 10,
  earth: 2, // the word, and “Relay to Earth” written in space above the ship
  wifi: 4,
  lan: 1, // the word LAN, once a mission has shown it
  wan: 2,
  address: 9, // IP addresses, and the numbers on packets
  packet: 9, // before this they are messages, drawn as envelopes
  mac: 10,
  setby: 10,
  yesterday: 2, // not a word: mission 1 is the player's first day
};
const taught = (k) => !S || (mission().level || 99) >= (TAUGHT[k] || 0);
/* how help fades, from docs/levels.md: how many of a mission's hints this player may ask for. Operators get none */
const helpful = (m) => (pro() || !m.hints || m.level > 14 ? 0 : m.level > 11 ? 1 : 2);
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
