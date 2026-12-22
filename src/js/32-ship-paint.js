const cv = $('#view'),
  g = cv.getContext('2d'),
  lc = document.createElement('canvas'),
  lg = lc.getContext('2d');
let vw = 0,
  vh = 0,
  dpr = 1,
  sc = 1,
  bg = null,
  bk = 1;
/* The painting of the ship goes on one canvas, a little way past the ship all round. Some phones refuse a canvas of more than
   16.7 million pixels, so paintShip() makes it less sharp on a big ship instead of making it too big to draw */
const M = 180,
  TAIL = -470, // the painting stops just behind the engines: ions() draws the flames, and sky() the stars round them
  BG = { x: TAIL, y: SHIP.y0 - M, w: SHIP.x1 - TAIL + M, h: SHIP.y1 - SHIP.y0 + 2 * M },
  MAX_PIXELS = 16e6;
const MID = { x: (SHIP.x0 + SHIP.x1) / 2, y: (SHIP.y0 + SHIP.y1) / 2 },
  cam = { ...MID };
/* How big everything is on the screen. It is the same on every ship, so nothing changes size from one mission to the next */
const shipZoom = () => Math.max(0.6, Math.min(1.5, Math.min(vw / 1260, vh / 770)));
const fit = () => {
  if (here.view) [sc, cam.x, cam.y] = whole();
  else sc = shipZoom();
};
/* to show a whole box at once, for something to watch: beside the chat, or between it and the action button if that leaves
   more room. It never comes in closer than usual. Gives the scale and where to point the camera */
function whole([x0, y0, x1, y1] = here.view, least = here.least || 0.5, top = 52) {
  const talk = !chat.hidden && !chat.classList.contains('shut'),
    phone = vw <= 620,
    tall = Math.min(vw <= 720 ? vh * 0.4 : vh * 0.46, vw <= 720 ? 320 : 370), // as in hud.css
    gaps = $('#hud').hidden
      ? [[0, 0, vw, vh]]
      : phone
        ? [[0, 150, vw, vh - (talk ? 318 : 110)]]
        : [[0, top, vw - (talk ? 340 : 0), vh], ...(talk ? [[0, tall + 16, vw, vh - 104]] : [])],
    size = ([l, t, r, b]) => Math.min((r - l) / (x1 - x0), (b - t) / (y1 - y0)),
    gap = gaps.reduce((a, b) => (size(b) > size(a) ? b : a)),
    s = Math.max(least, Math.min(shipZoom(), size(gap)));
  return [
    s,
    (x0 + x1) / 2 - ((gap[0] + gap[2]) / 2 - vw / 2) / s,
    (y0 + y1) / 2 - ((gap[1] + gap[3]) / 2 - vh / 2) / s,
  ];
}
function size() {
  vw = innerWidth || 800;
  vh = innerHeight || 600;
  dpr = Math.min(devicePixelRatio || 1, 2);
  fit();
  cv.width = vw * dpr;
  cv.height = vh * dpr;
  lc.width = Math.ceil(vw / 4);
  lc.height = Math.ceil(vh / 4);
  g.lineCap = g.lineJoin = 'round';
  paintShip();
  here.paint?.();
}
function path2(x, y, w, h) {
  const p = new Path2D();
  p.rect(x, y, w, h);
  return p;
}
function hazard(g, x, y, w, h) {
  g.save();
  g.clip(path2(x, y, w, h));
  g.fillStyle = '#d8962c';
  g.fillRect(x, y, w, h);
  g.fillStyle = '#17130b';
  for (let i = -h; i < w; i += 26) {
    g.beginPath();
    g.moveTo(x + i, y + h);
    g.lineTo(x + i + h, y);
    g.lineTo(x + i + h + 13, y);
    g.lineTo(x + i + 13, y + h);
    g.fill();
  }
  g.restore();
}
/* Space goes straight onto the screen, behind the painted ship, so there is no edge to see however far out the camera looks.
   The painting has its own stars, and these carry on where it stops. x0 to x1 and y0 to y1 is what is in view */
