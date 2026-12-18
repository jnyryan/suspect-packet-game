/* ---------- missions: CLAUDE.md lists what one can define ---------- */
const MISSIONS = {}, // filled in by the 80-mission files. The win card offers the next one in this order
  mission = () => MISSIONS[S.mission];
/* The ship page's plan: the three ships, and, for each mission that is not built yet, its name, its one short line and the words it
   brings in. Taken from docs/levels.md. A built mission says its own `line` and `words`. When a mission is built, move its entry
   here into the mission file. Until then it shows as Coming soon. No line may name what is wrong. A ship's last item is its place */
const LEVELS = 15,
  GROUPS = [
    ['Shuttle', 1, 2, 'shuttle'],
    ['Cargo ship', 3, 6, 'cargo'],
    ['Star Cruiser', 7, 15, 'ship'],
  ];
const PLAN = {
  7: {
    name: 'The Sorting Room',
    line: 'So many cables, so few sockets.',
    words: ['switch', 'hub'],
  },
  8: {
    name: 'Noisy Neighbours',
    line: 'The killbots keep freezing. Why?',
    words: ['interference', 'access point'],
  },
  9: {
    name: 'House Numbers',
    line: 'Every device has a number.',
    words: ['IP address', 'packet', 'terminal', 'ping'],
  },
  10: {
    name: 'Take a Ticket',
    line: 'Numbers can run out.',
    words: ['lease', 'MAC address'],
  },
  12: {
    name: 'The Way Out',
    line: 'Which door leads outside?',
    words: ['gateway'],
  },
  13: {
    name: 'Stowaway',
    line: 'Somebody extra is on board.',
    words: ['strong password', 'guest Wi-Fi'],
  },
  14: {
    name: 'Full Bars, No Internet',
    line: 'Everything looks fine, but nothing loads.',
    words: [],
  },
  15: { name: 'Lights Out', line: 'Everything at once.', words: [] },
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
  setting: 6, // the word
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
