/* ---------- devices ---------- */
function mask(g, x, y, r) {
  C(g, x, y, r, '#1d0f17', 3, '#ff4f8b');
  P(
    g,
    `M${x - r * 0.62} ${y - r * 0.2}l${r * 0.45} ${r * 0.14}M${x + r * 0.62} ${y - r * 0.2}l${-r * 0.45} ${r * 0.14}`,
    null,
    r * 0.17,
    '#ff4f8b',
  );
  P(
    g,
    `M${x - r * 0.5} ${y + r * 0.28}Q${x} ${y + r * 0.78} ${x + r * 0.5} ${y + r * 0.28}`,
    null,
    r * 0.15,
    '#ff4f8b',
  );
  P(g, `M${x + r * 0.95} ${y - r * 0.95}L${x - r * 0.95} ${y + r * 0.95}`, null, r * 0.12, '#ff4f8b');
}
function face(g, x, y, t, mood) {
  if (mood === 'null') return mask(g, x, y + 4, 22);
  R(g, x - 26, y - 11, 52, 24, 6, '#0d1512', 0);
  if (mood === 'broken') {
    for (const s of [-12, 12]) P(g, `M${x + s - 6} ${y - 5}l12 12m0 -12l-12 12`, null, 4, '#f5a92f');
    return;
  }
  const c = mood === 'cross' ? '#ff5a3c' : '#f5a92f';
  led(g, x - 12, y, 15, 6, c, mood === 'cross' ? 0.3 : 0);
  led(g, x + 12, y, 15, 6, c, mood === 'cross' ? -0.3 : 0);
}
/* the laptop without its desk: on the desk, or in somebody's arms */
function laptop(g, t, o) {
  R(g, -32, -92, 64, 42, 6, '#2b3531');
  R(g, -26, -86, 52, 30, 2, o.down ? '#8c86a5' : o.nap ? '#0d1512' : '#123024', 0);
  if (o.down) P(g, 'M-8 -79L8 -63M8 -79L-8 -63', null, 4, '#ee4f4f');
  else if (o.alone) {
    // on its battery, with nothing joining it to the ship
    R(g, -15, -78, 27, 14, 2, null, 2.5, '#8ff0a0');
    R(g, 13, -74, 3, 6, 1, '#8ff0a0', 0);
    R(g, -12, -75, 5, 8, 0, '#f5a92f', 0);
  } else if (!o.face && !o.nap) P(g, 'M-18 -78H10M-18 -71H16M-18 -64H2', null, 3, '#8ff0a0');
  R(g, -38, -52, 76, 7, 3, '#a4b0a8', 3);
}
/* the link light beside a square socket, close up. on goes from 0 to 1 */
function linkLight(g, x, y, on, t) {
  if (on) {
    const q = g.createRadialGradient(x, y, 2, x, y, 62);
    q.addColorStop(0, `rgba(120,255,160,${0.75 * on})`);
    q.addColorStop(1, 'rgba(120,255,160,0)');
    C(g, x, y, 62, q, 0);
    const a = still ? 1 : (t * 0.8) % 1;
    if (!still) C(g, x, y, 14 + a * 26, null, 3, `rgba(170,255,190,${(1 - a) * 0.8 * on})`);
    for (let i = 0; i < 8; i++) {
      const c = Math.cos((i * Math.PI) / 4),
        s = Math.sin((i * Math.PI) / 4);
      P(
        g,
        `M${(x + c * 17).toFixed(1)} ${(y + s * 17).toFixed(1)}l${(c * 8).toFixed(1)} ${(s * 8).toFixed(1)}`,
        null,
        3.5,
        '#c9ffd6',
      );
    }
  }
  R(g, x - 10, y - 10, 20, 20, 4, on ? '#5dff92' : '#1b2a23', 4);
  if (on) R(g, x - 5, y - 6, 6, 6, 1, '#ffffffdd', 0);
}
/* what operator() can hold in both hands: draw it standing on 0, 0 */
const CARRY = {
  laptop(g, t) {
    g.save();
    g.translate(0, 32);
    g.scale(0.8, 0.8);
    laptop(g, t, { alone: 1 });
    g.restore();
    P(g, 'M-29 -9H29L37 9H-37Z', '#a4b0a8', 3.5); // the keys, tipped towards us
    P(g, 'M-22 -4H22M-24 1H24', null, 2.5, '#3f4b45');
    P(g, 'M-7 6H7', null, 2.5, '#6a756c');
  },
};
/* the small switch's four sockets, by how far each is from its middle: the cable from the main switch, then up to three devices. Its missions
   (The Sorting Room, Lights Out) each use some of them */