const PLANET = { x: 2420, y: -240, r: 200 };
const star = (g, x, y, a, b) => C(g, x, y, a * 2 + 0.5, b > 0.8 ? '#ffce8a' : '#b9cfd0', 0);
let drift = 0; // how far the stars have streamed past, while a ship flies
function sky(g, x0, y0, x1, y1) {
  const cell = 215; // four stars in each, about as many as the painting has
  x0 += drift;
  x1 += drift;
  for (let i = Math.floor(x0 / cell); i * cell < x1; i++)
    for (let j = Math.floor(y0 / cell); j * cell < y1; j++)
      for (let n = 0; n < 4; n++) {
        const r = (k) => {
            const v = Math.sin(i * 127.1 + j * 311.7 + n * 74.7 + k * 39.3) * 43758.5;
            return v - Math.floor(v);
          },
          x = (i + r(0)) * cell - drift,
          y = (j + r(1)) * cell;
        if (x < BG.x || x > BG.x + BG.w || y < BG.y || y > BG.y + BG.h) star(g, x, y, r(2), r(3));
      }
  C(g, PLANET.x, PLANET.y, PLANET.r, '#4a2c22', 0);
  C(g, PLANET.x - 28, PLANET.y - 32, PLANET.r - 34, '#7a4630', 0);
}
/* the same floor tiles as the rooms have, for the doorways and passageways between them */
function deck(g, x, y, w, h, f = '#66736b') {
  g.save();
  g.clip(path2(x, y, w, h));
  g.fillStyle = f;
  g.fillRect(x, y, w, h);
  for (let j = Math.floor(y / 70); j * 70 < y + h; j++)
    for (let i = Math.floor(x / 70) - 1; i * 70 < x + w; i++) {
      const tx = i * 70 + (j % 2 ? 35 : 0);
      if ((i * 7 + j * 3) % 5 === 0) {
        g.fillStyle = '#00000016';
        g.fillRect(tx, j * 70, 70, 70);
      }
      R(g, tx, j * 70, 70, 70, 0, null, 2, '#0000001c');
    }
  g.restore();
}
/* walls and floor, from a { x, y, w, h, f: floor colour, wall } */
function paintRoom(g, q) {
  R(g, q.x, q.y, q.w, q.h, 8, q.f, 6);
  g.save();
  g.clip(path2(q.x + 3, q.y + 3, q.w - 6, q.h - 6));
  for (let j = 0; j < Math.max(5, q.h / 70 - 1); j++)
    for (let i = 0; i < 22; i++) {
      const x = q.x + i * 70 + (j % 2 ? -35 : 0),
        y = q.y + 70 + j * 70;
      if ((i * 7 + j * 3) % 5 === 0) {
        g.fillStyle = '#00000016';
        g.fillRect(x, y, 70, 70);
      }
      R(g, x, y, 70, 70, 0, null, 2, '#0000001c');
    }
  g.fillStyle = q.wall;
  g.fillRect(q.x, q.y, q.w, 70);
  g.fillStyle = '#00000030';
  for (let i = 1; i < q.w / 116; i++) g.fillRect(q.x + i * 116, q.y, 4, 70);
  g.fillStyle = '#ffffff14';
  g.fillRect(q.x, q.y, q.w, 12);
  g.fillStyle = '#0005';
  g.fillRect(q.x, q.y + 70, q.w, 16);
  g.fillStyle = INK;
  g.fillRect(q.x, q.y + 67, q.w, 5);
  for (let i = 0; i < q.w / 116; i++) {
    const x = q.x + i * 116 + 14;
    R(g, x, q.y + 18, 92, 42, 4, '#00000022', 2.5, '#00000055');
    g.fillStyle = '#ffffff12';
    g.fillRect(x + 3, q.y + 20, 86, 4);
    if (i % 3 === 1) {
      g.fillStyle = '#00000055';
      for (let k = 0; k < 4; k++) g.fillRect(x + 12, q.y + 29 + k * 7, 68, 3);
    } else
      for (const [a, b] of [
        [8, 26],
        [84, 26],
        [8, 52],
        [84, 52],
      ])
        C(g, x + a, q.y + b, 2.2, '#ffffff2e', 0);
  }
  g.restore();
}
/* the two flanges, the airlock and the shuttle dock are not boxes, so each is painted inside its own outline */
function paintPod(g, q) {
  const d = 'M' + q.poly.map(([x, y]) => `${x} ${y}`).join('L') + 'Z';
  g.save();
  g.clip(path(d));
  paintRoom(g, q);
  if (q.lean) {
    // the far wall slopes down towards the window, so it is the usual wall, painted on a slant
    g.transform(1, q.lean / q.w, 0, 1, q.x, q.y);
    g.clip(path2(0, 0, q.w, 74));
    paintRoom(g, { ...q, x: 0, y: 0, h: 200 });
  }
  g.restore();
  P(g, d, null, q.lean ? 6 : 10, q.lean ? INK : q.wall);
}
/* the comms array: a dish on a truss, bolted to the slanted front end of the top flange */
function comms(g) {
  P(g, 'M1428 -172L1474 -12', null, 26);
  P(g, 'M1428 -172L1474 -12', null, 16, '#8b9a92'); // the plate against the hull
  for (const k of [0.06, 0.36, 0.66, 0.94]) C(g, 1428 + 46 * k, -172 + 160 * k, 4, '#4c5952', 2.5);
  P(g, 'M1442 -134L1556 -132M1464 -52L1556 -104M1462 -134L1488 -66L1506 -133L1526 -87L1540 -132', null, 15);
  P(g, 'M1442 -134L1556 -132M1464 -52L1556 -104M1462 -134L1488 -66L1506 -133L1526 -87L1540 -132', null, 7, '#8b9a92');
  // two whip aerials and a warning light on top of the plate
  P(g, 'M1426 -176V-236M1410 -176V-212', null, 7);
  P(g, 'M1426 -176V-236M1410 -176V-212', null, 2.5, '#c9d3c4');
  C(g, 1426, -240, 6, '#e5482f', 3);
  g.save();
  g.translate(1580, -122);
  g.rotate(-0.28);
  R(g, -56, -26, 40, 52, 8, '#4c5952', 5);
  R(g, -48, -14, 20, 28, 3, '#f5a92f', 3);
  P(g, 'M6 -88Q-74 0 6 88Z', '#8b9a92', 6); // the back of the bowl
  P(g, 'M-22 -44Q-40 0 -22 44M-4 -70Q-14 0 -4 70', null, 3, '#4c5952');
  C(g, 6, 0, 20, '#dfe6da', 6, INK, 88);
  C(g, 8, 0, 12, '#b9c6c0', 0, INK, 68);
  C(g, 10, 0, 6, '#8b9a92', 0, INK, 36);
  P(g, 'M8 -64L74 0L8 64M8 0H74', null, 8);
  P(g, 'M8 -64L74 0L8 64M8 0H74', null, 3, '#c9d3c4');
  C(g, 76, 0, 11, '#5cc8f2', 4.5);
  C(g, 73, -3, 3.5, '#e6fbff', 0);
  g.restore();
}
/* a wall of glass across the front of the bridge, and the bars that hold it */
function paintGlass(g) {
  const d = 'M2160 420L2214 446Q2290 620 2214 794L2160 820Z';
  P(g, d, '#0d2f3c', 8);
  g.save();
  g.clip(path(d));
  const c = g.createLinearGradient(2160, 0, 2255, 0);
  c.addColorStop(0, '#6fe3ff22');
  c.addColorStop(1, '#6fe3ff88');
  g.fillStyle = c;
  g.fillRect(2150, 410, 130, 420);
  P(g, 'M2150 600L2270 480V520L2150 640ZM2150 660L2270 540V552L2150 672Z', '#ffffff3c', 0);
  g.restore();
  P(g, 'M2160 520L2238 504M2160 620H2252M2160 720L2238 736', null, 11);
  P(g, 'M2160 520L2238 504M2160 620H2252M2160 720L2238 736', null, 5, '#8b9a92');
  P(g, d, null, 4, '#8b9a92');
  P(g, 'M2226 470Q2284 620 2226 770', null, 5, '#c9f6ff');
}
/* Three ion drives at the back. paintDrive() is the metal, and ions() the glow: a purple plume from each, as hot nitrogen gives */
const DRIVES = [370, 620, 870],
  DRIVE_X = -330; // where they join the hull
