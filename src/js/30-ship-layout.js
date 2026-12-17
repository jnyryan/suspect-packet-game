/* ---------- the ship ---------- */
/* The ship is the hull (five rooms, as it always was), plus three things joined to it. A nose block at the front holds the bridge,
   reached by an empty neck. Two flanges widen the hull above and below, and are reached only by one passageway each, down the middle line
   between the rooms. The engine at the back is only for show. SHIP is the whole of it, and the camera never leaves it. */
const SHIP = { x0: -130, y0: -280, x1: 2330, y1: 1540 };
const ROOMS = [
  { n: 'Rec deck', x: 60, y: 60, w: 700, h: 340, f: '#7c5a4b', wall: '#56392f' },
  { n: 'Server bay', x: 840, y: 60, w: 700, h: 340, f: '#4b7078', wall: '#2b4a52' },
  { n: 'Ops deck', x: 60, y: 480, w: 1480, h: 280, f: '#66736b', wall: '#3f4b45' },
  { n: 'Barracks', x: 60, y: 840, w: 700, h: 340, f: '#68764b', wall: '#434e30' },
  { n: 'Mess', x: 840, y: 840, w: 700, h: 340, f: '#8a7a52', wall: '#5c4f33' },
  { n: 'Front passage', x: 1530, y: 304, w: 220, h: 632, f: '#66736b', wall: '#3f4b45' },
  { n: 'Bridge', x: 1730, y: 262, w: 451, h: 716, f: '#4f6468', wall: '#2c3c41' },
  {
    n: 'Vega’s server bay',
    x: 110,
    y: -250,
    w: 1370,
    h: 280,
    f: '#4b7078',
    wall: '#2b4a52',
    poly: [
      [190, -250],
      [1400, -250],
      [1480, 30],
      [110, 30],
    ],
  },
  {
    n: 'Cargo bay',
    x: 110,
    y: 1210,
    w: 1370,
    h: 280,
    f: '#6d6a5c',
    wall: '#45433a',
    poly: [
      [110, 1210],
      [1480, 1210],
      [1400, 1490],
      [190, 1490],
    ],
  },
  {
    n: 'Airlock',
    x: 1230,
    y: 1222,
    w: 210,
    h: 260,
    f: '#7a5a3a',
    wall: '#4d3824',
    poly: [
      [1230, 1222],
      [1440, 1222],
      [1412, 1482],
      [1230, 1482],
    ],
  },
  // the two passageways between the rooms: painted on their own, but they count as places for the Wi-Fi
  { n: 'Passage up', x: 760, y: 30, w: 80, h: 450, plain: 1 },
  { n: 'Passage down', x: 760, y: 760, w: 80, h: 450, plain: 1 },
];
const HDOORS = [
    [1534, 565, 120],
    [1186, 1310, 120],
  ],
  LABEL = {
    'Ops deck': [800, 730],
    'Rec deck': [530, 376],
    'Server bay': [985, 376],
    Barracks: [410, 1156],
    Mess: [1190, 1156],
    Bridge: [1955, 944],
    'Vega’s server bay': [480, 0],
    'Cargo bay': [930, 1468],
    Airlock: [1325, 1462],
  };
