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
  // down the middle of the Mess, out through its west wall and down the lower passageway to the cargo bay
  ap: [
    [1211, 205],
    [1211, 1100],
    [800, 1100],
    [800, 1307],
    [1040, 1307],
  ],
  // both across the ops deck and through the big door: one to the helm, and one to the projector that shows Vega
  helm: [
    [1222, 205],
    [1222, 584],
    [2090, 584],
  ],
  core: [
    [1233, 205],
    [1233, 573],
    [1790, 573],
    [1790, 500],
  ],
  // west along the top of the server bay and up the upper passageway to the AI server
  server: [
    [1244, 205],
    [1244, 140],
    [812, 140],
    [812, -103],
    [1150, -103],
  ],
  book: [
    [1145, 205],
    [1145, 232],
    [1030, 232],
    [1030, 205],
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
  core: '#7fb4ff',
  server: '#e6dd86',
  book: '#b9a888',
};
const UP = [
    [1285, 205],
    [1285, 228],
    [1255, 228],
    [1255, 205],
  ],
  MR = [
    [1430, 205],
    [1430, 228],
    [1352, 228],
    [1352, 205],
  ],
  WAN = [
    [1544, -112],
    [1470, -112],
    [1470, 150],
    [1440, 150],
    [1440, 178],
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
          ? pick(['tv', 'laptop', 'scanner', 'fridge', 'server', 'helm', 'core'].filter((k) => k !== to && linked(k)))
          : 'router';
  const head = from === 'wan' ? IN : from === 'router' ? UP : rev(CABLE[from]);
  return { path: [...head, ...CABLE[to]], gate: from === 'wan' ? inWan : 0, sw: span(head), from };
}
