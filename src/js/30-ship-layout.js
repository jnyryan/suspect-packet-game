/* ---------- the ship ---------- */
/* The ship is the hull, with four rooms round the main deck, and what is joined to it. Engineering is at the back, with the engines behind
   it. The bridge is the nose at the front: the hull tapers from the main ship to the window, with no neck between. Two flanges widen the hull
   above and below. One corridor goes straight up and down through the middle, and is the only way into either flange. SHIP is the whole of it,
   flames and all, and the camera never leaves it. The ship is the same in every mission, unless the story moves something, and then the mission
   says why */
const SHIP = { x0: -630, y0: -280, x1: 2290, y1: 1540 };
const ROOMS = [
  { n: 'Engineering', x: -304, y: 270, w: 324, h: 700, f: '#57504a', wall: '#3a3238' },
  { n: 'Rec deck', x: 60, y: 60, w: 680, h: 340, f: '#7c5a4b', wall: '#56392f' },
  { n: 'Operations bay', x: 1010, y: 60, w: 530, h: 340, f: '#5f6488', wall: '#383c5c' },
  { n: 'Main deck', x: 60, y: 480, w: 1480, h: 280, f: '#66736b', wall: '#3f4b45' },
  { n: 'Bunk room', x: 60, y: 840, w: 680, h: 340, f: '#68764b', wall: '#434e30' },
  { n: 'Mess', x: 1010, y: 840, w: 530, h: 340, f: '#8a7a52', wall: '#5c4f33' },
  {
    n: 'Bridge',
    x: 1600,
    y: 172,
    w: 560,
    h: 896,
    f: '#66736b',
    wall: '#3f4b45',
    lean: 248, // how far its long walls close in on the way to the window
    poly: [
      [1600, 172],
      [2160, 420],
      [2160, 820],
      [1600, 1068],
    ],
  },
  {
    n: 'Server bay',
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
    n: 'Shuttle dock',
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
  {
    n: 'Airlock',
    x: 150,
    y: 1222,
    w: 150,
    h: 260,
    f: '#7a5a3a',
    wall: '#4d3824',
    poly: [
      [150, 1222],
      [300, 1222],
      [300, 1482],
      [178, 1482],
    ],
  },
  // the corridor, above and below the main deck: painted on its own, but each half counts as a place for the Wi-Fi
  { n: 'Passage up', x: 750, y: 30, w: 160, h: 450, plain: 1 },
  { n: 'Passage down', x: 750, y: 760, w: 160, h: 450, plain: 1 },
];
const LABEL = {
  Engineering: [-92, 940],
  'Main deck': [600, 730],
  'Rec deck': [650, 376],
  'Operations bay': [1410, 376],
  'Bunk room': [620, 1156],
  Mess: [1086, 1156],
  Bridge: [1700, 960],
  'Server bay': [330, 4],
  'Cargo bay': [930, 1468],
  'Shuttle dock': [1325, 1462],
  Airlock: [236, 1462],
};
/* The doorways. paintShell() draws what stands still, and slideDoors() in 32-ship-paint.js what slides open for the player. Each has a gap in
   WALK too, so change both together */
const DOOR_W = 160,
  DOORS = [
    [400, 400],
    [1160, 400],
    [400, 760],
    [1160, 760],
  ], // from the main deck to a room: a short way through, as wide as the door
  PASS = [
    [750, 24, 556],
    [750, 756, 1296],
  ], // x, from, to: the corridor
  SLIDERS = [
    [400, 396],
    [1160, 396],
    [400, 840],
    [1160, 840],
  ], // the small doors, each at the edge of its room
  GRAND = [
    [750, 34],
    [750, 1196],
  ], // the big doors to the server bay and the cargo bay
  SIDE = [
    [1570, 556, 190],
    [40, 540, 160],
  ]; // x of the middle, y, how long: the big doors in a side wall, to the bridge and to engineering
/* The cables have a channel of their own beside the corridor. Where people walk over cables, the floor is see-through mesh */
const DUCT = [916, 80], // x, how wide
  MESH = [
    [916, 557, 80, 202],
    [750, 785, 160, 34],
    [-37, 534, 34, 178],
    [-55, 366, 34, 100], // from the hub to the power computer
    [880, -88, 172, 112], // the server bay: all of them, on the way to the channel
    [673, -72, 207, 34],
    [1052, -79, 152, 34],
    [1204, -95, 163, 34],
    [1020, -47, 392, 34], // the lease log's cable, along the floor to the right-hand end
    [400, 483, 160, 31],
    [750, 483, 160, 31],
    [1160, 483, 160, 31],
    [1606, 482, 456, 32],
  ];
const WALK = [
  [-184, 365, 4, 956], // engineering, this side of the striped line
  [84, 155, 716, 384],
  [1034, 155, 1516, 384],
  [84, 562, 1516, 744],
  [84, 935, 716, 1164],
  [1034, 935, 1516, 1164],
  // the bridge, in slices that get shorter towards the window, because a floor is made of boxes
  ...Array.from({ length: 26 }, (_, i) => {
    const x = 1620 + i * 20,
      in_ = ((x + 20 - 1600) * 248) / 560;
    return [x, 267 + in_, x + 20, 1052 - in_];
  }),
  [220, -150, 1370, 14], // the server bay
  [1370, -70, 1440, 14], // and its right-hand end, where the lease log stands
  [320, 1305, 1210, 1474], // the cargo bay
  [186, 1305, 276, 1474], // the airlock at the back
  [240, 1314, 350, 1398], // and the door into it
  [1254, 1305, 1384, 1474], // the shuttle dock
  [1180, 1318, 1290, 1422], // and the door into it
  [764, 0, 896, 570], // the way up
  [764, 740, 896, 1320], // the way down
  ...DOORS.map(([x, y]) => [x + 12, y - 30, x + DOOR_W - 12, y + 180]),
  [1490, 568, 1690, 738], // to the bridge
  [-40, 556, 100, 692], // to engineering
];
const STUFF = {
  ...Object.fromEntries(IDS.map((d) => [d, { ...DEV[d], kind: 'dev' }])),
  router: { name: 'router', x: 1190, y: -110, hw: 54, kind: 'router' },
  book: { name: 'lease log', x: 1410, y: -6, hw: 38, kind: 'book' },
  scanner: { name: 'terminal', x: 1112, y: 200, hw: 58, kind: 'task' },
  plates: { name: 'switch', x: 964, y: -110, hw: 82, kind: 'task' },
  modem: { name: 'modem', x: 1350, y: -110, hw: 34, kind: 'spot' },
  table: { name: 'ops table', x: 1112, y: 330, hw: 84, kind: 'table' },
  breaker: { name: 'breaker', x: -170, y: 352, hw: 30, kind: 'breaker' },
  power: { name: 'power computer', x: -38, y: 351, hw: 34, kind: 'spot', flat: 1 },
  hub: { name: 'hub', x: -38, y: 525, hw: 34, kind: 'spot' },
  engine: { name: 'engine core', x: -102, y: 850, hw: 46, kind: 'spot' },
  server: { name: 'AI server', x: 690, y: -110, hw: 60, kind: 'spot' },
  core: { name: 'Vega', x: 1760, y: 470, hw: 40, kind: 'spot' },
  helm: { name: 'helm', x: 2095, y: 700, hw: 52, kind: 'spot', ay: -80, wide: 70 },
  chair: { name: "captain's chair", x: 1920, y: 690, hw: 36, kind: 'spot' },
  ap: { name: 'Wi-Fi access point', x: 1110, y: 1300, hw: 36, kind: 'spot' },
  bots: { name: 'killbots', x: 535, y: 1470, hw: 196, kind: 'spot', ay: -82, wide: 120 },
  airlock: { name: 'airlock', x: 206, y: 1340, hw: 30, kind: 'spot' }, // the one with nothing outside it
  dock: { name: 'shuttle dock', x: 1385, y: 1340, hw: 30, kind: 'spot' },
  juno: { name: 'Commander Juno', x: 1252, y: 300, kind: 'bot' },
  spool: { name: 'Spool', x: 520, y: -50, kind: 'bot' },
  ledger: { name: 'Ledger', x: 1410, y: 332, kind: 'bot' },
  latch: { name: 'Latch', x: 1060, y: 710, kind: 'bot' },
  beacon: { name: 'Beacon', x: 1760, y: 860, kind: 'bot' },
  crumb: { name: 'Crumb', x: 400, y: 715, kind: 'bot' },
};
/* everything as it stands on the big ship. A mission can move a thing for a while (things() with the same id), and it comes back here after */
const ORIGIN = { ...STUFF };
const HOME = Object.fromEntries(Object.keys(CREW).map((k) => [k, [STUFF[k].x, STUFF[k].y]])); // where the squad stand, unless a mission's places says otherwise
const COUNTER = 1455; // the middle of the mess counter, with the microwave and the baby monitor on it
const PODS = [610, 680]; // the charging pods on the bunk room's back wall
const SOLID = [
  ...PODS.map((x) => [x, 975, 24, 14]),
  [230, 352, 82, 26],
  [160, 998, 86, 50],
  [160, 1118, 86, 50],
  [1400, 1118, 72, 34],
]; // charging pods, sofa, two beds, galley table: x,y,half width,half depth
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
    'airlock',
    'dock',
    'modem',
    'engine',
    'hub',
  ].map((k) => round(STUFF[k])),
  [1022, 274, 1202, 352], // the ops table
  [230, 920, 414, 989], // the lockers
  [COUNTER - 59, 920, COUNTER + 59, 989], // the mess counter
  [1704, 430, 1816, 484], // Vega
  [1870, 645, 1970, 704], // the captain's chair
  [2044, 500, 2150, 735], // the helm
  [325, 1404, 744, 1480], // the killbots
];
/* Where the player can be: the ship, or somewhere else on the same map, such as 35-shuttle-box.js and 36-cargo-ship.js.
   Only the floor of the place they are in can be walked on, so a tap never aims at a room nobody can reach */
