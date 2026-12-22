/* ---------- the network: every clue is worked out from this ---------- */
const DEV = {
  tv: {
    name: 'wall screen',
    x: 230,
    y: 195,
    hw: 66,
    room: 'rec deck',
  },
  console: {
    name: 'games console',
    x: 650,
    y: 195,
    hw: 56,
    room: 'rec deck',
  },
  laptop: {
    name: 'field laptop',
    x: 1448,
    y: 200,
    hw: 62,
    room: 'operations bay',
  },
  fridge: {
    name: 'smart fridge',
    x: 1076,
    y: 975,
    hw: 38,
    room: 'mess',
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
/* a ship with nothing wrong: one address each and two spare. A mission with a fault brings its own */
function healthy() {
  const pool = mix(Array.from({ length: 20 }, (_, i) => i + 10)).slice(0, 6);
  return { addr: Object.fromEntries(IDS.map((d, i) => [d, pool[i]])), street: pool.slice().sort((a, b) => a - b) };
}
const linked = (d) => !S?.off?.[d], // S.off holds whatever is unplugged or switched off
  awake = (d) => linked(d) && S?.nap !== d, // S.nap is a device that is asleep: plugged in, but it answers nobody
  /* S.c.more: other devices that have an address, such as a visitor's phone, as { id: { name, n, mac, gone } } */
  extras = () => Object.entries(S.c.more || {}),
  nameOf = (d) => S.c.more?.[d]?.name || DEV[d].name,
  macOf = (d) => S.c.more?.[d]?.mac || MAC[d],
  answers = (n) => [
    ...IDS.filter((d) => S.c.addr[d] === n && awake(d)),
    ...extras()
      .filter(([, m]) => m.n === n && !m.gone)
      .map(([id]) => id),
  ],
  others = () => IDS.filter((d) => d !== S.c.culprit && d !== S.c.victim),
  The = (d) => 'the ' + DEV[d].name,
  dupe = () => S.c.addr[S.c.victim],
  hacked = () => !!(S.c.culprit && mission().hacked), // Null is about: red alert, and Null's remarks
  byHand = (d) => !!S.c.victim && d === S.c.culprit; // it took the victim's address, which the router did not give it, so the router never logged it
let S = null;