function paintDrive(g, y) {
  g.save();
  g.translate(DRIVE_X, y);
  R(g, -8, -82, 50, 164, 10, '#4c5952', 6);
  P(g, 'M0 -70Q-34 -78 -66 -112V112Q-34 78 0 70Z', '#8b9a92', 6);
  P(g, 'M-14 -74V74M-34 -86V86', null, 4, '#4c5952');
  P(g, 'M-52 -92Q-58 -30 -56 -10', null, 5, '#ffffff55');
  for (const k of [-46, 0, 46]) R(g, -2, k - 9, 34, 18, 4, '#f5a92f', 4); // coils
  C(g, -66, 0, 22, '#1a1030', 6, INK, 112);
  C(g, -66, 0, 13, '#3a1f6b', 3, '#b58be0', 92);
  P(g, 'M-72 -60H-60M-74 -30H-58M-76 0H-56M-74 30H-58M-72 60H-60', null, 3, '#b58be0');
  g.restore();
}
function ions(g) {
  const was = g.globalCompositeOperation;
  for (const [i, y] of DRIVES.entries()) {
    const f = still ? 1 : 1 + Math.sin(t * 9 + i * 2) * 0.04 + Math.sin(t * 23 + i) * 0.025,
      blob = (x, r, stops) => {
        const c = g.createRadialGradient(x, 0, 0, x, 0, r);
        stops.forEach((s, k) => c.addColorStop(k / (stops.length - 1), s));
        g.fillStyle = c;
        g.beginPath();
        g.arc(x, 0, r, 0, 7);
        g.fill();
      },
      plume = (w, l, stops) => {
        const c = g.createLinearGradient(-60, 0, -60 - l, 0);
        stops.forEach((s, k) => c.addColorStop(k / (stops.length - 1), s));
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(-64, -w);
        g.quadraticCurveTo(-60 - l * 0.45, -w * 0.8, -60 - l, 0);
        g.quadraticCurveTo(-60 - l * 0.45, w * 0.8, -64, w);
        g.fill();
      };
    g.save();
    g.translate(DRIVE_X, y);
    g.globalCompositeOperation = 'lighter';
    blob(-110, 230, ['#a24dff88', '#7a2bff33', '#5a1bff00']);
    plume(98, 400 * f, ['#b44dffcc', '#8a3dffaa', '#5a2bff00']);
    plume(62, 300 * f, ['#e88bff99', '#b45bff77', '#8a3dff00']);
    plume(28, 210 * f, ['#ffffffb0', '#f3c9ff88', '#c36bff00']);
    for (let k = 0; k < 3; k++) blob(-135 - k * 62 * f, 34 - k * 7, ['#ffffff88', '#f0b0ff44', '#c36bff00']); // bright knots
    if (!still)
      for (let k = 0; k < 9; k++) {
        const a = (t * (0.7 + (k % 3) * 0.2) + k * 0.37 + i * 0.2) % 1;
        C(
          g,
          -70 - a * 330,
          Math.sin(k * 5.1 + i) * 70 * (1 - a * 0.7),
          3.5 * (1 - a) + 1,
          `rgba(240,190,255,${1 - a})`,
          0,
        );
      }
    blob(-66, 70, ['#ffffffaa', '#c36bff55', '#8a3dff00']);
    g.restore();
  }
  g.globalCompositeOperation = was;
}
/* The cables lie in open channels in the floor: a steel edge, a dark bed, and a bar across now and then. Those that run side by side
   share one, and mesh() covers them where people walk. litCables() picks out one at a time */
