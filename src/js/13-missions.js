/* ---------- missions: CLAUDE.md lists what one can define ---------- */
const MISSIONS = {}, // filled in by the 80-mission files
  mission = () => MISSIONS[S.mission];
/* The three ships, from Earth outwards, and the missions on each, in order. This is the only place the order is written down. Everything
   else is worked out from it: the numbers on the ship page, which start again at 1 on each ship, what is played next, which words a mission
   may use and how many hints it gives. To add a mission, put its id in here, and nothing else has to move */
const SHIPS = [
  { name: 'Shuttle', place: 'shuttle', missions: ['welcome', 'orders', 'unplugged'] },
  { name: 'Cargo ship', place: 'cargo', missions: ['boxes', 'strings', 'plug', 'autopilot'] },
  {
    name: 'Star Cruiser',
    place: 'ship',
    missions: [
      'sorting',
      'noisy',
      'firewall',
      'numbers',
      'tickets',
      'stolen',
      'wayout',
      'stowaway',
      'fullbars',
      'sweep', // on board the shuttle, which is docked with it
      'lights',
    ],
  },
];
/* every mission in the order it is played: ship by ship */
const STORY = SHIPS.flatMap((s) => s.missions);
/* A mission in the lists above that is not built yet goes here, by id: its name, its one short line and the words it brings in, from
   docs/levels.md. It shows as Coming soon. No line may name what is wrong. A built mission says its own */
const PLAN = {}; // every mission is built
/* The mission that teaches each thing, from docs/levels.md. Until then the ship draws it but never names it */
const TAUGHT = {
  tv: 'boxes', // plain things on the big ship, but the shuttle's missions are about one laptop
  console: 'boxes',
  fridge: 'boxes',
  router: 'strings', // on the big ship. Its panel says more than Two Boxes does
  modem: 'strings',
  crouter: 'boxes', // the cargo ship's router and modem
  cmodem: 'boxes',
  autopilot: 'autopilot', // the word itself is fine before that, but the label waits until the autopilot matters
  ap: 'noisy', // the access point: the cargo ship's Wi-Fi comes from its router
  table: 'plug', // where debriefs happen
  hardware: 'plug',
  swap: 'plug',
  setting: 'autopilot', // the word
  firewall: 'firewall',
  virus: 'firewall', // what Null lets loose
  plates: 'sorting',
  hub: 'noisy', // the old box in engineering is named from the second mission on the big ship
  noise: 'noisy', // interference
  scanner: 'numbers',
  server: 'numbers',
  book: 'tickets',
  earth: 'orders', // the word, and “Relay to Earth” written in space above the ship
  wifi: 'strings',
  lan: 'boxes', // the words LAN and WAN are on the cargo ship's router
  wan: 'boxes',
  address: 'numbers', // IP addresses, and the numbers on packets
  packet: 'numbers', // before this they are messages, drawn as envelopes
  mac: 'tickets',
  arp: 'tickets', // the arp-scan command
  setby: 'tickets',
  provider: 'fullbars', // the internet provider, and what a hop is
  guest: 'stowaway', // guest Wi-Fi, and what makes a password strong
  scan: 'sweep', // a virus scan
  update: 'sweep',
  gate: 'wayout', // the default gateway, the setting that says where the way out is
  yesterday: 'orders', // not a word: First Hello is the player's first day
};
/* Words that would give the story away: My words shows each as “?” until a mission that teaches it has been cleared */
const SECRET = new Set(['setting', 'firewall', 'virus', 'virus scan']);
/* A mission in none of the lists comes after everything, so it may use every word. A mission can also keep back a word of its own until the
   player has found out about it: notYet() lists those */
const taught = (k) => {
  if (!S) return true;
  const at = STORY.indexOf(S.mission);
  return (at < 0 || at >= STORY.indexOf(TAUGHT[k])) && !mission().notYet?.().includes(k);
};
/* how help fades, from docs/levels.md: how many of its hints a player may ask for. One from The Way Out on, and none in Lights Out */
const helpful = () => {
  const at = STORY.indexOf(S.mission);
  if (!mission().hints || at >= STORY.indexOf('lights')) return 0;
  return at >= STORY.indexOf('wayout') ? 1 : 2;
};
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
