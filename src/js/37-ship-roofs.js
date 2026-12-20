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
  for (const y of [945, 1135]) {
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
  farAway(g, 'shuttle', [2580, 770, 690, 540], (f) => {
    for (const s of [-1, 1]) {
      f.save();
      f.translate(0, 1040);
      f.scale(1, s);
      P(f, 'M2960 150L2740 256H2650L2690 150Z', '#7d8f4e', 7); // wing
      P(f, 'M2770 241L2740 256H2650L2656 241Z', '#f5a92f', 5);
      P(f, 'M2760 168L2716 232M2850 168L2790 214', null, 4, '#0005');
      R(f, 2600, 64, 90, 62, 12, '#39443f', 6); // engine
      R(f, 2596, 70, 24, 50, 5, '#f08a2c', 5);
      f.restore();
    }
    within(f, CABIN_HULL, () => {
      skin(f, 2640, 872, 600, 336, ['#f0f4ea', '#d3dccd', '#9fac9f'], 118, 84);
      for (const y of [905, 1145]) R(f, 2630, y, 620, 30, 0, '#7d8f4e');
    });
    P(f, CABIN_HULL, null, 7);
    P(f, 'M3090 930C3160 936 3206 985 3206 1040C3206 1095 3160 1144 3090 1150Q3122 1040 3090 930Z', '#123a44', 7); // cockpit glass
    P(f, 'M3112 984H3184M3112 1096H3184', null, 5);
    P(f, 'M3136 950C3164 966 3182 986 3188 1010', null, 8, '#6fe3ffaa');
    R(f, 2700, 985, 300, 110, 26, '#b7c3b4', 6);
    for (const x of [2722, 2778]) roofWindow(f, x, 1022, 38, 36);
    envelope(f, 2908, 1040, 2.6, '#f5a92f');
    R(f, 2654, 990, 18, 100, 4, '#f5a92f');
    roofDish(f, 2990, 900, 0.8);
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
   star, or its name, goes in the middle of the spine, at 766, 620 */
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
function cruiserStar(g) {
  const p = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2,
      r = i % 2 ? 40 : 96;
    return `${(766 + Math.cos(a) * r).toFixed(1)} ${(626 + Math.sin(a) * r).toFixed(1)}`;
  });
  P(g, `M${p.join('L')}Z`, '#f5a92f', 8);
}