function gutters(g, all, line) {
  for (const c of all) line(c, 34, INK);
  for (const c of all) line(c, 29, '#6b7871');
  for (const c of all) line(c, 22, '#151c1a');
}
function grating(g, all) {
  const gap = 150;
  for (const col of [INK, '#6b7871'])
    for (const c of all)
      for (let i = 1; i < c.length; i++) {
        const [[x0, y0], [x1, y1]] = [c[i - 1], c[i]],
          up = x0 === x1,
          [a, b] = up ? [y0, y1].sort((m, n) => m - n) : [x0, x1].sort((m, n) => m - n),
          [w, h] = col === INK ? [15, 5] : [14, 2.5];
        g.fillStyle = col;
        for (let k = Math.ceil((a + 30) / gap) * gap; k < b - 30; k += gap)
          up ? g.fillRect(x0 - w, k - h, w * 2, h * 2) : g.fillRect(k - h, y0 - w, h * 2, w * 2);
      }
}
/* where a cable goes through a wall: a steel collar with a bolt at each end, so it plainly goes in here and comes out there */
function collars(g, all) {
  const holes = [];
  for (const q of ROOMS) {
    if (q.plain || q.lean) continue;
    for (const c of all)
      for (let i = 1; i < c.length; i++) {
        const [[x0, y0], [x1, y1]] = [c[i - 1], c[i]],
          inside = (v, a, b) => v > Math.min(a, b) && v < Math.max(a, b);
        if (x0 === x1 && x0 > q.x && x0 < q.x + q.w && (x0 < DUCT[0] - 30 || x0 > DUCT[0] + DUCT[1] + 30))
          for (const y of [q.y, q.y + q.h])
            if (
              inside(y, y0, y1) &&
              !DOORS.some(([dx, dy]) => x0 > dx && x0 < dx + DOOR_W && y > dy - 10 && y < dy + 170)
            )
              holes.push([x0, y, 1]);
        if (y0 === y1 && y0 > q.y && y0 < q.y + q.h)
          for (const x of [q.x, q.x + q.w])
            if (inside(x, x0, x1) && !SIDE.some(([dx, dy]) => Math.abs(x - dx) < 40 && y0 > dy - 60))
              holes.push([x, y0, 0]);
      }
  }
  // cables side by side go through one hole
  holes.sort((m, n) => m[2] - n[2] || (m[2] ? m[1] - n[1] || m[0] - n[0] : m[0] - n[0] || m[1] - n[1]));
  const plates = [];
  for (const [x, y, flat] of holes) {
    const z = plates[plates.length - 1],
      [line, at] = flat ? [y, x] : [x, y];
    if (z && z.flat === flat && z.line === line && at - z.to < 40) z.to = at;
    else plates.push({ flat, line, from: at, to: at });
  }
  for (const { flat, line, from, to } of plates) {
    const long = to - from + 56;
    flat
      ? R(g, from - 28, line - 9, long, 18, 4, '#8b9a92', 4.5)
      : R(g, line - 9, from - 28, 18, long, 4, '#8b9a92', 4.5);
    for (const k of [from - 21, to + 21]) C(g, flat ? k : line, flat ? line : k, 2.6, '#2b3531', 0);
  }
}
function strand(g, c, w, col) {
  g.beginPath();
  c.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
  g.lineWidth = w;
  g.strokeStyle = col;
  g.stroke();
}
/* Whose cable is lit up: the thing in reach, the one a message is going along, or, at the switch, each in turn */
function litCables() {
  if (!onShip() || out() || !S || mode === 'title') return [];
  const ks = Object.keys(CABLE);
  if (mail) return ks.filter((k) => mail.path.includes(CABLE[k][1]));
  if (near === 'plates') return still ? [] : [ks[Math.floor(t / 0.9) % ks.length]];
  if (near === 'hub') return ['hub', ...ks.filter((k) => VIA[k] === 'hub')];
  return wireless(near) ? ['ap'] : CABLE[near] ? [VIA[near], near].filter(Boolean) : []; // on the Wi-Fi, it is the access point's
}
function showCables(g) {
  for (const k of litCables()) {
    strand(g, CABLE[k], 24, HUE[k] + '50');
    strand(g, CABLE[k], 11, '#fff6e0');
    strand(g, CABLE[k], 7, linked(k) ? HUE[k] : '#8b9a92');
  }
}
/* The inner door of the airlock and of the shuttle dock: where its middle is, where it starts and how long it is. It slides open for
   somebody who walks up and shuts behind them. Never while the outer door is open: that is what two doors are for */
const INNER = [
    [300, 1306, 100],
    [1230, 1310, 120],
  ],
  ajar = [0, 0];
function innerDoors(g, dt) {
  INNER.forEach(([x, y, h], i) => {
    const want =
      S && mode !== 'float' && mode !== 'title' && Math.abs(S.x - x) < 85 && S.y > y - 25 && S.y < y + h + 45 ? 1 : 0;
    ajar[i] += (want - ajar[i]) * (still ? 1 : 1 - Math.exp(-dt * 11));
    const half = (h / 2) * (1 - 0.86 * ajar[i]);
    for (const top of [y, y + h - half]) R(g, x - 15, top, 30, half, 4, '#8b9a92', 4.5);
    if (half > 34) P(g, `M${x} ${y + 14}V${y + half - 9}M${x} ${y + h - half + 9}V${y + h - 14}`, null, 4);
    for (const k of [y - 6, y + h + 6]) C(g, x, k, 3.4, ajar[i] > 0.5 ? '#8ff0a0' : '#e5482f', 2);
  });
}
/* ---- the doors of the ship. Each has a still part, the frame, painted with the ship, and two slabs that slide apart for the player and shut
   behind them. The lamp is amber while it is shut and green while it is open, and the slabs say the same without the colour ---- */
const LAMP = ['#ffb84a', '#8ff0a0'],
  BIG = 92; // how tall the slabs of a big door are
