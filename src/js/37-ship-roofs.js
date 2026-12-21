/* ---------- the three ships from outside, with their roofs on, for the menus and for the flight at the end of Autopilot Offline ----------
   Each fills the same outline as the ship you walk round (CABIN_HULL, HOLD_HULL and hullLine()), where it is on the map, so a change to the
   shape of a ship changes its picture too. farAway() keeps the paintings. Only the flames are drawn every frame */
const LIT = '#ffdf8a';
function within(g, d, f) {
  g.save();
  g.clip(path(d));
  f();
  g.restore();
}
/* metal plates over a box: a few are a shade off, each has a seam and a rivet. The same ones every time */
function plating(g, x, y, w, h, pw, ph) {
  let s = 7;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let row = 0; row * ph < h; row++)
    for (let a = x - (row % 2) * (pw / 2); a < x + w; a += pw) {
      const b = y + row * ph,
        k = r();
      if (k < 0.5) {
        g.fillStyle = k < 0.25 ? '#ffffff16' : '#0000001a';
        g.fillRect(a, b, pw, ph);
      }
      P(g, `M${a + pw} ${b}H${a}V${b + ph}`, null, 3, '#0000003a');
      C(g, a + 9, b + 9, 2.4, '#0004', 0);
    }
}
/* a box of one colour, lit from above, with plates on it. Clip it to a hull */
function skin(g, x, y, w, h, colours, pw, ph) {
  const q = g.createLinearGradient(0, y, 0, y + h);
  colours.forEach((c, i) => q.addColorStop(i / (colours.length - 1), c));
  g.fillStyle = q;
  g.fillRect(x, y, w, h);
  plating(g, x, y, w, h, pw, ph);
}
function roofWindow(g, x, y, w, h, on = true) {
  R(g, x, y, w, h, Math.min(w, h) / 2.6, on ? LIT : '#123a44');
  if (on) R(g, x + 3, y + 3, w * 0.4, h * 0.35, 2, '#fff9', 0);
}
/* a dish seen from above */
function roofDish(g, x, y, s) {
  C(g, x, y, 44 * s, '#8b9a92', 6 * s);
  C(g, x, y, 30 * s, '#b9c6c0', 3 * s, '#4c5952');
  P(g, `M${x - 30 * s} ${y}L${x + 6 * s} ${y - 6 * s}L${x} ${y + 30 * s}`, null, 4 * s);
  C(g, x + 5 * s, y - 5 * s, 8 * s, '#5cc8f2', 4 * s);
}
/* the shuttle: a packet on its roof, and two small orange flames */
function shuttleRoof(g) {
  for (const y of [980, 1170]) {
    const f = still ? 1 : 1 + Math.sin(t * 13 + y) * 0.06 + Math.sin(t * 29 + y) * 0.04,
      q = g.createRadialGradient(2600, y, 2, 2600, y, 62);
    q.addColorStop(0, '#ff9b2a77');
    q.addColorStop(1, '#ff9b2a00');
    C(g, 2600, y, 62, q, 0);
    g.save();
    g.translate(2602, y);
    g.scale(f, 1);
    P(g, 'M0 -24Q-44 -22 -80 0Q-44 22 0 24Z', '#ff9b2a77', 0);
    P(g, 'M0 -17Q-33 -15 -60 0Q-33 15 0 17Z', '#ff9b2a', 0);
    P(g, 'M0 -8Q-22 -7 -40 0Q-22 7 0 8Z', '#fff3c4', 0);
    g.restore();
  }
  farAway(g, 'shuttle', [2580, 770, 930, 610], (f) => {
    for (const s of [-1, 1]) {
      f.save();
      f.translate(0, 1075);
      f.scale(1, s);
      P(f, 'M3080 185L2790 291H2660L2710 185Z', '#7d8f4e', 7); // wing
      P(f, 'M2831 276L2790 291H2660L2667 276Z', '#f5a92f', 5);
      P(f, 'M2790 203L2736 267M2920 203L2840 249', null, 4, '#0005');
      R(f, 2600, 64, 90, 62, 12, '#39443f', 6); // engine
      R(f, 2596, 70, 24, 50, 5, '#f08a2c', 5);
      f.restore();
    }
    within(f, CABIN_HULL, () => {
      skin(f, 2640, 872, 840, 406, ['#f0f4ea', '#d3dccd', '#9fac9f'], 118, 84);
      for (const y of [908, 1212]) R(f, 2630, y, 860, 32, 0, '#7d8f4e');
    });
    P(f, CABIN_HULL, null, 7);
    P(f, 'M3320 945C3395 951 3446 1012 3446 1075C3446 1138 3395 1199 3320 1205Q3356 1075 3320 945Z', '#123a44', 7); // cockpit glass
    P(f, 'M3346 1010H3423M3346 1140H3423', null, 5);
    P(f, 'M3370 968C3400 986 3420 1008 3428 1036', null, 8, '#6fe3ffaa');
    R(f, 2710, 1010, 470, 130, 30, '#b7c3b4', 6);
    for (const x of [2740, 2804, 2868]) roofWindow(f, x, 1054, 42, 42);
    envelope(f, 3058, 1075, 3.2, '#f5a92f');
    R(f, 2654, 1025, 18, 100, 4, '#f5a92f');
    roofDish(f, 3260, 915, 0.85);
  });
}
/* the cargo ship: its hold is full of containers */
function cargoRoof(g) {
  for (const s of [-1, 1]) cargoEngine(g, s, 0.75);
  farAway(g, 'cargo', [CX + 360, 300, 1340, 520], (f) => {
    f.translate(CX, 0);
    within(f, HOLD_HULL, () => skin(f, 370, 312, 1330, 496, ['#d98743', '#b5672c', '#7f4218'], 150, 100));
    P(f, HOLD_HULL, null, 8);
    R(f, 580, 372, 700, 376, 14, '#4a3022', 7);
    ['#7d8f4e', '#f5a92f', '#4f7f8c', '#c2523c', '#4f7f8c', '#7d8f4e', '#c9d3c4', '#f5a92f'].forEach((c, i) => {
      const x = 598 + (i % 4) * 167,
        y = i < 4 ? 390 : 568;
      R(f, x, y, 157, 162, 5, c, 6);
      for (let k = 18; k < 149; k += 20) P(f, `M${x + k} ${y + 12}V${y + 152}`, null, 5, '#0003');
      R(f, x + 5, y + 5, 147, 8, 2, '#fff5', 0);
    });
    for (const x of [760, 927, 1094]) P(f, `M${x} 372V748`, null, 9);
    R(f, 1312, 330, 26, 460, 2, '#f5a92f', 5);
    hazard(f, 378, 470, 20, 180);
    R(f, 420, 500, 50, 120, 8, '#8b9a92', 6); // the hatch over the airlock
    P(f, 'M1500 372Q1612 440 1624 560Q1612 680 1500 748Q1546 560 1500 372Z', '#123a44', 8); // the window
    P(f, 'M1530 490H1612M1530 630H1612', null, 6);
    P(f, 'M1548 420Q1588 460 1600 510', null, 9, '#6fe3ffaa');
    roofDish(f, 1415, 440, 1);
    for (const y of [520, 560, 600]) roofWindow(f, 1385, y, 56, 26);
    C(f, 1413, 700, 30, '#8a4b2d', 6);
    P(f, 'M1395 700H1431M1413 682V718', null, 6);
  });
}
/* the Star Cruiser: a raised block over each of the four rooms, one over engineering, a spine over the main deck, and rows of lit windows. Its
   black hole, or its name, goes in the middle of the spine, at 766, 626 */