const PLACES = { ship: { floor: WALK, blocks: BLOCK } };
let here = PLACES.ship,
  onShip = () => here === PLACES.ship, // the big ship itself, with its engines, airlocks and cables
  placed = {}, // what is in STUFF only for now: the place's own things, and the mission's
  blocks = BLOCK;
let ground = WALK; // the floor of this place. A place may give its floor as a function, if it changes from mission to mission
const free = (x, y) =>
  ground.some((r) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]) &&
  !blocks.some((r) => x > r[0] && x < r[2] && y > r[1] && y < r[3]);
const CELL = 20,
  GX = -400, // the grid starts a little past the ship's tail and roof...
  GY = -400,
  GW = (5200 - GX) / CELL, // ...and goes past the shuttle to the far end of the cargo ship
  GH = (1700 - GY) / CELL;
const open = new Uint8Array(GW * GH);
function arrive(place = 'ship', things = {}) {
  for (const k in placed) ORIGIN[k] ? (STUFF[k] = ORIGIN[k]) : delete STUFF[k]; // a thing that was moved goes back where it was
  here = PLACES[place];
  ground = typeof here.floor === 'function' ? here.floor() : here.floor;
  placed = { ...here.things, ...things };
  Object.assign(STUFF, placed);
  const moved = Object.keys(things)
    .filter((k) => ORIGIN[k])
    .map((k) => round(ORIGIN[k]).join());
  blocks = [
    ...here.blocks.filter((r) => !moved.includes(r.join())), // nothing stands in its old place now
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
