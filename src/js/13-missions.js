/* ---------- missions: CLAUDE.md lists what one can define ---------- */
const MISSIONS = {}, // filled in by the 80-mission files. The win card offers the next one in this order
  mission = () => MISSIONS[S.mission];
/* The ship page's plan: the three ships, and, for each mission that is not built yet, its name, its one short line and the words it
   brings in. Taken from docs/levels.md. A built mission says its own `line` and `words`. When a mission is built, move its entry
   here into the mission file. Until then it shows as Coming soon. No line may name what is wrong. A ship's last item is its place */
const LEVELS = 17,
  GROUPS = [
    ['Shuttle', 1, 2, 'shuttle'],
    ['Cargo ship', 3, 6, 'cargo'],
    ['Star Cruiser', 7, 17, 'ship'],
  ];
const PLAN = {
  9: {
    name: 'Nobody Asked',
    line: 'Something came in. Who asked for it?',
    words: ['firewall', 'virus'],
  },
  13: {
    name: 'The Way Out',
    line: 'Which door leads outside?',
    words: ['default gateway'],
  },
  14: {
    name: 'Stowaway',
    line: 'One radio too many.',
    words: ['strong password', 'guest Wi-Fi'],
  },
  15: {
    name: 'Full Bars, No Internet',
    line: 'Everything looks fine, but nothing loads.',
    words: [],
  },
  16: {
    name: 'Clean Sweep',
    line: 'The shuttle needs a good clean.',
    words: ['virus scan', 'update'],
  },
  17: { name: 'Lights Out', line: 'Everything at once.', words: [] },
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
  virus: 9, // what Null is. Nobody knows until the end of that mission, so ask sure()
  plates: 7,
  noise: 8, // interference
  scanner: 10,
  server: 10,
  book: 11,
  earth: 2, // the word, and “Relay to Earth” written in space above the ship
  wifi: 4,
  lan: 1, // the word LAN, once a mission has shown it
  wan: 2,
  address: 10, // IP addresses, and the numbers on packets
  packet: 10, // before this they are messages, drawn as envelopes
  mac: 11,
  arp: 11, // the arp-scan command
  setby: 11,
  yesterday: 2, // not a word: mission 1 is the player's first day
};
const taught = (k) => !S || (mission().level || 99) >= (TAUGHT[k] || 0);
/* whether the crew know what Null is: they do from the end of the mission that finds out (S.told), and in every one after it */
const sure = () => taught('virus') && (mission().level !== TAUGHT.virus || !!S?.told);
/* how help fades, from docs/levels.md: how many of a mission's hints a player may ask for */
const helpful = (m) => (!m.hints || m.level > 16 ? 0 : m.level > 12 ? 1 : 2);
const fresh = (id) => ({
  mission: id,
  again: record(me(), id).plays > 0, // cleared before: the extra suspects and false leads are for now, and never for the first time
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
