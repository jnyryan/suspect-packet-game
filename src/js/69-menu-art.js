/* ---------- pictures for the menus: the hangar on the start page, and the three ships from far away on the ship page ----------
   From the agreed designs 3 (Meet the crew) and 4 (Flight path). Everything is drawn to fit the canvas it is given */

/* Earth, big, with a glow round it */
function bigEarth(g, x, y, r) {
  const q = g.createRadialGradient(x, y, r * 0.9, x, y, r * 1.25);
  q.addColorStop(0, '#5cc8f255');
  q.addColorStop(1, '#5cc8f200');
  C(g, x, y, r * 1.25, q, 0);
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.clip();
  const b = g.createLinearGradient(x - r, y - r, x + r, y + r);
  b.addColorStop(0, '#4fa8e0');
  b.addColorStop(1, '#173f7a');
  g.fillStyle = b;
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.translate(x, y);
  g.scale(r / 25, r / 25);
  P(
    g,
    'M-18 -13q12 -10 20 -3q-1 9 -8 9q-2 9 -9 5q-7 -4 -3 -11zM5 2q10 -5 15 2q-2 11 -10 14q-7 -7 -5 -16zM-20 10q6 -3 9 3q-1 6 -5 7q-6 -4 -4 -10zM2 -22q8 -3 12 2q-4 5 -9 3z',
    '#6fae5a',
    0,
  );
  P(g, 'M-24 -2Q-8 4 6 -4T26 -4M-16 18Q0 12 18 19', null, 1.6, '#ffffff66');
  C(g, 11, 10, 31, null, 12.5, '#04101d66');
  g.restore();
}
const fewStars = (g, w, h, n) => {
  for (let i = 0; i < n; i++) star(g, (i * 397.3) % w, (i * 211.7) % h, ((i * 7) % 10) / 10, ((i * 13) % 100) / 100);
};
/* each ship, drawn to fit a box: [where its middle is, and how big it is] on the map. 37-ship-roofs.js draws them, with their roofs on, in
   the outlines of the ships you walk round */
const HULLS = [
  { mid: [3010, 1075], size: [960, 610], k: 0.74, f: shuttleRoof },
  { mid: [CX + 1030, 560], size: [1340, 760], k: 0.84, f: cargoRoof },
  { mid: [800, 620], size: [2960, 1800], k: 1, f: (g) => (starCruiser(g), cruiserHole(g)) },
]; // k makes each smaller than its box, so that each ship looks bigger than the last
function hullIn(g, i, x, y, w, h, fill) {
  const k = HULLS[i],
    s = Math.min(w / k.size[0], h / k.size[1]) * (fill ? 0.95 : k.k);
  g.save();
  g.translate(x + w / 2, y + h / 2);
  g.scale(s, s);
  g.translate(-k.mid[0], -k.mid[1]);
  k.f(g);
  g.restore();
}
/* The ship page's sky: Earth low on the left, a dashed path from it through the three ships, and the dotted route through the
   missions. `boxes` are where the three ships go and `route` the middle of each mission, in the canvas's own pixels: the buttons over
   them decide that */
function fleetSky(g, w, h, boxes, route) {
  g.fillStyle = '#0a0f10';
  g.fillRect(0, 0, w, h);
  fewStars(g, w, h, Math.round((w * h) / 6000));
  const r = Math.min(h * 0.42, w * 0.2),
    ex = -r * 0.25,
    ey = h + r * 0.35,
    mids = boxes.map(([x, y, bw, bh]) => [x + bw / 2, y + bh / 2]);
  g.setLineDash([14, 14]);
  g.lineDashOffset = still ? 0 : -t * 20;
  g.beginPath();
  g.moveTo(ex + r * 0.6, ey - r * 0.8);
  for (const [x, y] of mids) g.lineTo(x, y);
  g.lineWidth = 4;
  g.strokeStyle = '#5cc8f277';
  g.stroke();
  g.setLineDash([]);
  bigEarth(g, ex, ey, r);
  boxes.forEach((b, i) => hullIn(g, i, ...b));
  g.setLineDash([3, 12]);
  g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  route.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.lineWidth = 5;
  g.strokeStyle = '#a9b6a8';
  g.stroke();
  g.setLineDash([]);
}
/* The start page: a hangar with a big window on to the stars and Earth, the squad in a row, and the player in the middle with Pip.
   `feet` is how far down the floor is, `top` how far down the title ends, and `title` how wide its words are and where they start: the
   window is always big enough to go round them */
function hangar(g, w, h, p, feet, top, title) {
  g.fillStyle = '#2b3531';
  g.fillRect(0, 0, w, h);
  const s = Math.max(0.3, Math.min(w / 1150, (feet - top) / 300, 1.3)),
    big = Math.min(1.7 * Math.max(s, Math.min(w / 560, (feet - top) / 420)), 2.4),
    mx = w / 2;
  for (let x = mx - 56 - Math.ceil(mx / 112) * 112; x < w; x += 112)
    R(g, x, -10, 108, feet - 40, 4, Math.round((x - mx) / 112) % 2 ? '#46524c' : '#4c5952', 4, '#0005');
  const ww = Math.min(w - 24, Math.max(780 * s, w * 0.6, (title?.wide || 0) + 84)),
    wh = Math.max(120, feet - 70 * s - Math.min(20, (title?.top ?? 60) - 34)),
    wx = mx - ww / 2,
    wy = feet - 70 * s - wh;
  R(g, wx, wy, ww, wh, 26, '#8b9a92', 8);
  R(g, wx + 24, wy + 24, ww - 48, wh - 24, 12, '#0a0f10', 8);
  g.save();
  g.clip(path2(wx + 28, wy + 28, ww - 56, wh - 32));
  g.translate(wx + 28, wy + 28);
  fewStars(g, ww - 56, wh - 32, Math.round(((ww - 56) * (wh - 32)) / 4000));
  const er = Math.min(wh * 0.38, ww * 0.22, Math.max(30, (wy + wh - top - 8) / 1.7)); // clear of the title, glow and all
  bigEarth(g, ww - 56 - er * 0.9, wh - 32 - er * 0.5, er);
  g.restore();
  hazard(g, wx, feet - 70 * s - 12, ww, 20);
  g.fillStyle = '#59665f';
  g.fillRect(0, feet - 60 * s, w, h);
  P(g, `M0 ${feet - 60 * s}H${w}`, null, 7);
  P(g, `M0 ${feet + 14 * s}H${w}`, null, 3, '#0003');
  const cs = Math.min(1.3, Math.max(s, w / 820), Math.max(0.3, (feet - top) / 190)), // the squad, as big as fits
    gap = Math.min(cs, (w / 2 - 52 * cs) / 510);
  for (const [k, dx] of [
    ['juno', -510],
    ['spool', -340],
    ['ledger', -190],
    ['beacon', 195],
    ['latch', 345],
    ['crumb', 510],
  ]) {
    g.save();
    g.translate(mx + dx * gap, feet - 10 * s);
    g.scale(1.15 * cs, 1.15 * cs);
    crew(g, k, t);
    g.restore();
  }
  const col = COLORS[p.color][1];
  g.save();
  g.translate(mx, feet);
  g.scale(big, big);
  C(g, 0, 2, 50, '#0006', 0, INK, 11);
  operator(g, { t, color: col, gear: p.gear, dir: 1 });
  g.restore();
  g.save();
  g.translate(mx + 66 * big, feet - 118 * big + (still ? 0 : Math.sin(t * 2) * 5));
  g.scale(big * 0.75, big * 0.75);
  drone(g, { t, color: col, dir: -1 });
  g.restore();
}
