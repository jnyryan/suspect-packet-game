/* cables: every device with a cable has its own into the switch, so you can see where the network divides. They leave the server bay in a
   channel beside the corridor (DUCT), then follow the walls, and collars() marks where one goes into a room. They are 16 apart, like the sockets
   on the switch, and are in an order that never crosses */
const SOCKETS = 10, // on the switch. The last is the router's
  outlet = (i) => [892 + i * 16, -105];
const CABLE = {
  server: [outlet(0), [892, -55], [690, -55], [690, -103]],
  // the lease log, at the left-hand end of the server bay: it runs along under the server's cable
  book: [outlet(1), [908, -30], [280, -30], [280, -103]],
  // along the top of the rec deck
  tv: [outlet(2), [924, 50], [230, 50], [230, 150]],
  // along the main deck's back wall to engineering, where an old hub joins two machines to the one cable
  hub: [outlet(3), [940, 498], [-10, 498]],
  engine: [
    [-20, 510],
    [-20, 838],
    [-60, 838],
  ],
  power: [
    [-38, 480],
    [-38, 340],
  ],
  // all the way down, to the cargo bay
  ap: [outlet(4), [956, 1195], [1110, 1195], [1110, 1270]],
  fridge: [outlet(5), [972, 796], [1076, 796], [1076, 900]],
  helm: [outlet(6), [988, 498], [2085, 498], [2085, 560]],
  // the ones that go the shortest way round are on the right, so none of them cross: the terminal and the laptop in the operations bay
  scanner: [outlet(7), [1004, 50], [1112, 50], [1112, 160]],
  laptop: [outlet(8), [1020, 34], [1448, 34], [1448, 160]],
};
/* These have no cable, unless a mission gives them one. What is sent to them goes down the access point's cable and the rest of the
   way by radio, and a small Wi-Fi sign beside each one says so */
const AIRED = ['console', 'core'],
  wireless = (k) => (AIRED.includes(k) || (!!S && !!mission().aired?.includes(k))) && !CABLE[k], // aired: what a mission puts on the Wi-Fi
  wire = (k) => (wireless(k) ? 'ap' : k); // the cable a message for it goes along
const HUE = {
  tv: '#d9694f',
  laptop: '#8fb35a',
  scanner: '#6fc39a',
  fridge: '#c9d3c4',
  ap: '#b58be0',
  helm: '#e08fb0',
  server: '#e6dd86',
  hub: '#5a93ff',
  engine: '#b18cff',
  power: '#8fe0d0',
  book: '#b9a888',
  console: '#e8c547',
  trunk: '#4fb0c6',
};
const UP = [[1190, -105], [1190, -62], [1036, -62], outlet(SOCKETS - 1)],
  MR = [
    [1350, -105],
    [1350, -78],
    [1215, -78],
    [1215, -105],
  ],
  WAN = [
    [1544, -112],
    [1370, -112],
  ],
  SKY = [
    [1950, -190],
    [1652, -143],
  ];
const rev = (a) => [...a].reverse(),
  span = (c) => c.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - c[i][0], p[1] - c[i][1]), 0);
/* A mission can lay the cables differently: lay() takes the ones that change (null takes one away), and VIA says which cable a
   device's own cable hangs off, such as a second switch's. run(k) is the whole way from the switch in the server bay */
const BASE = Object.fromEntries(Object.entries(CABLE).map(([k, c]) => [k, c.map((p) => [...p])])),
  LEN = {},
  HUNG = { engine: 'hub', power: 'hub' }, // what hangs off another cable in every mission
  VIA = { ...HUNG },
  run = (k) => (VIA[k] ? [...CABLE[VIA[k]], ...CABLE[k]] : CABLE[k]);
let laid = '';
function lay(cables = {}, via = {}) {
  const now = JSON.stringify([cables, via]);
  if (now === laid) return;
  laid = now;
  for (const k in CABLE) delete CABLE[k];
  for (const k in VIA) delete VIA[k];
  for (const [k, c] of Object.entries({ ...BASE, ...cables })) if (c) CABLE[k] = c;
  Object.assign(VIA, HUNG, via);
  for (const k in LEN) delete LEN[k];
  for (const k in CABLE) LEN[k] = span(run(k));
  if (bg) paintShip(); // the cables are painted into the floor
}
for (const k in CABLE) LEN[k] = span(run(k));
function along(c, d) {
  if (typeof c === 'string') c = run(c);
  for (let i = 1; i < c.length; i++) {
    const l = Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]);
    if (d <= l)
      return [c[i - 1][0] + ((c[i][0] - c[i - 1][0]) * d) / l, c[i - 1][1] + ((c[i][1] - c[i - 1][1]) * d) / l];
    d -= l;
  }
  return c[c.length - 1];
}
/* a packet comes from outside (WAN), from the router, or from another device on board (LAN) */
const IN = [...SKY, ...WAN, ...MR, ...UP],
  inWan = span([...SKY, ...WAN, ...MR]);
function route3(to) {
  const r = Math.random(),
    from =
      r < 0.45 && S.wan !== false && !silent('wan')
        ? 'wan'
        : r < 0.8
          ? pick(
              ['tv', 'laptop', 'scanner', 'fridge', 'server', 'helm', 'engine', 'power'].filter(
                (k) => k !== to && awake(k) && !silent(k) && !(VIA[k] && VIA[k] === VIA[to]), // those two need no switch
              ),
            )
          : 'router';
  const head = from === 'wan' ? IN : from === 'router' ? UP : rev(run(from));
  return { path: [...head, ...run(wire(to))], gate: from === 'wan' ? inWan : 0, sw: span(head), from };
}
/* A hub copies whatever comes in at one socket to all the others. So a message for one of the machines on it also goes to the other, which
   throws it away, and so does one that either of them sends. copies() is those, to go along with the message itself */
const copies = (way, to) =>
  Object.keys(VIA)
    .filter((k) => VIA[k] === 'hub' && k !== to && k !== way.from && linked(k))
    .flatMap((k) => [
      ...(VIA[to] === 'hub'
        ? [{ path: [...way.path.slice(0, -CABLE[to].length), ...CABLE[k]], to: k, gate: way.gate, sw: way.sw }]
        : []),
      ...(VIA[way.from] === 'hub' ? [{ path: [...rev(CABLE[way.from]), ...CABLE[k]], to: k, gate: 0, sw: 0 }] : []),
    ]);
