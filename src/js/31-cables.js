/* cables: every device has its own cable into the switch, so you can see where the network divides */
const CABLE = {
  console: [
    [1156, 205],
    [1156, 572],
    [436, 572],
    [436, 300],
    [610, 300],
    [610, 200],
  ],
  tv: [
    [1167, 205],
    [1167, 582],
    [424, 582],
    [424, 290],
    [230, 290],
    [230, 200],
  ],
  laptop: [
    [1178, 205],
    [1178, 592],
    [400, 592],
    [400, 1018],
    [200, 1018],
    [200, 980],
  ],
  scanner: [
    [1189, 205],
    [1189, 602],
    [412, 602],
    [412, 1030],
    [610, 1030],
    [610, 980],
  ],
  fridge: [
    [1200, 205],
    [1200, 1025],
    [960, 1025],
    [960, 980],
  ],
  ap: [
    [1211, 205],
    [1211, 596],
    [1760, 596],
    [1760, 975],
    [1960, 975],
    [1960, 925],
  ],
  helm: [
    [1222, 205],
    [1222, 584],
    [1790, 584],
    [1790, 390],
    [2120, 390],
    [2120, 342],
  ],
  server: [
    [1233, 205],
    [1233, 572],
    [1668, 572],
    [1668, 400],
    [1730, 400],
    [1730, 342],
  ],
  book: [
    [1244, 205],
    [1244, 232],
    [1410, 232],
    [1410, 205],
  ],
};
const HUE = {
  console: '#d8a13a',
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
    [1042, 205],
    [1042, 228],
    [1145, 228],
    [1145, 205],
  ],
  MR = [
    [905, 205],
    [905, 228],
    [1018, 228],
    [1018, 205],
  ],
  WAN = [
    [868, 8],
    [868, 180],
    [892, 180],
  ],
  SKY = [
    [1330, -92],
    [868, -38],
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
  return { path: [...head, ...CABLE[to]], gate: from === 'wan' ? inWan : 0, sw: span(head), from };
}
