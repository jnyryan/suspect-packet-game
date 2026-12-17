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
  else sc = Math.max(0.6, Math.min(1.5, Math.min(vw / 1050, vh / 640)));
};
/* a place with a `view` is small enough to show all at once: beside the chat, or between it and the action button if that leaves
   more room. Gives the scale and where to point the camera */
let low = 0; // how far down the screen such a place may go, before it meets the chat or the action button
function whole([x0, y0, x1, y1] = here.view, least = 0.5, top = 52) {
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
function sky(g, x0, y0, x1, y1) {
  const cell = 215; // four stars in each, about as many as the painting has
  for (let i = Math.floor(x0 / cell); i * cell < x1; i++)
    for (let j = Math.floor(y0 / cell); j * cell < y1; j++)
      for (let n = 0; n < 4; n++) {
        const r = (k) => {
            const v = Math.sin(i * 127.1 + j * 311.7 + n * 74.7 + k * 39.3) * 43758.5;
            return v - Math.floor(v);
          },
          x = (i + r(0)) * cell,
          y = (j + r(1)) * cell;
        if (x < BG.x || x > BG.x + BG.w || y < BG.y || y > BG.y + BG.h) star(g, x, y, r(2), r(3));
      }
  C(g, PLANET.x, PLANET.y, PLANET.r, '#4a2c22', 0);
  C(g, PLANET.x - 28, PLANET.y - 32, PLANET.r - 34, '#7a4630', 0);
}
/* walls and floor, from a { x, y, w, h, f: floor colour, wall } */
function paintRoom(g, q) {
  R(g, q.x, q.y, q.w, q.h, 8, q.f, 6);
  g.save();
  g.clip(path2(q.x + 3, q.y + 3, q.w - 6, q.h - 6));
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 22; i++) {
      const x = q.x + i * 70 + (j % 2 ? -35 : 0),
        y = q.y + 70 + j * 70;
      if ((i * 7 + j * 3) % 5 === 0) {
        g.fillStyle = '#00000016';
        g.fillRect(x, y, 70, 70);
      }
      R(g, x, y, 70, 70, 0, null, 2, '#00000030');
      for (const [a, b] of [
        [7, 7],
        [63, 7],
        [7, 63],
        [63, 63],
      ])
        C(g, x + a, y + b, 1.8, '#ffffff30', 0);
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
/* the two flanges and the airlock are not boxes, so each is painted inside its own outline */
function paintPod(g, q) {
  const d = 'M' + q.poly.map(([x, y]) => `${x} ${y}`).join('L') + 'Z';
  g.save();
  g.clip(path(d));
  paintRoom(g, q);
  g.restore();
  P(g, d, null, 10, q.wall);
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
  // the hull outline: the engine, the hull, the neck and nose, the two flanges and the passageways to them. Rim first, then the fill
  const ENGINE = 'M60 260L-110 60V1180L60 980Z',
    CANOPY = 'M2171 290C2270 340 2310 480 2310 620C2310 760 2270 900 2171 950Z',
    flange = (q) => 'M' + q.poly.map(([x, y]) => `${x} ${y}`).join('L') + 'Z',
    pods = ROOMS.filter((q) => q.poly && q.n !== 'Airlock'),
    outline = (fill, lw) => {
      P(g, ENGINE, fill, lw, '#5b6962');
      R(g, 30, 30, 1520, 1180, 40, fill, lw, '#5b6962');
      R(g, 1530, 304, 220, 632, 44, fill, lw, '#5b6962');
      R(g, 1730, 262, 451, 716, 18, fill, lw, '#5b6962');
      P(g, CANOPY, fill, lw, '#5b6962');
      for (const q of pods) P(g, flange(q), fill, lw, '#5b6962');
      for (const [x, a, b] of PASS) R(g, x, a, 80, b - a, 0, fill, lw, '#5b6962');
    };
  outline('#5b6962', 26);
  outline('#2a3430', 0);
  P(g, CANOPY, '#123a44', 0);
  P(g, 'M2215 400C2262 470 2276 560 2276 620', null, 8, '#6fe3ff88');
  for (let y = 330; y < 1000; y += 100) P(g, `M-90 ${y}H30`, null, 10, '#f5a92f55'); // the engine, for show
  R(g, -122, 290, 26, 700, 10, '#f08a2c', 4);
  g.save();
  g.translate(-40, 640);
  g.rotate(-Math.PI / 2);
  T(g, 'ENGINE', 0, 0, 40, '#ffffff66');
  g.restore();
  for (const [x, y] of DOORS) R(g, x - 12, y - 6, 144, 96, 0, '#1d2623', 5);
  for (const [x, a, b] of PASS) R(g, x - 12, a, 104, b - a, 0, '#1d2623', 5);
  for (const q of ROOMS) if (!q.plain) (q.poly ? paintPod : paintRoom)(g, q);
  for (const [x, y] of DOORS) {
    const y1 = y - 4,
      y2 = y + 156;
    g.fillStyle = '#59665f';
    g.fillRect(x, y1, 120, y2 - y1);
    g.fillStyle = '#0003';
    for (let k = 0; k < 11; k++) g.fillRect(x + 8, y1 + 6 + k * 14, 104, 5);
    hazard(g, x, y1, 120, 12);
    hazard(g, x, y2 - 12, 120, 12);
    P(g, `M${x} ${y1}V${y2}M${x + 120} ${y1}V${y2}`, null, 6);
    R(g, x - 12, y + 70, 16, 82, 3, '#b5672c', 4);
    R(g, x + 116, y + 70, 16, 82, 3, '#b5672c', 4);
  }
  // the two passageways, one up and one down the middle line, and the only way into the flanges
  for (const [x, a, b] of PASS) {
    g.fillStyle = '#59665f';
    g.fillRect(x, a, 80, b - a);
    g.fillStyle = '#0003';
    for (let k = 0; k < (b - a - 24) / 14; k++) g.fillRect(x + 10, a + 12 + k * 14, 60, 5);
    hazard(g, x, a, 10, b - a);
    hazard(g, x + 70, a, 10, b - a);
    hazard(g, x, a, 80, 12);
    hazard(g, x, b - 12, 80, 12);
    P(g, `M${x} ${a}V${b}M${x + 80} ${a}V${b}`, null, 6);
  }
  for (const [x, y, h] of HDOORS) {
    R(g, x - 8, y - 8, 96, h + 16, 0, '#1d2623', 5);
    g.fillStyle = '#59665f';
    g.fillRect(x - 6, y, 92, h);
    g.fillStyle = '#0003';
    for (let k = 0; k < 6; k++) g.fillRect(x + 2 + k * 14, y + 8, 5, h - 16);
    hazard(g, x - 6, y, 12, h);
    hazard(g, x + 74, y, 12, h);
    P(g, `M${x - 6} ${y}H${x + 86}M${x - 6} ${y + h}H${x + 86}`, null, 6);
  }
  // the airlock's outer door, in a collar that sticks out of the flange
  R(g, 1422, 1283, 62, 134, 8, '#59665f', 5);
  hazard(g, 1414, 1291, 14, 118);
  R(g, 1438, 1295, 30, 110, 5, '#8b9a92', 5);
  P(g, 'M1453 1311V1389', null, 4);
  // the killbots' pen
  hazard(g, 270, 1410, 460, 10);
  hazard(g, 270, 1474, 460, 10);
  R(g, 270, 1420, 460, 54, 0, '#00000030', 0);
  // the bridge: a window on space, and a rug for the captain's chair
  g.save();
  g.beginPath();
  g.moveTo(1850, 276);
  g.lineTo(2120, 276);
  g.lineTo(2104, 322);
  g.lineTo(1866, 322);
  g.closePath();
  g.fillStyle = '#070c10';
  g.fill();
  g.lineWidth = 6;
  g.strokeStyle = INK;
  g.stroke();
  g.clip();
  for (let i = 0; i < 60; i++) C(g, 1850 + r() * 270, 274 + r() * 50, r() * 1.8 + 0.5, '#fff', 0);
  C(g, 2070, 330, 38, '#7a4630', 0);
  g.restore();
  P(g, 'M1960 276L1956 322M2030 276L2034 322', null, 6);
  R(g, 1880, 680, 270, 190, 20, '#3b4d51', 4);
  R(g, 1892, 692, 246, 166, 14, null, 3, '#f5a92f66');
  const win = (x, y, w) => {
    R(g, x, y, w, 30, 5, '#0b1316', 5);
    for (let i = 0; i < w / 9; i++) C(g, x + 8 + r() * (w - 16), y + 5 + r() * 20, r() * 1.4 + 0.5, '#fff', 0);
    P(g, `M${x + 12} ${y + 7}h${w * 0.3}`, null, 3, '#ffffff40');
  };
  win(400, 96, 120);
  win(1150, 96, 140);
  win(560, 516, 190);
  win(900, 516, 130);
  win(1300, 516, 200);
  win(520, 876, 60);
  win(1050, 876, 60);
  for (const q of ROOMS) {
    if (!LABEL[q.n]) continue;
    const [x, y] = LABEL[q.n];
    T(g, q.n.toUpperCase(), x, y, 25, '#ffffff66');
  }
  C(g, 800, 668, 150, null, 5, '#f5a92f55', 66);
  const line = (c, w, col) => {
    g.beginPath();
    c.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    g.lineWidth = w;
    g.strokeStyle = col;
    g.stroke();
  };
  for (const k in CABLE) {
    line(CABLE[k], 9, INK);
    line(CABLE[k], 4.5, HUE[k]);
  }
  for (const c of [UP]) {
    line(c, 13, INK);
    line(c, 7, '#f5a92f');
  }
  for (const c of [MR, WAN]) {
    line(c, 13, INK);
    line(c, 7, '#5cc8f2');
  }
  // the dish, on an arm off the front end of the top flange, and the relay it talks to
  R(g, 1530, -100, 60, 20, 4, '#4c5952');
  P(g, 'M1560 -100V-120', null, 9);
  P(g, 'M1528 -156Q1552 -108 1598 -114Q1572 -152 1528 -156Z', '#8b9a92');
  P(g, 'M1562 -134L1584 -154', null, 4);
  C(g, 1585, -155, 5, '#5cc8f2', 2.5);
  R(g, 1938, -202, 24, 28, 4, '#c9d3c4');
  R(g, 1896, -196, 36, 16, 2, '#2f5f8c', 3);
  R(g, 1968, -196, 36, 16, 2, '#2f5f8c', 3);
}
/* words on the floor that some levels have not taught yet, so they are not painted in */
function signs(g) {
  if (taught('sides')) {
    T(g, 'LAN: everything inside the ship', 800, 444, 22, '#f5a92fcc');
    T(g, 'WAN: everything outside', 1800, -80, 22, '#5cc8f2dd');
  }
  if (taught('relay')) T(g, 'Relay to Earth', 1950, -146, 17, '#cfe9f5cc');
}
const crate = (g, x, y, w, h, c) => {
  R(g, x, y - h, w, h, 4, c);
  P(g, `M${x + 8} ${y - h + 8}L${x + w - 8} ${y - 8}M${x + w - 8} ${y - h + 8}L${x + 8} ${y - 8}`, null, 3, '#0005');
};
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