/* a small door, at the edge of its room */
function sliderFrame(g, [x, y]) {
  const w = DOOR_W;
  R(g, x - 12, y - 2, w + 24, 20, 4, '#4c5952', 4.5);
  for (const k of [x - 12, x + w]) R(g, k, y + 10, 12, 70, 3, '#b5672c', 4);
}
function slider(g, [x, y], o) {
  const h = (DOOR_W / 2) * (1 - 0.8 * o);
  for (const s of [0, 1]) {
    const a = s ? x + DOOR_W - h : x;
    R(g, a, y + 18, h, 60, 3, '#a3b1a9', 4.5);
    hazard(g, s ? a + 3 : a + h - 12, y + 22, 9, 52);
    if (h > 40) {
      R(g, a + h / 2 - 13, y + 28, 26, 20, 4, '#123a44', 3.5);
      P(g, `M${a + h / 2 - 7} ${y + 42}L${a + h / 2 + 3} ${y + 32}`, null, 3, '#6fe3ff88');
    }
  }
  C(g, x + DOOR_W / 2, y + 8, 5.5, LAMP[+(o > 0.5)], 3);
}
/* a big one, facing us, at the end of the corridor */
function grandFrame(g, [x, y]) {
  const w = DOOR_W;
  R(g, x, y + 26, w, BIG + 4, 0, '#131a18', 0);
  deck(g, x + 2, y + 28, w - 4, BIG, '#4d4b41');
  R(g, x - 22, y - 4, w + 28, 32, 6, '#4c5952', 6);
  hazard(g, x + 18, y + 6, w - 36, 11);
  R(g, x - 22, y + 26, 26, BIG + 8, 4, '#59665f', 5.5);
  R(g, x + w - 7, y + 26, 14, BIG + 8, 4, '#59665f', 5.5);
  P(g, `M${x - 4} ${y + BIG + 34}H${x + w + 4}`, null, 7, '#f5a92f');
}
function grand(g, [x, y], o) {
  const x0 = x + 6,
    w = DOOR_W - 12,
    q = (w / 2) * (1 - 0.8 * o),
    top = y + 28;
  for (const s of [0, 1]) {
    const a = s ? x0 + w - q : x0;
    R(g, a, top, q, BIG, 3, '#93a39a', 5);
    if (q > 52) {
      R(g, a + 10, top + 10, q - 34, BIG - 20, 4, '#7c8c84', 3.5);
      R(g, a + 16, top + 16, q - 46, 26, 4, '#123a44', 3.5);
      P(g, `M${a + 22} ${top + 36}L${a + q - 34} ${top + 22}`, null, 3.5, '#6fe3ff88');
    }
    hazard(g, s ? a + 3 : a + q - 15, top + 4, 12, BIG - 8);
  }
  for (const k of [x + 4, x + DOOR_W - 4]) C(g, k, y + 12, 7, LAMP[+(o > 0.5)], 3.5);
  P(g, `M${x - 9} ${y + 42}V${y + BIG + 18}`, null, 5, LAMP[+(o > 0.5)]);
}
/* a big one in a side wall, seen from above: a thick wall with a gap, and two slabs that slide into it */
function sideFrame(g, [x, y, h]) {
  deck(g, x - 30, y, 60, h, '#4d4b41');
  for (const k of [x - 25, x + 25]) P(g, `M${k} ${y}V${y + h}`, null, 5, '#f5a92f');
  R(g, x - 9, y, 18, h, 0, '#1a1f1d', 0);
}
/* the two ends of the wall, over the slabs, so that they plainly slide into it */
function sideDoor(g, [x, y, h], o) {
  const q = (h / 2) * (1 - 0.84 * o);
  for (const s of [0, 1]) {
    const a = s ? y + h - q : y;
    R(g, x - 15, a, 30, q, 3, '#a3b1a9', 5);
    R(g, x - 12, a + 3, 6, q - 6, 2, '#d5dfd9', 0);
    if (q > 50)
      for (const e of [0.3, 0.62]) P(g, `M${x - 13} ${a + q * (s ? 1 - e : e)}H${x + 13}`, null, 3, '#5b6962');
    hazard(g, x - 13, s ? a + 2 : a + q - 13, 26, 11);
  }
  for (const k of [y - 58, y + h]) {
    const c = k < y ? k + 36 : k + 26;
    R(g, x - 30, k, 60, 58, 4, '#59665f', 6);
    R(g, x - 26, k + 4, 52, 7, 3, '#7c8c84', 0);
    R(g, x - 11, c - 11, 22, 22, 5, '#1a1f1d', 3);
    C(g, x, c, 6.5, LAMP[+(o > 0.5)], 0);
  }
}
/* every door that slides for the player on the big ship: how it is drawn, and the box to stand in that opens it, x0, y0, x1, y1 */
const SLIDING = [
    ...SLIDERS.map((d) => [slider, d, [d[0] - 10, d[1] - 50, d[0] + DOOR_W + 10, d[1] + 165]]),
    ...GRAND.map((d) => [grand, d, [d[0] - 20, d[1] - 60, d[0] + DOOR_W + 20, d[1] + 200]]),
    ...SIDE.map((d) => [sideDoor, d, [d[0] - 115, d[1] - 10, d[0] + 115, d[1] + d[2] + 30]]),
  ],
  apart = SLIDING.map(() => 0);
function slideDoors(g, dt) {
  SLIDING.forEach(([paint, d, [x0, y0, x1, y1]], i) => {
    const want = S && mode !== 'float' && mode !== 'title' && S.x > x0 && S.x < x1 && S.y > y0 && S.y < y1 ? 1 : 0;
    apart[i] += (want - apart[i]) * (still ? 1 : 1 - Math.exp(-dt * 11));
    paint(g, d, apart[i]);
  });
  innerDoors(g, dt);
}
/* see-through floor over the cables, where people walk */
function mesh(g, [x, y, w, h]) {
  g.save();
  g.clip(path2(x, y, w, h));
  g.fillStyle = '#7d8f8740';
  g.fillRect(x, y, w, h);
  let d = '';
  for (let k = -h; k < w + h; k += 13) d += `M${x + k} ${y}l${h} ${h}M${x + k} ${y}l${-h} ${h}`;
  P(g, d, null, 2.2, '#a9b8b0aa');
  g.restore();
  R(g, x, y, w, h, 4, null, 7);
  R(g, x, y, w, h, 4, null, 3.5, '#8b9a92');
  for (const a of [x + 1, x + w - 1]) for (const b of [y + 1, y + h - 1]) C(g, a, b, 3.2, '#c3cfc8', 1.5);
}
/* the back of an engine, seen from inside engineering */
function chamber(g, y) {
  const x = -304,
    q = g.createRadialGradient(x + 40, y, 2, x + 40, y, 120);
  R(g, x + 4, y - 92, 74, 184, 10, '#4c5952', 6);
  for (const k of [-62, 0, 62]) R(g, x + 66, y + k - 11, 26, 22, 4, '#f5a92f', 4);
  q.addColorStop(0, '#c36bffaa');
  q.addColorStop(1, '#8a3dff00');
  C(g, x + 40, y, 120, q, 0);
  C(g, x + 40, y, 31, '#2b3531', 5, INK, 62);
  C(g, x + 40, y, 22, '#b45bff', 3, '#f0d0ff', 50);
  C(g, x + 36, y, 10, '#fff4ff', 0, INK, 34);
  P(g, `M${x + 18} ${y - 20}H${x + 62}M${x + 18} ${y + 20}H${x + 62}`, null, 5, '#2b3531');
}
/* a strip of light in the floor */
const strip = (g, d) => {
  P(g, d, null, 14, '#8feaff22');
  P(g, d, null, 5, '#8feaff');
};
/* words on the floor, and arrows that say the same: x, y, the words, and which way, as [dx, dy] */
const SIGNS = [
  [830, 440, 'SERVER BAY', 0, -1],
  [830, 1120, 'CARGO BAY', 0, 1],
  [118, 620, 'ENGINEERING', -1, 0],
  [1492, 651, 'BRIDGE', 1, 0],
];
function floorSign(g, [x, y, words, dx, dy]) {
  for (const k of [0, 1])
    P(
      g,
      dy
        ? `M${x - 18} ${y + dy * (28 + k * 16)}L${x} ${y + dy * (40 + k * 16)}L${x + 18} ${y + dy * (28 + k * 16)}`
        : `M${x + dx * (k * 16 - 8)} ${y - 18}L${x + dx * (k * 16 + 4)} ${y}L${x + dx * (k * 16 - 8)} ${y + 18}`,
      null,
      6,
      '#f5a92f',
    );
  T(g, words, x - dx * (words.length * 5.5 + 34), y, 17, '#f4f1e6cc');
}
/* the hull outline: engineering, the hull, the nose and the two flanges, filled one by one. It gives back the shape of each.
   cruiserRoof() uses it too, so the picture in the menus is always the same shape */