function cruiserRoof(g) {
  hullLine(g, INK, 34);
  for (const y of DRIVES) paintDrive(g, y);
  const parts = hullLine(g, '#59665f', 8, INK);
  parts.forEach((d, i) =>
    within(g, d, () => {
      const c = ['#59665f', '#8b9a92', '#8b9a92', '#4f7f8c', '#4f7f8c'][i];
      skin(g, -340, -250, 2630, 1740, [c, c], 190, 118);
      const q = g.createLinearGradient(0, -250, 0, 1490); // one light over the whole ship
      q.addColorStop(0, '#ffffff55');
      q.addColorStop(0.5, '#ffffff00');
      q.addColorStop(1, '#00000055');
      g.fillStyle = q;
      g.fillRect(-340, -250, 2630, 1740);
    }),
  );
  for (const [x, w] of [
    [90, 640],
    [960, 520],
  ])
    for (const y of [110, 820]) {
      const n = Math.floor((w - 60) / 67);
      R(g, x, y, w, 300, 30, '#a9b6ae', 9);
      R(g, x + 26, y + 26, w - 52, 120, 16, '#c3cec6', 5);
      for (let i = 0; i < n; i++)
        roofWindow(g, x + (w - n * 67) / 2 + 12 + i * 67, y + 196, 44, 56, (i * 7 + x + y) % 5 > 0);
    }
  R(g, 60, 500, 1480, 240, 40, '#46524c', 9);
  P(g, 'M90 528H1510M90 712H1510', null, 12, '#f5a92f');
  for (const x of [250, 1280]) {
    C(g, x, 620, 78, '#4f7f8c', 9);
    C(g, x, 620, 47, '#7fc3d2', 5);
    P(g, `M${x - 30} 604Q${x - 18} 586 ${x + 6} 584`, null, 9, '#fff8');
  }
  for (const y of [-180, 1300]) for (let i = 0; i < 9; i++) roofWindow(g, 250 + i * 124, y, 64, 50, (i + y) % 4 !== 0);
  P(g, 'M200 -230H1390M200 1470H1390', null, 14, '#f5a92f');
  // over engineering: a glass strip that glows like what is under it
  P(g, 'M-280 320L-20 280V960L-280 920Z', '#8b9a92', 9);
  R(g, -178, 400, 60, 440, 26, '#b45bff', 8);
  R(g, -160, 424, 14, 392, 7, '#f0d0ff', 0);
  for (const y of [440, 540, 640, 740]) P(g, `M-178 ${y + 20}H-118`, null, 8);
  P(g, 'M-250 380V860', null, 14, '#f5a92f');
  P(g, 'M1640 236L2080 456V784L1640 1004Z', '#c3cec6', 9); // over the bridge
  P(g, 'M2110 426L2196 456Q2262 620 2196 784L2110 814Q2150 620 2110 426Z', '#123a44', 9);
  P(g, 'M2140 540H2224M2140 700H2224', null, 8);
  P(g, 'M2166 476Q2208 560 2210 640', null, 12, '#6fe3ffaa');
  P(g, 'M1700 350L1990 496M1700 890L1990 744', null, 14, '#f5a92f');
  for (const y of [552, 604, 656]) roofWindow(g, 1760, y, 150, 32);
}
/* The Star Cruiser's badge: a black hole, tilted, with the light from behind it bent over the top and under the bottom. It is painted once and
   kept, as the glow is slow to draw. R is the radius of the dark middle. A shadow's blur is in screen pixels whatever the scale */
