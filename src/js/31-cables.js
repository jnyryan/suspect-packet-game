/* cables: every device with a cable has its own into the switch, so you can see where the network divides. They go
   through walls as well as along the floor, the short way, and collars() marks each hole */
const CABLE = {
  // up the wall, and through it into the rec deck
  tv: [
    [1136, 205],
    [1136, 72],
    [380, 72],
    [380, 290],
    [230, 290],
    [230, 200],
  ],
  book: [
    [1152, 205],
    [1152, 232],
    [1000, 232],
    [1000, 205],
  ],
  // down across the ops deck, then left inside the wall under it, and through that wall into the barracks or the mess
  laptop: [
    [1168, 205],
    [1168, 784],
    [500, 784],
    [500, 1018],
    [200, 1018],
    [200, 980],
  ],
  scanner: [
    [1184, 205],
    [1184, 800],
    [610, 800],
    [610, 925],
  ],
  fridge: [
    [1200, 205],
    [1200, 816],
    [1085, 816],
    [1085, 1025],
    [960, 1025],
    [960, 980],
  ],
  // straight down through the mess and the wall below it, to the cargo bay
  ap: [
    [1216, 205],
    [1216, 1195],
    [1040, 1195],
    [1040, 1270],
  ],
  // across the ops deck and through the big door
  helm: [
    [1232, 205],
    [1232, 579],
    [2090, 579],
  ],
  // straight up through the ceiling to the AI server
  server: [
    [1248, 205],
    [1248, -50],
    [1150, -50],
    [1150, -103],
  ],
};
/* These have no cable. What is sent to them goes down the access point's cable and the rest of the way by radio, and a small
   Wi-Fi sign beside each one says so */
const AIRED = ['console', 'core'],
  wireless = (k) => AIRED.includes(k),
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
};
const UP = [
    [1345, 205],
    [1345, 228],
    [1264, 228],
    [1264, 205],
  ],
  MR = [
    [1465, 205],
    [1465, 228],
    [1395, 228],
    [1395, 205],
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
const LEN = {};
for (const k in CABLE) LEN[k] = span(CABLE[k]);
function along(c, d) {
  if (typeof c === 'string') c = CABLE[c];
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
      r < 0.45 && S.wan !== false
        ? 'wan'
        : r < 0.8
          ? pick(['tv', 'laptop', 'scanner', 'fridge', 'server', 'helm'].filter((k) => k !== to && linked(k)))
          : 'router';
  const head = from === 'wan' ? IN : from === 'router' ? UP : rev(CABLE[from]);
  return { path: [...head, ...CABLE[wire(to)]], gate: from === 'wan' ? inWan : 0, sw: span(head), from };
}