function hullLine(g, fill, lw, edge = '#5b6962') {
  const BACK = 'M70 180L-330 240V1000L70 1060Z',
    NOSE = 'M1500 30L1612 128L2160 405L2214 446Q2290 620 2214 794L2160 835L1612 1112L1500 1210Z',
    flange = (q) => 'M' + q.poly.map(([x, y]) => `${x} ${y}`).join('L') + 'Z',
    pods = ROOMS.filter((q) => q.poly && !q.lean && !['Airlock', 'Shuttle dock'].includes(q.n)),
    all = [
      BACK,
      'M70 30h1440a40 40 0 0 1 40 40v1100a40 40 0 0 1 -40 40h-1440a40 40 0 0 1 -40 -40v-1100a40 40 0 0 1 40 -40z',
      NOSE,
      ...pods.map(flange),
    ];
  for (const d of all) P(g, d, fill, lw, edge);
  return all;
}
/* The ship with nothing in it: its outline, engines, rooms, doorways and glass, for the ship you walk round */
function paintShell(g) {
  hullLine(g, '#5b6962', 26); // rim first, then the fill
  hullLine(g, '#2a3430', 0);
  for (const y of DRIVES) paintDrive(g, y);
  for (const [x, y] of DOORS) R(g, x - 12, y - 6, DOOR_W + 24, 96, 0, '#1d2623', 5);
  for (const [x, a, b] of PASS) R(g, x - 12, a, DOOR_W + 24, b - a, 0, '#1d2623', 5);
  for (const q of ROOMS) if (!q.plain) (q.poly ? paintPod : paintRoom)(g, q);
  for (const [x, y] of DOORS) {
    const y1 = y - 4,
      y2 = y + 156;
    deck(g, x, y1, DOOR_W, y2 - y1);
    P(g, `M${x} ${y1}V${y2}M${x + DOOR_W} ${y1}V${y2}`, null, 6);
    R(g, x - 12, y + 70, 16, 82, 3, '#b5672c', 4);
    R(g, x + DOOR_W - 4, y + 70, 16, 82, 3, '#b5672c', 4);
  }
  // the corridor, up and down, with a light along each side: the only way into the flanges
  for (const [x, a, b] of PASS) {
    const w = DOOR_W;
    deck(g, x, a, w, b - a);
    strip(g, `M${x + 11} ${a + 4}V${b - 4}M${x + w - 11} ${a + 4}V${b - 4}`);
    P(g, `M${x} ${a}V${b}M${x + w} ${a}V${b}`, null, 6);
  }
  // the cables' own channel, beside it
  R(g, DUCT[0] - 5, 24, DUCT[1] + 10, 1184, 0, '#59665f', 5);
  R(g, DUCT[0] + 2, 24, DUCT[1] - 4, 1184, 0, '#131a18', 3);
  // the outer doors, each in a collar that sticks out of the flange: the shuttle is parked at one, and nothing at the other
  R(g, 1422, 1283, 62, 134, 8, '#59665f', 5);
  hazard(g, 1414, 1291, 14, 118);
  R(g, 1438, 1295, 30, 110, 5, '#8b9a92', 5);
  P(g, 'M1453 1311V1389', null, 4);
  R(g, 106, 1283, 62, 134, 8, '#59665f', 5);
  hazard(g, 162, 1291, 14, 118);
  R(g, 122, 1295, 30, 110, 5, '#8b9a92', 5);
  P(g, 'M137 1311V1389', null, 4);
  // and the inner ones, the same, in the wall between the cargo bay and each lock. innerDoors() draws what slides
  for (const [x, y, h] of INNER) {
    R(g, x - 31, y - 12, 62, h + 24, 8, '#59665f', 5);
    deck(g, x - 15, y, 30, h, '#4d4b41');
    hazard(g, x - 31, y - 4, 13, h + 8);
    hazard(g, x + 18, y - 4, 13, h + 8);
  }
  paintGlass(g);
  for (const y of DRIVES) chamber(g, y);
  hazard(g, -200, 400, 8, 540); // stay this side of it
}
/* A ship seen from far away, for the menus and for the flight at the end of Autopilot Offline: a painting of its roof (37-ship-roofs.js), kept
   small, and done again when it is wanted at another size. `box` is [x, y, width, height] on the map, and paint(g) does the painting */
