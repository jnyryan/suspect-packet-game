/* cables: every device with a cable has its own into the switch, so you can see where the network divides. They go
   through walls as well as along the floor, the short way, and collars() marks each hole */
const CABLE = {
  // up the wall, and through it into the rec deck
  tv: [
    [871, 205],
    [871, 72],
    [380, 72],
    [380, 290],
    [230, 290],
    [230, 200],
  ],
  // through two walls and across the ops deck, then along inside the second wall, and down into the barracks or the mess
  laptop: [
    [887, 205],
    [887, 784],
    [500, 784],
    [500, 1018],
    [200, 1018],
    [200, 980],
  ],
  scanner: [
    [903, 205],
    [903, 800],
    [610, 800],
    [610, 925],
  ],
  // down the edge of the mess and through the wall below it, to the cargo bay
  ap: [
    [919, 205],
    [919, 816],
    [870, 816],
    [870, 1195],
    [1040, 1195],
    [1040, 1270],
  ],
  fridge: [
    [935, 205],
    [935, 800],
    [1085, 800],
    [1085, 1025],
    [960, 1025],
    [960, 980],
  ],
  // through the wall, then along the ops deck and through the big door
  helm: [
    [951, 205],
    [951, 579],
    [2090, 579],
  ],
  book: [
    [983, 205],
    [983, 230],
    [1130, 230],
    [1130, 205],
  ],
  // straight up through the ceiling to the AI server
  server: [
    [999, 205],
    [999, -50],
    [1150, -50],
    [1150, -103],
  ],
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
  book: '#b9a888',
  console: '#e8c547',
  trunk: '#4fb0c6',
};
const UP = [
    [1265, 205],
    [1265, 252],
    [967, 252],
    [967, 205],
  ],
  MR = [
    [1465, 205],
    [1465, 228],
    [1315, 228],
    [1315, 205],
  ],
  WAN = [
    [1544, -112],
    [1470, -112],
    [1470, 178],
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
  VIA = {},
  run = (k) => (VIA[k] ? [...CABLE[VIA[k]], ...CABLE[k]] : CABLE[k]);
let laid = '';
function lay(cables = {}, via = {}) {
  const now = JSON.stringify([cables, via]);
  if (now === laid) return;
  laid = now;
  for (const k in CABLE) delete CABLE[k];
  for (const k in VIA) delete VIA[k];
  for (const [k, c] of Object.entries({ ...BASE, ...cables })) if (c) CABLE[k] = c;
  Object.assign(VIA, via);
  for (const k in LEN) delete LEN[k];
  for (const k in CABLE) LEN[k] = span(run(k));
  if (bg) paintShip(); // the cables are painted into the floor
}
for (const k in CABLE) LEN[k] = span(CABLE[k]);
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
              ['tv', 'laptop', 'scanner', 'fridge', 'server', 'helm'].filter((k) => k !== to && awake(k) && !silent(k)),
            )
          : 'router';
  const head = from === 'wan' ? IN : from === 'router' ? UP : rev(CABLE[from]);
  return { path: [...head, ...run(wire(to))], gate: from === 'wan' ? inWan : 0, sw: span(head), from };
}
