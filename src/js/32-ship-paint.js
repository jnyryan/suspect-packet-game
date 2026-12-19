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
  BG = { x: SHIP.x0 - M, y: SHIP.y0 - M, w: SHIP.x1 - SHIP.x0 + 2 * M, h: SHIP.y1 - SHIP.y0 + 2 * M },
  MAX_PIXELS = 16e6;
const MID = { x: (SHIP.x0 + SHIP.x1) / 2, y: (SHIP.y0 + SHIP.y1) / 2 },
  cam = { ...MID };
const fit = () => {
  if (here.view) [sc, cam.x, cam.y] = whole();
  else sc = Math.max(0.6, Math.min(1.5, Math.min(vw / 1260, vh / 770)));
};
/* a place with a `view` is small enough to show all at once: beside the chat, or between it and the action button if that leaves
   more room. Gives the scale and where to point the camera */
let low = 0; // how far down the screen such a place may go, before it meets the chat or the action button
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
    s = Math.max(least, Math.min(1.7, size(gap)));
  low = gap[3];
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
const DRIVES = [330, 620, 910];
function paintDrive(g, y) {
  g.save();
  g.translate(0, y);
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
    g.translate(0, y);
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
/* The cables lie in open channels in the floor: a steel edge, a dark bed, and a bar across now and then to walk on. Those that
   run side by side share one. litCables() picks out one at a time */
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
    if (q.plain || q.lean || q.n === 'Front passage') continue;
    for (const c of all)
      for (let i = 1; i < c.length; i++) {
        const [[x0, y0], [x1, y1]] = [c[i - 1], c[i]],
          inside = (v, a, b) => v > Math.min(a, b) && v < Math.max(a, b);
        if (x0 === x1 && x0 > q.x && x0 < q.x + q.w)
          for (const y of [q.y, q.y + q.h])
            if (inside(y, y0, y1) && !DOORS.some(([dx, dy]) => x0 > dx && x0 < dx + 120 && y > dy - 10 && y < dy + 170))
              holes.push([x0, y, 1]);
        if (y0 === y1 && y0 > q.y && y0 < q.y + q.h)
          for (const x of [q.x, q.x + q.w]) if (inside(x, x0, x1) && x < 1500) holes.push([x, y0, 0]);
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
/* The ship with nothing in it: its outline, engines, rooms, doors and glass. Painted once for the ship you walk round, and once, small,
   for the pictures of it, so that the two are always the same ship */
function paintShell(g) {
  // the hull outline: the tail, the hull, the corridor and nose, the two flanges and the passageways to them. Rim first, then the fill
  const TAIL = 'M60 210L-6 262V978L60 1030Z',
    NOSE = 'M1640 250L2160 420L2214 446Q2290 620 2214 794L2160 820L1640 990Z',
    flange = (q) => 'M' + q.poly.map(([x, y]) => `${x} ${y}`).join('L') + 'Z',
    pods = ROOMS.filter((q) => q.poly && !q.lean && !['Airlock', 'Shuttle dock'].includes(q.n)),
    outline = (fill, lw) => {
      P(g, TAIL, fill, lw, '#5b6962');
      R(g, 30, 30, 1520, 1180, 40, fill, lw, '#5b6962');
      R(g, 1530, 466, 130, 308, 0, fill, lw, '#5b6962');
      P(g, NOSE, fill, lw, '#5b6962');
      for (const q of pods) P(g, flange(q), fill, lw, '#5b6962');
      for (const [x, a, b] of PASS) R(g, x, a, 80, b - a, 0, fill, lw, '#5b6962');
    };
  outline('#5b6962', 26);
  outline('#2a3430', 0);
  for (const y of DRIVES) paintDrive(g, y);
  for (const [x, y] of DOORS) R(g, x - 12, y - 6, 144, 96, 0, '#1d2623', 5);
  for (const [x, a, b] of PASS) R(g, x - 12, a, 104, b - a, 0, '#1d2623', 5);
  for (const q of ROOMS) if (!q.plain) (q.poly ? paintPod : paintRoom)(g, q);
  for (const [x, y] of DOORS) {
    const y1 = y - 4,
      y2 = y + 156;
    deck(g, x, y1, 120, y2 - y1);
    P(g, `M${x} ${y1}V${y2}M${x + 120} ${y1}V${y2}`, null, 6);
    R(g, x - 12, y + 70, 16, 82, 3, '#b5672c', 4);
    R(g, x + 116, y + 70, 16, 82, 3, '#b5672c', 4);
  }
  // the two passageways, one up and one down the middle line, and the only way into the flanges
  for (const [x, a, b] of PASS) {
    deck(g, x, a, 80, b - a);
    P(g, `M${x} ${a}V${b}M${x + 80} ${a}V${b}`, null, 6);
  }
  for (const [x, y, h] of HDOORS) {
    if (y > 1200) continue; // these two have doors of their own, below
    R(g, x - 8, y - 8, 96, h + 16, 0, '#1d2623', 5);
    deck(g, x - 6, y, 92, h);
    P(g, `M${x - 6} ${y}H${x + 86}M${x - 6} ${y + h}H${x + 86}`, null, 6);
  }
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
}
/* A ship seen from far away, for the menus and for the flight at the end of mission 6: the same painting as the ship you walk round, kept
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
  farAway(g, 'ship', [-100, -270, 2380, 1790], (f) => {
    paintShell(f);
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
  hazard(g, 340, 1410, 430, 10);
  hazard(g, 340, 1474, 430, 10);
  R(g, 340, 1420, 430, 54, 0, '#00000030', 0);
  // a rug for the captain's chair
  R(g, 1800, 612, 226, 150, 20, '#3b4d51', 4);
  R(g, 1812, 624, 202, 126, 14, null, 3, '#f5a92f66');
  const win = (x, y, w) => {
    R(g, x, y, w, 30, 5, '#0b1316', 5);
    for (let i = 0; i < w / 9; i++) C(g, x + 8 + r() * (w - 16), y + 5 + r() * 20, r() * 1.4 + 0.5, '#fff', 0);
    P(g, `M${x + 12} ${y + 7}h${w * 0.3}`, null, 3, '#ffffff40');
  };
  win(400, 96, 120);
  win(560, 516, 190);
  win(990, 516, 110);
  win(1300, 516, 200);
  win(520, 876, 60);
  win(1050, 876, 60);
  for (const q of ROOMS) {
    if (!LABEL[q.n]) continue;
    const [x, y] = LABEL[q.n];
    T(g, q.n.toUpperCase(), x, y, 25, '#ffffff66');
  }
  C(g, STUFF.table.x, 668, 150, null, 5, '#f5a92f55', 66);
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
  collars(g, runs);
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
/* words out in space that mission 1 has not taught yet, so they are not painted in */
function signs(g) {
  if (taught('earth')) T(g, 'Relay to Earth', 1950, -146, 17, '#cfe9f5cc');
}
const crate = (g, x, y, w, h, c) => {
  R(g, x, y - h, w, h, 4, c);
  P(g, `M${x + 8} ${y - h + 8}L${x + w - 8} ${y - 8}M${x + w - 8} ${y - h + 8}L${x + 8} ${y - 8}`, null, 3, '#0005');
};
const DECOR = [
  {
    // the power computer, beside the breaker. It turns the power on and off, so a program can. The breaker is worked by hand
    y: 561,
    d(g) {
      const on = !out();
      g.translate(232, 561);
      P(g, 'M-34 -38H-52', null, 9);
      P(g, 'M-34 -38H-52', null, 4, '#f5a92f');
      R(g, -32, -78, 64, 62, 6, '#37433e');
      R(g, -24, -70, 48, 32, 3, on ? '#123a44' : '#1d1417', 3);
      P(g, 'M3 -67L-8 -52H0L-3 -41L9 -57H1Z', on ? '#ffd257' : '#5b3a3a', 2);
      for (const x of [-18, -6, 6]) R(g, x - 4, -31, 8, 6, 1.5, '#8b9a92', 0);
      led(g, 20, -28, 9, 7, on ? '#5dff92' : '#ff5a3c');
    },
  },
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
    y: 1150,
    d(g) {
      g.translate(160, 1150);
      R(g, -90, -84, 180, 86, 7, '#333d3a');
      R(g, -80, -74, 160, 66, 5, '#cfd6c6', 3);
      R(g, -34, -76, 116, 70, 5, '#6b7a46', 3);
      P(g, 'M-34 -52H82', null, 4, '#55633a');
      R(g, -74, -60, 32, 40, 5, '#eef2e6', 3);
    },
  },
  {
    y: 975,
    d(g) {
      g.translate(1415, 975);
      R(g, -58, -56, 116, 56, 6, '#4c5952');
      R(g, -62, -64, 124, 14, 4, '#8b9a92');
      R(g, -46, -40, 40, 28, 3, '#1d2623', 3);
      R(g, 6, -40, 40, 28, 3, '#333d3a', 3);
      R(g, -40, -92, 34, 30, 5, '#333d3a');
      C(g, -23, -77, 8, '#e5482f', 3);
      P(g, 'M14 -64V-78H34V-64', null, 5);
    },
  },
  {
    y: 1140,
    d(g) {
      g.translate(1330, 1140);
      R(g, -64, -30, 10, 30, 2, '#333d3a');
      R(g, 54, -30, 10, 30, 2, '#333d3a');
      R(g, -78, -62, 156, 34, 6, '#8b9a92');
      R(g, -78, -34, 156, 8, 3, '#5b6962', 3);
      C(g, -30, -48, 15, '#4c5952', 3, INK, 8);
      C(g, -30, -50, 10, '#c9812f', 2.5, INK, 5);
      R(g, 18, -70, 18, 22, 3, '#e5482f', 4);
    },
  },
  {
    y: 384,
    d(g) {
      crate(g, 1440, 384, 50, 44, '#6b7a46');
      crate(g, 1468, 384, 52, 36, '#8a6f3a');
      crate(g, 1450, 340, 38, 34, '#5d6a3c');
    },
  },
  {
    y: -70,
    d(g) {
      crate(g, 330, -70, 62, 80, '#6b7a46');
      crate(g, 420, -70, 62, 66, '#8a6f3a');
      crate(g, 510, -70, 62, 74, '#5d6a3c');
    },
  },
  {
    y: 590,
    d(g) {
      crate(g, 1400, 590, 52, 44, '#6b7a46');
      crate(g, 1415, 546, 36, 32, '#8a6f3a');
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