const FAR = {};
function farAway(g, id, box, paint) {
  const [x, y, w, h] = box,
    m = g.getTransform(),
    k = Math.min(1, 2 ** (Math.ceil(Math.log2(Math.hypot(m.a, m.b)) * 2) / 2)), // in steps, as it may be coming closer
    art = (FAR[id] ??= document.createElement('canvas'));
  if (art.k !== k) {
    art.k = k;
    art.width = Math.ceil(w * k);
    art.height = Math.ceil(h * k);
    const f = art.getContext('2d');
    f.lineCap = f.lineJoin = 'round';
    f.scale(k, k);
    f.translate(-x, -y);
    paint(f);
  }
  g.drawImage(art, x, y, w, h);
}
/* the Star Cruiser from far away, where it is on the map */
function starCruiser(g) {
  farAway(g, 'ship', [-430, -270, 2710, 1790], (f) => {
    cruiserRoof(f);
    comms(f);
  });
  ions(g);
}
function paintShip() {
  bk = Math.min(sc * dpr, 1.7, Math.sqrt(MAX_PIXELS / (BG.w * BG.h)));
  bg = bg || document.createElement('canvas');
  bg.width = Math.ceil(BG.w * bk);
  bg.height = Math.ceil(BG.h * bk);
  const g = bg.getContext('2d');
  g.lineCap = g.lineJoin = 'round';
  g.scale(bk, bk);
  g.translate(-BG.x, -BG.y);
  let s = 7;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 420; i++) {
    const [x, y, a, b] = [BG.x + r() * BG.w, BG.y + r() * BG.h, r(), r()];
    if (Math.hypot(x - PLANET.x, y - PLANET.y) > PLANET.r + 12) star(g, x, y, a, b); // not in front of the planet
  }
  paintShell(g);
  // the killbots' pen
  const pen = STUFF.bots.x - 215;
  hazard(g, pen, 1410, 430, 10);
  hazard(g, pen, 1474, 430, 10);
  R(g, pen, 1420, 430, 54, 0, '#00000030', 0);
  // a rug for the captain's chair
  R(g, 1800, 612, 226, 150, 20, '#3b4d51', 4);
  R(g, 1812, 624, 202, 126, 14, null, 3, '#f5a92f66');
  for (const [x, y, w] of [
    [130, 516, 220],
    [1350, 516, 160],
  ]) {
    R(g, x, y, w, 30, 5, '#0b1316', 5); // a window
    for (let i = 0; i < w / 9; i++) C(g, x + 8 + r() * (w - 16), y + 5 + r() * 20, r() * 1.4 + 0.5, '#fff', 0);
    P(g, `M${x + 12} ${y + 7}h${w * 0.3}`, null, 3, '#ffffff40');
  }
  for (const q of ROOMS) {
    if (!LABEL[q.n]) continue;
    const [x, y] = LABEL[q.n];
    T(g, q.n.toUpperCase(), x, y, 25, '#ffffff66');
  }
  const line = (c, w, col) => {
    g.beginPath();
    c.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    g.lineWidth = w;
    g.strokeStyle = col;
    g.stroke();
  };
  const runs = Object.values(CABLE);
  gutters(g, runs, line);
  for (const k in CABLE) {
    line(CABLE[k], 9, INK);
    line(CABLE[k], 6, HUE[k]);
  }
  grating(g, runs);
  for (const m of MESH) mesh(g, m);
  collars(g, runs);
  strip(g, 'M1640 574H1798M1640 728H1798');
  SLIDERS.forEach((d) => sliderFrame(g, d));
  GRAND.forEach((d) => grandFrame(g, d));
  SIDE.forEach((d) => sideFrame(g, d));
  SIGNS.forEach((d) => floorSign(g, d));
  for (const c of [UP]) {
    line(c, 13, INK);
    line(c, 7, '#f5a92f');
  }
  for (const c of [MR, WAN]) {
    line(c, 13, INK);
    line(c, 7, '#5cc8f2');
  }
  comms(g);
  // the relay it talks to
  R(g, 1938, -202, 24, 28, 4, '#c9d3c4');
  R(g, 1896, -196, 36, 16, 2, '#2f5f8c', 3);
  R(g, 1968, -196, 36, 16, 2, '#2f5f8c', 3);
}
/* words out in space that First Hello has not taught yet, so they are not painted in */
function signs(g) {
  if (taught('earth')) T(g, 'Relay to Earth', 1950, -146, 17, '#cfe9f5cc');
}
/* the power computer, which GEAR.power draws */
function powerComputer(g) {
  const on = !out();
  P(g, 'M-34 -38H-101', null, 9);
  P(g, 'M-34 -38H-101', null, 4, '#f5a92f');
  R(g, -32, -78, 64, 62, 6, '#37433e');
  R(g, -24, -70, 48, 32, 3, on ? '#123a44' : '#1d1417', 3);
  P(g, 'M3 -67L-8 -52H0L-3 -41L9 -57H1Z', on ? '#ffd257' : '#5b3a3a', 2);
  for (const x of [-18, -6, 6]) R(g, x - 4, -31, 8, 6, 1.5, '#8b9a92', 0);
  led(g, 20, -28, 9, 7, on ? '#5dff92' : '#ff5a3c');
}
/* what always stands on the mess counter. Noisy Neighbours makes one of them a thing to use, and then GEAR draws that one. `left` is how many
   seconds it still has to run. Drawn with its foot on the counter, 62 up from the floor */
