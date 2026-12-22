/* ---------- squad ---------- */
function led(g, x, y, w, h, col, tilt = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(tilt);
  R(g, -w / 2, -h / 2, w, h, h / 2, col, 0);
  R(g, -w / 2 + 2, -h / 2 + 1.5, w - 4, h * 0.35, h * 0.17, '#ffffffaa', 0);
  g.restore();
}
const DARK = '#1d2623',
  STEEL = '#8b9a92';
/* Patch, the player: a robot who repairs networks. `move` is how fast he goes, from 0 to 1. `wave`, only for the intro, is his front arm
   held up: [how far up, 0 to 1, and which way it sways, -1 to 1], with `tool` to draw something in that hand */
function operator(g, o) {
  const other = BODY[o.body]?.draw;
  if (other) return other(g, o);
  const t = o.t || 0,
    c = o.color,
    mv = Number(o.move) || 0,
    s = still ? 0 : Math.sin(t * 12) * 8 * mv,
    b = still ? 0 : Math.abs(Math.cos(t * 12)) * -2.5 * mv + Math.sin(t * 2) * 0.8 * (1 - mv),
    [up, sway] = o.wave || [0, 0],
    hx = 29 + s * 0.4 + (11 + sway * 6) * up, // his front hand
    hy = -40 - 64 * up;
  C(g, 0, 1, 28, '#0006', 0, INK, 8);
  g.save();
  if (o.dir < 0) g.scale(-1, 1);
  R(g, -15 + s, -32, 13, 28, 4, '#39443f', 3.5);
  R(g, -18 + s, -9, 19, 10, 4, DARK, 3.5);
  R(g, 2 - s, -32, 13, 28, 4, '#4a564f', 3.5);
  R(g, 0 - s, -9, 20, 10, 4, DARK, 3.5);
  g.translate(0, b);
  R(g, -30, -67, 14, 32, 6, DARK, 3.5); // pack
  if (!o.carry) {
    P(g, `M-19 -60L${-27 - s * 0.4} -38`, null, 12);
    P(g, `M-19 -60L${-27 - s * 0.4} -38`, null, 6, c);
  }
  P(g, 'M-21 -68H21L17 -28H-17Z', c, 4);
  P(g, 'M10 -66H19L16 -30H4z', '#0003', 0);
  R(g, -13, -62, 28, 20, 4, DARK, 3);
  R(g, -9, -57, 9, 5, 2, '#f5a92f', 0);
  R(g, 3, -57, 8, 10, 2, STEEL, 0);
  R(g, -18, -37, 36, 7, 2, DARK, 2.5);
  if (o.carry) {
    P(g, 'M-17 -58L-29 -32M21 -58L43 -32', null, 12);
    P(g, 'M-17 -58L-29 -32M21 -58L43 -32', null, 6, c);
  } else {
    P(g, `M20 -60L${hx} ${hy}`, null, 12);
    P(g, `M20 -60L${hx} ${hy}`, null, 6, c);
  }
  C(g, 19, -62, 9, c, 3.5);
  if (!o.carry) {
    if (o.tool) {
      g.save();
      g.translate(hx, hy);
      o.tool(g);
      g.restore();
    }
    C(g, hx, hy + 2, 5.5, DARK, 3);
  }
  const k = o.gear || 0;
  if (k === 2) {
    P(g, 'M-25 -66Q-31 -112 2 -116Q30 -110 24 -66Z', c, 4); // a metal dome: a seam over the top, and a bolt on each side
    P(g, 'M1 -115V-106', null, 3);
  }
  R(g, -19, -106, 41, 42, 15, k === 2 ? DARK : '#4c5952', 4);
  if (k === 0 || k === 4) P(g, 'M-10 -105Q-4 -122 14 -105z', c, 3.5);
  if (k === 1) {
    P(g, 'M-11 -105L-17 -124M-3 -106L-5 -120', null, 4);
    C(g, -17, -126, 4, t % 1 < 0.5 ? '#ff5a3c' : '#7a2317', 2.5);
  }
  if (k === 3) P(g, 'M-16 -100L-14 -121L-1 -106zM8 -106L20 -121L21 -98z', c, 3.5);
  P(g, 'M-6 -94H21Q26 -94 25 -85Q24 -76 17 -76H0Q-9 -76 -9 -85Q-9 -94 -6 -94z', '#0d1512', 3.5);
  led(g, 9, -86, 26, 7, '#6fe3ff');
  if (k === 4) {
    P(g, 'M-13 -80Q-13 -70 -3 -70', null, 3); // the headset's mic, on an arm from the ear
    C(g, -1, -70, 3.5, c, 2.5);
  }
  C(g, -13, -85, 5, c, 3);
  if (k === 2) for (const x of [-12, 14]) C(g, x, -109, 2.8, STEEL, 2);
  if (o.carry) {
    g.save();
    g.translate(7, -32);
    CARRY[o.carry](g, t, o);
    g.restore();
    C(g, -27, -28, 6, DARK, 3);
    C(g, 41, -28, 6, DARK, 3);
  }
  g.restore();
}
function drone(g, o) {
  const t = o.t,
    w = still ? 1 : Math.abs(Math.cos(t * 30));
  C(g, -17, -13, 13 * w + 2, '#dfe9dd88', 2, INK, 3);
  C(g, 17, -13, 13 * w + 2, '#dfe9dd88', 2, INK, 3);
  P(g, 'M-17 -12V-4M17 -12V-4', null, 4);
  P(g, 'M-20 -5H20L12 11H-12Z', o.color, 3.5);
  C(g, 3 * (o.dir || 1), 2, 8, '#0d1512', 3);
  C(g, 3 * (o.dir || 1), 2, 4, o.near ? (t % 0.4 < 0.2 ? '#ffd257' : '#8a6212') : '#6fe3ff', 0);
}
const CREW = {
  juno(g, t) {
    P(g, 'M-20 -18H20M-11 -9H11', null, 4, '#f5a92f');
    R(g, -48, -88, 16, 30, 5, '#59653c');
    R(g, 32, -88, 16, 30, 5, '#59653c');
    P(g, 'M0 -116L37 -96V-54L0 -32L-37 -54V-96Z', '#7d8f4e');
    P(g, 'M37 -96V-54L0 -32V-48L24 -62V-89z', '#0003', 0);
    P(g, 'M-30 -92H30V-74L20 -67H-20L-30 -74Z', '#0d1512', 3.5);
    led(g, -12, -80, 15, 6, '#f5a92f', 0.12);
    led(g, 12, -80, 15, 6, '#f5a92f', -0.12);
    P(g, 'M-11 -57L0 -49L11 -57M-11 -50L0 -42L11 -50', null, 4, '#f7e2b5');
    P(g, 'M0 -116V-126', null, 5);
  },
  spool(g, t) {
    P(g, 'M42 -24C66 -24 50 -2 68 -4', null, 9);
    P(g, 'M42 -24C66 -24 50 -2 68 -4', null, 4, '#f5a92f');
    R(g, 66, -11, 15, 14, 3, STEEL, 3);
    R(g, -32, -80, 64, 66, 3, '#b5672c');
    P(g, 'M-31 -42H31M-31 -33H31M-31 -24H31', null, 3.5);
    R(g, -47, -95, 16, 95, 5, '#4c5952');
    R(g, 31, -95, 16, 95, 5, '#4c5952');
    for (const y of [-84, -48, -12]) {
      C(g, -39, y, 3, STEEL, 0);
      C(g, 39, y, 3, STEEL, 0);
    }
    R(g, -26, -72, 52, 20, 5, '#0d1512', 3);
    led(g, -11, -62, 12, 6, '#ffb25e');
    led(g, 11, -62, 12, 6, '#ffb25e');
  },
  beacon(g, t) {
    P(g, 'M-9 -34L-26 0M0 -30V0M9 -34L26 0', null, 9);
    P(g, 'M-9 -34L-26 0M0 -30V0M9 -34L26 0', null, 3.5, STEEL);
    P(g, 'M0 -70V-82', null, 7);
    P(g, 'M-21 -62L-13 -72H13L21 -62V-42L13 -32H-13L-21 -42Z', '#4f7f8c');
    P(g, 'M-38 -106Q0 -62 38 -106Z', STEEL);
    P(g, 'M-25 -100Q0 -78 25 -100', null, 2.5);
    const a = still ? 1 : (t * 1.4) % 1.4;
    if (a > 0.35) P(g, 'M-12 -115Q0 -123 12 -115', null, 4, '#6fe3ff');
    if (a > 0.7) P(g, 'M-21 -122Q0 -137 21 -122', null, 4, '#6fe3ff');
    C(g, 0, -52, 12, '#0d1512', 3);
    C(g, still ? 0 : Math.sin(t * 1.7) * 4, -52, 5, '#6fe3ff', 0);
  },
  ledger(g, t) {
    R(g, -40, -22, 80, 22, 9, DARK);
    for (const x of [-24, -8, 8, 24]) C(g, x, -11, 5, STEEL, 0);
    R(g, -31, -114, 62, 92, 4, '#8c4a5d');
    P(g, 'M19 -112H29V-24H19z', '#0003', 0);
    P(g, 'M-31 -74H31M-31 -48H31', null, 3.5);
    P(g, 'M-12 -61H12M-12 -35H12', null, 6, '#d9a9b5');
    R(g, -25, -106, 50, 24, 5, '#0d1512', 3);
    C(g, -9, -94, 9, '#26322e', 2.5, '#ff9db4');
    C(g, -9, -94, 3.5, '#ff9db4', 0);
    led(g, 12, -94, 14, 5, '#ff9db4');
  },
  latch(g, t) {
    P(g, 'M-19 -74V-92A19 19 0 0 1 19 -92V-74', null, 17);
    P(g, 'M-19 -74V-92A19 19 0 0 1 19 -92V-74', null, 8, STEEL);
    P(g, 'M-20 -18V-4H-10M20 -18V-4H10', null, 10);
    R(g, -52, -76, 22, 34, 7, '#3c4742');
    R(g, 30, -76, 22, 34, 7, '#3c4742');
    R(g, -38, -78, 76, 62, 9, '#a9842c');
    P(g, 'M24 -76H36V-18H24z', '#0003', 0);
    P(g, 'M-30 -68H30V-52L22 -46H-22L-30 -52Z', '#0d1512', 3.5);
    led(g, -12, -57, 16, 6, '#ff5a3c', 0.28);
    led(g, 12, -57, 16, 6, '#ff5a3c', -0.28);
    C(g, 0, -34, 5, INK, 0);
    P(g, 'M0 -34V-24', null, 6);
  },
  crumb(g, t) {
    R(g, -46, -18, 88, 18, 9, DARK);
    for (const x of [-34, -14, 6, 28]) C(g, x, -9, 5, STEEL, 0);
    P(g, 'M-30 -34L-46 -58L-30 -72', null, 9);
    P(g, 'M-30 -34L-46 -58L-30 -72', null, 4, STEEL);
    P(g, 'M-30 -72l10 -8M-30 -72l12 4', null, 5);
    P(g, 'M-38 -18Q-38 -50 2 -50Q36 -50 38 -18Z', '#5f7a55');
    P(g, 'M-34 -22H36l-2 -8H-36z', '#f5a92f', 0);
    P(g, 'M-30 -22l8 -8M-12 -22l8 -8M6 -22l8 -8M24 -22l8 -8', null, 4);
    eye(g, 8, -40, 9, t);
    eye(g, 28, -38, 9, t + 0.05);
  },
};
function crew(g, k, t) {
  C(g, 0, 2, 38, '#0006', 0, INK, 8);
  g.save();
  g.translate(0, still || k === 'latch' || k === 'ledger' || k === 'crumb' ? 0 : Math.sin(t * 2 + k.length) * 1.6);
  CREW[k](g, t);
  g.restore();
}