const MINI_SOCK = { trunk: -30, tv: -10, console: 10, laptop: 30 };
const GEAR = {
  tv(g, t, o) {
    R(g, -70, -26, 140, 26, 5, '#4a5348');
    P(g, 'M0 -26V-12', null, 3);
    R(g, -12, -36, 24, 10, 2, '#2b3531');
    R(g, -62, -108, 124, 74, 8, '#2b3531');
    if (o.down) {
      R(g, -54, -100, 108, 58, 3, '#8c86a5', 0);
      for (let i = 0; i < 26; i++)
        R(
          g,
          -54 + ((i * 37 + (still ? 0 : Math.floor(t * 12) * 13)) % 100),
          -100 + ((i * 23) % 54),
          8,
          4,
          0,
          i % 2 ? '#d7d3e4' : '#5b5478',
          0,
        );
    } else if (o.nap) R(g, -54, -100, 108, 58, 3, '#0d1512', 0);
    else {
      R(g, -54, -100, 108, 58, 3, '#2f6f80', 0);
      C(g, 30, -86, 9, '#f5a92f', 0);
      P(g, 'M-54 -42V-60Q-30 -84 -8 -60Q14 -78 54 -54V-42z', '#16414c', 0);
    }
    if (o.face) face(g, 0, -76, t, o.face);
  },
  console(g, t, o) {
    R(g, -56, -28, 112, 28, 5, '#56613a');
    R(g, -40, -58, 62, 30, 7, '#2b3531');
    R(g, -40, -40, 62, 12, 5, '#a4b0a8', 0);
    R(g, -40, -58, 62, 30, 7, null);
    C(g, 11, -49, 4, o.down ? '#ee4f4f' : o.nap ? '#3a4a42' : '#33d68a', 2);
    P(g, 'M-32 -49H-8', null, 3.5, '#f5a92f');
    P(g, 'M28 -30q-3 -16 8 -16h10q11 0 8 16q-4 5 -8 -3h-10q-4 8 -8 3z', '#f5a92f', 3);
    if (o.face) face(g, -9, -47, t, o.face);
  },
  laptop(g, t, o) {
    R(g, -64, -46, 128, 12, 4, '#6a756c');
    P(g, 'M-52 -34V0M52 -34V0', null, 8);
    if (o.plugs && !o.plugs.power) {
      P(g, 'M-58 -36C-66 -64 -44 -78 -44 -60', null, 8);
      P(g, 'M-58 -36C-66 -64 -44 -78 -44 -60', null, 3.5, '#6a756c');
      R(g, -49, -62, 10, 12, 3, STEEL, 3);
    }
    if (o.plugs && !o.plugs.net) {
      P(g, 'M30 -44C24 -84 58 -88 56 -70', null, 8);
      P(g, 'M30 -44C24 -84 58 -88 56 -70', null, 3.5, HUE.laptop);
      R(g, 49, -72, 14, 14, 1, '#dfe9dd', 3);
    }
    if (!o.gone) laptop(g, t, o);
    C(g, 48, -53, 7, '#e5482f', 3, INK, 7);
    if (o.face) face(g, 0, -74, t, o.face);
  },
  fridge(g, t, o) {
    R(g, -38, -134, 76, 134, 11, '#8fa79b');
    P(g, 'M24 -132H27Q36 -132 36 -122V-12Q36 -2 27 -2H24z', '#0002', 0);
    P(g, 'M-38 -82H38', null, 4);
    P(g, 'M-28 -74V-50M-28 -106V-92', null, 6);
    R(g, -12, -118, 38, 26, 4, o.down ? '#8c86a5' : '#fff', 3);
    if (!o.down) P(g, 'M-5 -110H18M-5 -104H12M-5 -98H15', null, 2.5, '#e5482f');
    if (o.face) face(g, 2, -56, t, o.face);
  },
  router(g, t, o) {
    P(g, 'M-30 -112V-140M30 -112V-140', null, 7);
    C(g, -30, -142, 5, '#e5482f', 3);
    C(g, 30, -142, 5, '#e5482f', 3);
    R(g, -52, -114, 104, 114, 7, '#37433e');
    for (let r = 0; r < 4; r++) {
      R(g, -43, -105 + r * 25, 86, 18, 3, '#121a17', 2.5);
      for (let i = 0; i < 6; i++)
        C(
          g,
          -33 + i * 13,
          -96 + r * 25,
          3.6,
          still || Math.sin(t * (5 + i) + r * 2 + i) > -0.3 ? '#5df0a4' : '#2b6a58',
          0,
        );
    }
    if (o.face) {
      R(g, -32, -82, 64, 46, 8, '#37433e', 0);
      face(g, 0, -64, t, o.face);
    }
  },
  book(g, t) {
    P(g, 'M-10 -40H10L16 0H-16z', '#3c4742');
    R(g, -46, -100, 92, 62, 6, '#333d3a');
    R(g, -39, -93, 78, 48, 2, '#12201a', 0);
    for (let i = 0; i < 4; i++) {
      R(g, -33, -87 + i * 11, 20, 5, 1, '#f5a92f', 0);
      R(g, -8, -87 + i * 11, i % 2 ? 32 : 40, 5, 1, '#8fdc9a', 0);
    }
  },
  scanner(g, t) {
    R(g, -60, -40, 120, 12, 3, '#56613a');
    P(g, 'M-48 -28V0M48 -28V0', null, 9);
    R(g, -54, -96, 50, 42, 4, '#333d3a');
    R(g, 2, -96, 52, 42, 4, '#333d3a');
    R(g, -48, -90, 38, 30, 1, '#0c1a12', 0);
    R(g, 8, -90, 40, 30, 1, '#0c1a12', 0);
    for (let i = 0; i < 4; i++) {
      R(g, -45, -87 + i * 7, 8 + ((i * 13 + (still ? 0 : Math.floor(t * 3))) % 22), 3.5, 0, '#8ff0a0', 0);
      R(g, 11, -87 + i * 7, 10 + ((i * 17) % 22), 3.5, 0, i === 2 ? '#ff5a3c' : '#8ff0a0', 0);
    }
    P(g, 'M-29 -54V-40M28 -54V-40', null, 6);
    R(g, -34, -48, 68, 8, 2, STEEL, 3);
  },
  /* a long box with a row of sockets, like a real one: brighter than everything round it, because all the cables meet here */
  plates(g, t, o) {
    R(g, -88, -92, 176, 92, 8, '#f5a92f');
    R(g, -88, -92, 176, 12, 6, '#ffc766', 0);
    R(g, -88, -92, 176, 92, 8, null);
    if (taught('plates')) T(g, 'SWITCH', 0, -62, 27, '#1a1405');
    else P(g, 'M-34 -68H30L18 -77M34 -54H-30L-18 -45', null, 5, '#1a1405'); // in and out, for somebody who has no word for it yet
    R(g, -78, -40, 156, 36, 4, '#1a1f1d', 3);
    // one socket for each cable that starts here, where it starts. The router's is the one marked up, and is always busy
    const at = (i) => Object.keys(CABLE).find((k) => CABLE[k][0].join() === outlet(i).join());
    for (let i = 0; i < SOCKETS; i++) {
      const k = i === SOCKETS - 1 ? 'up' : at(i),
        x = outlet(i)[0] - STUFF.plates.x,
        on = !!k && !o.down && ((lit[k] || 0) > t || k === 'up');
      R(g, x - 6, -20, 12, 14, 1.5, k ? '#6b7671' : '#2b3531', 1.5);
      C(g, x, -30, 3.4, on ? '#8dffab' : '#26443a', 1.5);
      if (on && k !== 'up') C(g, x, -30, 8, '#8dffab44', 0);
    }
    if (o.face) {
      R(g, -40, -84, 80, 40, 8, '#f5a92f', 0);
      face(g, 0, -64, t, o.face);
    }
  },
  modem(g, t, o) {
    const bulbs = S && mission().bulbs?.(), // which of the four lights are on, in a mission that says so
      on = !o.down && !(S && S.wan === false) && (!bulbs || bulbs.every(Boolean));
    R(g, -34, -58, 68, 58, 7, '#2b3f4a');
    P(g, 'M-20 -58V-84M20 -58V-84', null, 6);
    R(g, -26, -50, 52, 16, 3, '#101a1f', 2.5);
    for (let i = 0; i < 4; i++)
      C(
        g,
        -18 + i * 12,
        -42,
        3.6,
        bulbs
          ? bulbs[i]
            ? '#5cc8f2'
            : '#23343a'
          : on
            ? i < 2 || still || Math.sin(t * (6 + i)) > -0.2
              ? '#5cc8f2'
              : '#23505f'
            : i
              ? '#23343a'
              : '#ff5a3c',
        0,
      );
    P(g, on ? 'M-16 -20Q-8 -32 0 -20T16 -20' : 'M-10 -26L10 -12M10 -26L-10 -12', null, 4, on ? '#5cc8f2' : '#ff5a3c');
    if (o.face) face(g, 0, -30, t, o.face);
  },
  breaker(g, t, o) {
    R(g, -26, -74, 52, 60, 5, '#b8912f');
    P(g, 'M-26 -60L-12 -74M-26 -40L8 -74M-26 -20L26 -72M-8 -14L26 -48M12 -14L26 -28', null, 4, '#1a1405');
    R(g, -16, -62, 32, 38, 4, '#333d3a', 3);
    const off = o.off;
    P(g, off ? 'M0 -43L0 -30' : 'M0 -43L0 -56', null, 8, off ? '#e5482f' : '#7fd08a');
  },
};
Object.assign(GEAR, {
  server(g, t, o) {
    R(g, -60, -150, 120, 150, 7, '#2b3531');
    for (const x of [-50, 4]) {
      R(g, x, -140, 46, 126, 4, '#111a17', 3);
      for (let i = 0; i < 8; i++) {
        R(g, x + 5, -133 + i * 15, 36, 10, 2, '#22302b', 0);
        for (let k = 0; k < 3; k++)
          C(
            g,
            x + 12 + k * 8,
            -128 + i * 15,
            2.4,
            !o.down && (still || Math.sin(t * (3 + k) + i * 1.7 + x) > -0.2) ? '#6fe3ff' : '#24424a',
            0,
          );
      }
    }
    P(g, 'M-46 -156H46', null, 7, o.down ? '#24424a' : '#6fe3ff');
  },
  core(g, t, o) {
    C(g, 0, -4, 44, '#2b3531', 4, INK, 16);
    C(g, 0, -10, 34, '#3f4b45', 3, INK, 12);
    if (o.down) return;
    const b = still ? 0 : Math.sin(t * 2) * 3;
    g.globalAlpha = 0.3;
    P(g, 'M-28 -10L-46 -118H46L28 -10Z', '#6fe3ff', 0);
    g.globalAlpha = 1;
    g.save();
    g.translate(0, b);
    P(g, 'M0 -126L34 -106V-70L0 -46L-34 -70V-106Z', '#123a44', 3, '#6fe3ff');
    P(g, 'M0 -126V-112M34 -106L22 -99M-34 -106L-22 -99M0 -46V-58', null, 2.5, '#6fe3ff');
    led(g, -12, -90, 13, 7, '#c9f6ff');
    led(g, 12, -90, 13, 7, '#c9f6ff');
    const m = still ? 4 : 2 + Math.abs(Math.sin(t * 6)) * 5;
    R(g, -9, -76, 18, m, 2, '#6fe3ff', 0);
    g.restore();
  },
  /* an old box with a row of sockets. It cannot tell who a message is for, so all its lights blink together */
  hub(g, t, o) {
    const on = !o.down && (lit.hub || 0) > t;
    P(g, 'M-24 -14V0M24 -14V0', null, 7);
    R(g, -34, -50, 68, 38, 5, '#8f8a78');
    R(g, -34, -50, 68, 8, 4, '#b5af9a', 0);
    R(g, -34, -50, 68, 38, 5, null);
    if (taught('hub')) T(g, 'HUB', -14, -34, 15, '#1a1405');
    for (let i = 0; i < 4; i++) {
      R(g, -29 + i * 13, -24, 9, 9, 1.5, i < 3 ? '#3a4a42' : '#1a1f1d', 1.5);
      if (i < 3) C(g, 8 + i * 9, -36, 2.8, on ? '#8dffab' : '#26443a', 1.2);
    }
  },
  /* on the wall beside the breaker. It turns the power on and off, so a program can. The breaker is worked by hand */
  power: (g) => powerComputer(g),
  /* a glass tube of the same light the engines use. It shines as long as they do, and only its little lamps are about the network */
  engine(g, t, o) {
    g.scale(1.2, 1.2);
    const q = g.createRadialGradient(0, -80, 4, 0, -80, 110),
      a = still ? 1 : 0.85 + Math.sin(t * 3) * 0.15;
    q.addColorStop(0, '#c36bff99');
    q.addColorStop(1, '#8a3dff00');
    C(g, 0, -80, 110, q, 0);
    for (const s of [-1, 1]) {
      P(g, `M${s * 34} -24H${s * 62}V-112H${s * 34}`, null, 17);
      P(g, `M${s * 34} -24H${s * 62}V-112H${s * 34}`, null, 9, '#8b9a92');
    }
    R(g, -30, -136, 60, 118, 8, '#2b1440', 6);
    R(g, -15, -128, 30, 104, 10, '#b45bff', 0);
    R(g, -7 * a, -128, 14 * a, 104, 7, '#fff4ff', 0);
    for (const y of [-104, -76, -48]) R(g, -36, y, 72, 9, 3, '#8b9a92', 4);
    R(g, -44, -156, 88, 26, 6, '#59665f', 6);
    R(g, -36, -150, 72, 6, 2, '#f5a92f', 0);
    R(g, -54, -26, 108, 26, 5, '#4c5952', 6);
    R(g, -48, -20, 96, 5, 2, '#ffffff22', 0);
    for (const k of [-34, -18]) C(g, k, -9, 4, o.down ? '#3a2a22' : '#8dffab', 2);
    R(g, 4, -15, 36, 10, 2, '#123a44', 2.5);
  },
  /* side on: a desk that curves along the window, with the pilot on the left of it, looking out */
  helm(g, t, o) {
    P(g, 'M-38 -176Q0 -190 40 -186V34Q0 34 -38 22Q-4 -78 -38 -176Z', '#2b3531');
    P(g, 'M-38 -192Q0 -206 40 -202V18Q0 18 -38 6Q-4 -94 -38 -192Z', '#8b9a92');
    P(g, 'M-14 -184L30 -190V-134L6 -130ZM10 -122H30V-64H10ZM6 -56L30 -52V4L-14 -2Z', o.down ? '#16201c' : '#123a44', 3);
    if (!o.down) {
      P(g, 'M2 -172L10 -158L16 -168L24 -150M14 -34H25M12 -22H25M8 -10H20', null, 3, '#6fe3ff');
      C(g, 20, -93, 8, null, 2.5, '#f5a92f');
      P(g, 'M20 -105V-81M9 -93H30', null, 2, '#f5a92f');
    }
    P(g, 'M4 -93H-22', null, 8);
    P(g, 'M-14 -118Q-38 -93 -14 -68', null, 12); // the wheel
    P(g, 'M-14 -118Q-38 -93 -14 -68', null, 6, '#f5a92f');
    for (const [y, c] of [
      [-126, '#e5482f'],
      [-60, '#8ff0a0'],
    ])
      C(g, 0, y, 4, c, 2);
  },
  chair(g) {
    R(g, -8, -18, 16, 18, 3, '#2b3531');
    R(g, -22, -6, 44, 8, 3, '#2b3531');
    R(g, -30, -36, 66, 20, 8, '#7c3b30'); // it faces the window
    P(g, 'M-34 -96Q-44 -100 -42 -86L-34 -26Q-32 -18 -18 -20L-14 -34L-18 -88Q-20 -98 -34 -96Z', '#93493b');
    P(g, 'M-30 -82L-24 -38', null, 3, '#b8604f');
    R(g, -16, -56, 40, 10, 4, '#3c4742');
    C(g, 18, -58, 4, '#e5482f', 2);
  },
  ap(g, t, o) {
    R(g, -34, -34, 68, 22, 6, '#dfe6da');
    C(g, -20, -23, 3.5, o.down ? '#5b2a20' : '#7fd08a', 0);
    P(g, 'M-24 -34L-32 -62M0 -34V-66M24 -34L32 -62', null, 6);
    const a = still ? 1 : t % 1.5;
    if (!o.down)
      for (const [k, r] of [
        [0.3, 14],
        [0.7, 26],
        [1.1, 38],
      ])
        if (a > k) P(g, `M${-r} ${-74 - r * 0.3}Q0 ${-80 - r * 0.9} ${r} ${-74 - r * 0.3}`, null, 4, '#6fe3ff');
  },
  airlock(g, t, o) {
    R(g, -32, -74, 64, 60, 5, '#b8912f');
    P(g, 'M-32 -56L-14 -74M-32 -34L8 -74M-32 -14L28 -74M-10 -14L32 -56M12 -14L32 -34', null, 4, '#1a1405');
    R(g, -22, -64, 44, 40, 4, '#333d3a', 3);
    C(g, 0, -44, 13, '#7a1f12', 3);
    C(g, 0, -47, 13, o.down ? '#5b2a20' : '#e5482f', 3);
  },
  dock(g, t, o) {
    R(g, -32, -74, 64, 60, 5, '#59665f');
    R(g, -24, -66, 48, 34, 4, '#123a44', 3);
    P(g, 'M-17 -42V-57H2Q14 -56 18 -49.5Q14 -43 2 -42Z', '#c9d3c4', 2.5); // the shuttle
    P(g, 'M-6 -24L-1 -19L9 -29', null, 4, o.down ? '#5b2a20' : '#8ff0a0'); // a tick: sealed
  },
  bots(g, t, o) {
    BOTS.forEach((b, i) => {
      g.save();
      g.translate(b, 0);
      killbot(g, t + i * 0.7, { ...o, n: i + 1 });
      g.restore();
    });
  },
});
const BOTS = [-168, -84, 0, 84, 168];
function killbot(g, t, o = {}) {
  C(g, 0, 2, 36, '#0006', 0, INK, 9);
  R(g, -38, -6, 76, 10, 3, '#f5a92f', 3);
  R(g, -22, -34, 16, 32, 4, DARK, 3.5);
  R(g, 6, -34, 16, 32, 4, DARK, 3.5);
  P(g, 'M-30 -84H30L24 -32H-24Z', '#59625d');
  P(g, 'M14 -82H28L22 -34H8z', '#0003', 0);
  R(g, -13, -74, 26, 16, 3, '#1d2623', 3);
  T(g, 'K-' + (o.n || '1'), 0, -66, 12, '#f5a92f');
  for (const s of [-1, 1]) {
    g.save();
    g.scale(s, 1);
    R(g, 26, -92, 20, 24, 6, '#4a534e', 3.5);
    P(g, 'M36 -68V-44', null, 13);
    P(g, 'M36 -68V-44', null, 6, STEEL);
    P(g, 'M30 -42L28 -30M36 -42V-28M42 -42L44 -30', null, 5);
    g.restore();
  }
  P(g, 'M-22 -118H22L27 -98L18 -88H-18L-27 -98Z', '#6b7671');
  R(g, -20, -110, 40, 12, 4, '#0d1512', 3);
  const s = still ? 0 : Math.sin(t * 1.6) * 11;
  led(g, s, -104, 12, 6, o.down ? '#ff3b20' : o.face ? '#ff5a3c' : '#a13a28');
  P(g, 'M14 -118V-134', null, 4);
  C(g, 14, -136, 3.5, '#6fe3ff', 2);
}
const FIXED = {
  1: 'router',
  2: 'this terminal',
  3: 'Vega, the ship AI',
  4: 'helm',
  5: 'Wi-Fi access point',
  6: 'Vega’s projector',
  7: 'power computer',
  8: 'engine core',
  101: 'killbot 1',
  102: 'killbot 2',
  103: 'killbot 3',
  104: 'killbot 4',
  105: 'killbot 5',
  106: 'Pip',
};
const fmac = (n) => '02:00:00:00:00:' + (+n).toString(16).padStart(2, '0');
function icon(cv, fn) {
  const d = Math.min(devicePixelRatio || 1, 2),
    w = cv.clientWidth || 84,
    h = cv.clientHeight || 84;
  cv.width = w * d;
  cv.height = h * d;
  const g = cv.getContext('2d');
  g.lineCap = g.lineJoin = 'round';
  g.scale(d, d);
  fn(g, w, h);
}
/* like icon(), but for every frame: the canvas keeps its size, which costs far less */
function redraw(cv, fn) {
  const d = Math.min(devicePixelRatio || 1, 2),
    w = cv.clientWidth,
    h = cv.clientHeight,
    g = cv.getContext('2d');
  // a new width, or a new height by more than rounding: words under a picture can make it taller or shorter
  if (cv.width !== Math.round(w * d) || Math.abs(cv.height - h * d) > 2) {
    cv.width = Math.round(w * d);
    cv.height = Math.round(h * d);
  }
  g.lineCap = g.lineJoin = 'round';
  g.setTransform(d, 0, 0, d, 0, 0);
  g.clearRect(0, 0, w, h);
  fn(g, w, h);
}
function devIcon(cv, k, f, down) {
  icon(cv, (g, w, h) => {
    const [tall, feet] = GEAR[k].fit || [
        k === 'fridge' || k === 'router' ? 162 : 154,
        k === 'fridge' ? 68 : k === 'router' ? 74 : k === 'console' ? 32 : 54,
      ],
      s = Math.min(w, h) / tall;
    g.translate(w / 2, h * 0.5 + feet * s);
    g.scale(s, s);
    GEAR[k](g, 1, { face: f, down, nap: !f && S?.nap === k });
  });
}
function botIcon(cv, k) {
  icon(cv, (g, w, h) => {
    const s = Math.min(w, h) / 146;
    g.translate(w / 2, h * 0.5 + (k === 'crumb' ? 32 : 62) * s);
    g.scale(s, s);
    crew(g, k, 1);
  });
}