const ON_COUNTER = { micro: 17, monitor: -42 }; // how far each is from the middle
function gadget(g, k, left = 0) {
  if (k === 'monitor') {
    R(g, -20, -108, 40, 46, 8, '#e9ecdf');
    P(g, 'M12 -108V-126', null, 4);
    C(g, 12, -128, 3.5, '#ff7a5c', 2);
    for (let i = 0; i < 3; i++) P(g, `M-10 ${-96 + i * 8}h20`, null, 2.5, '#8b9a92');
    C(g, 0, -70, 3.5, left ? '#8dffab' : '#3a4a42', 1.5);
    return;
  }
  R(g, -42, -114, 84, 52, 6, '#c9d3c4');
  R(g, -34, -106, 50, 36, 3, left ? '#ffd257' : '#26312d', 3);
  if (left) C(g, -9, -80, 14, '#f5a92f', 2, INK, 4); // the plate going round
  R(g, 22, -106, 14, 36, 2, '#8b9a92', 2.5);
  T(g, left ? '0:' + String(Math.ceil(left)).padStart(2, '0') : '--', 29, -98, 9, '#1a1405');
}
function bed(g, y) {
  g.translate(160, y);
  R(g, -90, -84, 180, 86, 7, '#333d3a');
  R(g, -80, -74, 160, 66, 5, '#cfd6c6', 3);
  R(g, -34, -76, 116, 70, 5, '#6b7a46', 3);
  P(g, 'M-34 -52H82', null, 4, '#55633a');
  R(g, -74, -60, 32, 40, 5, '#eef2e6', 3);
}
const DECOR = [
  {
    y: 366,
    d(g) {
      g.translate(230, 366);
      R(g, -92, -46, 184, 48, 10, '#4a3a2f');
      R(g, -78, -30, 74, 30, 6, '#6d5743', 3);
      R(g, 4, -30, 74, 30, 6, '#6d5743', 3);
      R(g, -98, -34, 24, 38, 7, '#4a3a2f');
      R(g, 74, -34, 24, 38, 7, '#4a3a2f');
    },
  },
  {
    // a round rug in the middle of the bunk room, flat on the floor: it is drawn first, so that everybody stands on it
    y: 900,
    d(g) {
      g.translate(560, 1090);
      C(g, 0, 0, 104, '#5a6a3f', 0, INK, 58);
      C(g, 0, 0, 82, null, 6, '#7d8f58', 45);
      C(g, 0, 0, 46, null, 4, '#8fa365', 25);
    },
  },
  {
    // the squad's charging pods, side by side on the back wall
    y: 975,
    d(g) {
      for (const x of PODS) {
        g.save();
        g.translate(x, 975);
        R(g, -30, -8, 60, 12, 4, '#59665f', 4);
        R(g, -24, -116, 48, 112, 12, '#3d4a45', 5);
        R(g, -16, -104, 32, 62, 8, '#0d1f22', 3);
        P(g, 'M3 -94L-8 -74H0L-3 -54L9 -78H1Z', '#ffd257', 2);
        R(g, -16, -32, 32, 10, 3, '#2b3531', 2.5);
        C(g, -7, -27, 2.8, '#8dffab', 1.2);
        C(g, 3, -27, 2.8, '#8dffab', 1.2);
        g.restore();
      }
    },
  },
  { y: 1030, d: (g) => bed(g, 1030) },
  { y: 1150, d: (g) => bed(g, 1150) },
  {
    // lockers
    y: 975,
    d(g) {
      g.translate(322, 975);
      for (const x of [-50, 0, 50]) {
        R(g, x - 24, -118, 46, 118, 4, '#59665f', 5);
        P(g, `M${x - 14} -104H${x + 12}M${x - 14} -94H${x + 12}`, null, 4, '#39443f');
        R(g, x + 8, -64, 6, 16, 2, '#f5a92f', 2);
      }
    },
  },
  {
    // the mess counter
    y: 975,
    d(g) {
      g.translate(COUNTER, 975);
      R(g, -58, -56, 116, 56, 6, '#4c5952');
      R(g, -62, -64, 124, 14, 4, '#8b9a92');
      R(g, -46, -40, 40, 28, 3, '#1d2623', 3);
      R(g, 6, -40, 40, 28, 3, '#333d3a', 3);
      for (const k in ON_COUNTER) {
        if (STUFF.micro && S?.c.noisy === k) continue;
        g.save();
        g.translate(ON_COUNTER[k], 0);
        gadget(g, k);
        g.restore();
      }
    },
  },
  {
    y: 1140,
    d(g) {
      g.translate(1400, 1140);
      R(g, -64, -30, 10, 30, 2, '#333d3a');
      R(g, 54, -30, 10, 30, 2, '#333d3a');
      R(g, -78, -62, 156, 34, 6, '#8b9a92');
      R(g, -78, -34, 156, 8, 3, '#5b6962', 3);
      C(g, -30, -48, 15, '#4c5952', 3, INK, 8);
      C(g, -30, -50, 10, '#c9812f', 2.5, INK, 5);
      R(g, 18, -70, 18, 22, 3, '#e5482f', 4);
    },
  },
];
function table(g, t) {
  C(g, 0, 6, 96, '#0006', 0, INK, 24);
  R(g, -30, -34, 60, 38, 4, '#333d3a');
  P(g, 'M-90 -44L-58 -74H58L90 -44L58 -14H-58Z', '#4c5952', 5);
  P(g, 'M-76 -46L-51 -69H51L76 -46L51 -23H-51Z', '#0d1f22', 3);
  const a = still ? 0.6 : 0.45 + Math.sin(t * 2) * 0.15;
  g.globalAlpha = a;
  P(g, 'M-40 -46H-10L6 -58H40M-10 -46L10 -34H36', null, 3, '#6fe3ff');
  for (const [x, y] of [
    [-40, -46],
    [40, -58],
    [36, -34],
    [6, -58],
  ])
    C(g, x, y, 4, '#6fe3ff', 0);
  C(g, -10, -46, 5, '#ff5a3c', 0);
  g.globalAlpha = 1;
}