const DOORS = [
  [350, 400],
  [1130, 400],
  [350, 760],
  [1130, 760],
];
const PASS = [
  [760, 24, 556],
  [760, 756, 1296],
]; // x, from, to: the passageways, 80 wide
const WALK = [
  [84, 155, 736, 384],
  [864, 155, 1516, 384],
  [84, 562, 1516, 744],
  [84, 935, 736, 1164],
  [864, 935, 1516, 1164],
  [1554, 399, 1760, 920], // the neck
  [1754, 357, 2157, 962], // the bridge
  [220, -150, 1370, 14], // Vega's server bay
  [220, 1305, 1210, 1474], // the cargo bay
  [1254, 1305, 1384, 1474], // the airlock
  [1180, 1318, 1290, 1422], // and the door into it
  [774, 0, 826, 570], // the way up
  [774, 740, 826, 1320], // the way down
  ...DOORS.map(([x, y]) => [x + 12, y - 30, x + 108, y + 180]),
  [1490, 572, 1670, 682],
];
const STUFF = {
  ...Object.fromEntries(IDS.map((d) => [d, { ...DEV[d], kind: 'dev' }])),
  router: { name: 'router', x: 1320, y: 200, hw: 54, kind: 'router' },
  book: { name: 'lease log', x: 1030, y: 200, hw: 38, kind: 'book' },
  scanner: { name: 'terminal', x: 610, y: 975, hw: 58, kind: 'task' },
  plates: { name: 'switch', x: 1200, y: 200, hw: 66, kind: 'task' },
  modem: { name: 'modem', x: 1440, y: 200, hw: 34, kind: 'spot' },
  table: { name: 'ops table', x: 800, y: 668, hw: 84, kind: 'table' },
  breaker: { name: 'breaker', x: 150, y: 562, hw: 30, kind: 'breaker' },
  server: { name: 'AI server', x: 1150, y: -110, hw: 60, kind: 'spot' },
  core: { name: 'Vega', x: 1860, y: 560, hw: 40, kind: 'spot' },
  helm: { name: 'helm', x: 1955, y: 380, hw: 100, kind: 'spot', wide: 60 },
  chair: { name: "captain's chair", x: 2020, y: 760, hw: 36, kind: 'spot' },
  ap: { name: 'Wi-Fi access point', x: 1040, y: 1300, hw: 36, kind: 'spot' },
  bots: { name: 'killbots', x: 500, y: 1470, hw: 230, kind: 'spot', ay: -82, wide: 200 },
  airlock: { name: 'airlock', x: 1385, y: 1340, hw: 30, kind: 'spot' },
  juno: { name: 'Commander Juno', x: 965, y: 650, kind: 'bot' },
  spool: { name: 'Spool', x: 930, y: 350, kind: 'bot' },
  ledger: { name: 'Ledger', x: 1380, y: 352, kind: 'bot' },
  latch: { name: 'Latch', x: 670, y: 350, kind: 'bot' },
  beacon: { name: 'Beacon', x: 690, y: 1085, kind: 'bot' },
  crumb: { name: 'Crumb', x: 260, y: 715, kind: 'bot' },
};
const HOME = Object.fromEntries(Object.keys(CREW).map((k) => [k, [STUFF[k].x, STUFF[k].y]])); // where the squad stand, unless a mission's places says otherwise
const SOLID = [
  [230, 352, 82, 26],
  [160, 1118, 86, 50],
  [1330, 1118, 72, 34],
  [1480, 366, 40, 20],
]; // sofa, bed, galley table, crates: x,y,half width,half depth
const round = (s) => [s.x - s.hw - 16, s.y - 40, s.x + s.hw + 16, s.y + 14]; // the floor a thing stands on
const BLOCK = [
  ...SOLID.map(([x, y, a, b]) => [x - a - 16, y - b - 4, x + a + 16, y + b + 8]),
  ...[
    'tv',
    'console',
    'laptop',
    'fridge',
    'router',
    'book',
    'scanner',
    'plates',
    'server',
    'helm',
    'airlock',
    'modem',
  ].map((k) => round(STUFF[k])),
  [694, 612, 906, 690],
  [1385, 560, 1475, 605],
  [1356, 920, 1474, 989],
  [1804, 520, 1916, 574], // Vega
  [1970, 715, 2070, 774], // the captain's chair
  [262, 1404, 738, 1480], // the killbots
  [314, -130, 588, -62], // spare crates
];
/* Where the player can be: the ship, or somewhere else on the same map, such as 33-shuttle.js.
   Only the floor of the place they are in can be walked on, so a tap never aims at a room nobody can reach */
const PLACES = { ship: { floor: WALK, blocks: BLOCK } };
let here = PLACES.ship,
  placed = {}, // what is in STUFF only for now: the place's own things, and the mission's
  blocks = BLOCK;
const free = (x, y) =>
  here.floor.some((r) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]) &&
  !blocks.some((r) => x > r[0] && x < r[2] && y > r[1] && y < r[3]);
const CELL = 20,
  GX = -200, // the grid starts a little past the ship's tail and roof...
  GY = -400,
  GW = (3220 - GX) / CELL, // ...and goes as far as the shuttle's nose
  GH = (1700 - GY) / CELL;
const open = new Uint8Array(GW * GH);
function arrive(place = 'ship', things = {}) {
  for (const k in placed) delete STUFF[k];
  here = PLACES[place];
  placed = { ...here.things, ...things };
  Object.assign(STUFF, placed);
  blocks = [
    ...here.blocks,
    ...Object.values(things)
      .filter((s) => s.solid)
      .map(round),
  ];
  for (let j = 0; j < GH; j++)
    for (let i = 0; i < GW; i++) open[j * GW + i] = free(GX + i * CELL + 10, GY + j * CELL + 10) ? 1 : 0;
}
arrive();
function nearCell(x, y) {
  let b = -1,
    bd = 1e9;
  for (let k = 0; k < open.length; k++)
    if (open[k]) {
      const dx = GX + (k % GW) * CELL + 10 - x,
        dy = GY + ((k / GW) | 0) * CELL + 10 - y,
        d = dx * dx + dy * dy;
      if (d < bd) {
        bd = d;
        b = k;
      }
    }
  return b;
}
function clear(a, b) {
  const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 7);
  for (let i = 1; i <= n; i++) if (!free(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n)) return false;
  return true;
}
function route(x, y) {
  // shortest way round the furniture
  const s = nearCell(S.x, S.y),
    e = nearCell(x, y),
    from = new Int32Array(open.length).fill(-1),
    q = [s];
  from[s] = s;
  for (let h = 0; h < q.length && from[e] < 0; h++) {
    const k = q[h],
      i = k % GW,
      j = (k / GW) | 0;
    for (const [a, b] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]) {
      const u = i + a,
        v = j + b,
        m = v * GW + u;
      if (
        u < 0 ||
        v < 0 ||
        u >= GW ||
        v >= GH ||
        !open[m] ||
        from[m] >= 0 ||
        (a && b && !(open[j * GW + u] && open[v * GW + i]))
      )
        continue;
      from[m] = k;
      q.push(m);
    }
  }
  if (from[e] < 0) return [];
  const pts = [];
  for (let k = e; k !== s; k = from[k]) pts.push({ x: GX + (k % GW) * CELL + 10, y: GY + ((k / GW) | 0) * CELL + 10 });
  pts.reverse();
  if (free(x, y)) pts.push({ x, y });
  const out = [];
  let at = { x: S.x, y: S.y },
    i = 0;
  while (i < pts.length) {
    let j = pts.length - 1;
    while (j > i && !clear(at, pts[j])) j--;
    out.push((at = pts[j]));
    i = j + 1;
  }
  return out;
}
