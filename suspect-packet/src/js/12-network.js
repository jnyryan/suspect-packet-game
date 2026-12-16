/* ---------- the network: every clue is worked out from this ---------- */
const DEV = {
  tv: {
    name: 'wall screen',
    x: 230,
    y: 195,
    hw: 66,
    room: 'rec deck',
    cry: 'The wall screen keeps losing the star map. We are flying half blind.',
  },
  console: {
    name: 'games console',
    x: 610,
    y: 195,
    hw: 56,
    room: 'rec deck',
    cry: 'The games console keeps dropping out. The night shift is not happy.',
  },
  laptop: {
    name: 'field laptop',
    x: 200,
    y: 975,
    hw: 62,
    room: 'barracks',
    cry: 'The field laptop connects, drops, then connects again. We need it.',
  },
  fridge: {
    name: 'smart fridge',
    x: 960,
    y: 975,
    hw: 38,
    room: 'mess',
    cry: 'The smart fridge keeps going offline. Yes, the fridge. Nobody is safe.',
  },
};
const IDS = Object.keys(DEV),
  ip = (n) => '192.168.1.' + n,
  ipH = (n) => `192.168.1.<i>${n}</i>`;
const MAC = {
    tv: '02:54:56:00:00:1c',
    console: '02:47:4d:00:00:7e',
    laptop: '02:4c:50:00:00:a3',
    fridge: '02:46:52:00:00:5d',
    scanner: '02:54:45:00:00:02',
    router: '02:52:54:00:00:01',
  },
  TERM = 2;
function newCase(first) {
  const [culprit, victim] = first ? ['console', 'tv'] : mix(IDS),
    pool = first ? [20, 11, 12, 13, 14, 21] : mix(Array.from({ length: 20 }, (_, i) => i + 10)).slice(0, 6),
    addr = {};
  let i = 1;
  addr[victim] = addr[culprit] = pool[0];
  for (const d of IDS) if (addr[d] === undefined) addr[d] = pool[i++];
  return { culprit, victim, addr, street: pool.slice().sort((a, b) => a - b) };
}
const answers = (n) => IDS.filter((d) => S.c.addr[d] === n),
  others = () => IDS.filter((d) => d !== S.c.culprit && d !== S.c.victim),
  The = (d) => 'the ' + DEV[d].name,
  dupe = () => S.c.addr[S.c.victim];
let S = null;
const fresh = () => ({
  phase: 'play',
  c: newCase(save.slots.every((s) => s.plays === 0)),
  clues: [],
  seen: {},
  tasks: { scan: false, plates: false },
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
});