function cruiserHole(g) {
  farAway(g, 'hole', [546, 466, 440, 320], (f) => {
    const R = 44,
      at = (n) => n * R,
      // the bent light: out of the flat disc, up (d = -1) or down (d = 1) by h, s to each side, meeting the disc again at w
      sweep = (h, s, w, d) => {
        const o = s + (w - s) * 0.3,
          y = (n) => at(d * n);
        return `M${at(-w)} 0C${at(-o)} ${y(0.04)} ${at(-s * 1.07)} ${y(h * 0.16)} ${at(-s)} ${y(h * 0.43)}C${at(-s * 0.86)} ${y(h * 0.83)} ${at(-s / 2)} ${y(h)} 0 ${y(h)}C${at(s / 2)} ${y(h)} ${at(s * 0.86)} ${y(h * 0.83)} ${at(s)} ${y(h * 0.43)}C${at(s * 1.07)} ${y(h * 0.16)} ${at(o)} ${y(0.04)} ${at(w)} 0Z`;
      },
      // the disc in front, pointed at both ends
      disc = (w, up, down, y) =>
        `M${at(-w)} ${at(y)}C${at(-w * 0.45)} ${at(y - up)} ${at(w * 0.45)} ${at(y - up)} ${at(w)} ${at(y)}C${at(w * 0.45)} ${at(y + down)} ${at(-w * 0.45)} ${at(y + down)} ${at(-w)} ${at(y)}Z`,
      glowing = (colour, blur, paint) => {
        const m = f.getTransform();
        f.save();
        f.shadowColor = colour;
        f.shadowBlur = at(blur) * Math.hypot(m.a, m.b);
        paint();
        f.restore();
      };
    f.translate(766, 626);
    f.rotate(-0.2);
    const q = f.createRadialGradient(0, 0, at(0.8), 0, 0, at(3));
    q.addColorStop(0, '#ff9b2f77');
    q.addColorStop(1, '#ff9b2f00');
    C(f, 0, 0, at(3), q, 0);
    glowing('#ffa53c', 0.49, () => {
      P(f, sweep(1.82, 1.66, 3.5, -1), '#c4521a', 0);
      P(f, sweep(1.34, 1.3, 2.9, 1), '#c4521a', 0);
    });
    P(f, sweep(1.66, 1.53, 3.1, -1), '#e8731f', 0);
    P(f, sweep(1.22, 1.21, 2.6, 1), '#e8731f', 0);
    P(f, sweep(1.47, 1.38, 2.7, -1), '#f5a92f', 0);
    P(f, sweep(1.12, 1.12, 2.3, 1), '#f5a92f', 0);
    P(f, sweep(1.24, 1.21, 2.2, -1), '#ffd36b', 0);
    C(f, 0, 0, at(1.1), '#08090a', 0);
    C(f, 0, 0, at(1.055), null, at(0.05), '#fff1c2'); // the thin bright ring
    glowing('#ffd98a', 0.38, () => P(f, disc(4.3, 0.1, 0.52, 0.17), '#c4521a', 0));
    P(f, disc(3.8, 0.06, 0.42, 0.18), '#e8731f', 0);
    P(f, disc(3.2, 0.02, 0.31, 0.19), '#f5a92f', 0);
    P(f, disc(2.5, -0.04, 0.23, 0.2), '#ffd36b', 0);
    P(f, disc(1.7, -0.11, 0.18, 0.21), '#fff1c2', 0);
  });
}
