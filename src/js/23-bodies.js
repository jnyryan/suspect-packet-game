/* ---------- Patch's other bodies ---------- */
/* In the order of BODIES (10-saves.js). Two legs is drawn by operator() in 21-squad.js; the others are drawn here, from the
   same options. Feet stand on 0, 0 and all face right, mirrored for left.
   face: [x, y, size] puts the head where a small portrait wants it. float: how far to move down to turn about the middle.
   hold: how much lower than two legs a thing is carried. */
const BODY = (() => {
  const limb = (g, pts, col, w = 6) => {
    const d = 'M' + pts.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L');
    P(g, d, null, w + 6);
    P(g, d, null, w, col);
  };
  /* a step is a cycle from 0 to 1, and a foot is in the air for `air` of it: how far along and how high it is */
  const foot = (p, off, stride, lift, mv, air = 1 / 3) => {
    if (!mv) return [0, 0];
    const q = (p + off) % 1;
    if (q < air) {
      const u = q / air;
      return [-stride + 2 * stride * u, -lift * Math.sin(Math.PI * u)];
    }
    return [stride - 2 * stride * ((q - air) / (1 - air)), 0];
  };
  const boot = (g, x, y, w = 19) => R(g, x - w / 2, y - 9, w, 10, 4, DARK, 3.5);
  /* the five heads, on a head of any size: cx, top and width. `back` is what goes behind it */
  function gear(g, o, cx, top, w, back) {
    const k = o.gear || 0,
      c = o.color;
    g.save();
    g.translate(cx, top);
    g.scale(w / 41, w / 41);
    if (back) {
      if (k === 2) {
        P(g, 'M-18 35Q-28 33 -26 18Q-28 -10 0 -10Q25 -10 23 18Q25 33 17 35Z', c, 4);
        P(g, 'M0 -11V-2', null, 3);
      }
    } else {
      if (k === 0 || k === 4) P(g, 'M-12 1Q-6 -16 13 1z', c, 3.5);
      if (k === 1) {
        P(g, 'M-13 1L-19 -18M-5 0L-7 -14', null, 4);
        C(g, -19, -20, 4, (o.t || 0) % 1 < 0.5 ? '#ff5a3c' : '#7a2317', 2.5);
      }
      if (k === 2) for (const x of [-13, 13]) C(g, x, -3, 2.8, STEEL, 2);
      if (k === 3) P(g, 'M-18 6L-16 -15L-3 0zM6 0L18 -15L20 8z', c, 3.5);
    }
    g.restore();
  }
  /* the headset's mic, on an arm from an ear */
  function mic(g, o, ear, bend, tip) {
    if (o.gear !== 4) return;
    P(g, `M${ear}Q${bend} ${tip}`, null, 3);
    C(g, tip[0], tip[1], 3.5, o.color, 2.5);
    C(g, ear[0], ear[1], 5, o.color, 3);
  }
  /* two arms. Carrying, the hands go where operator() draws the thing carried */
  function arms(g, o, sh, hang, col, dy = 0) {
    const ends = o.carry
      ? [
          [-27, -28 + dy],
          [41, -28 + dy],
        ]
      : hang;
    ends.forEach((e, i) => {
      limb(g, [sh[i], e], col);
      C(g, sh[i][0], sh[i][1], 7, col, 3.5);
      C(g, e[0], e[1], 5.5, DARK, 3);
    });
  }
  function carried(g, o, dy) {
    if (!o.carry) return;
    g.save();
    g.translate(7, -32 + dy);
    CARRY[o.carry](g, o.t || 0, o);
    g.restore();
    C(g, -27, -28 + dy, 6, DARK, 3);
    C(g, 41, -28 + dy, 6, DARK, 3);
  }
  /* the shadow, which way he faces, where he is in his step and how far the body bobs. With reduced motion he stands still */
  function start(g, o, shade, beats) {
    C(g, 0, 1, shade, '#0006', 0, INK, 8);
    g.save();
    if (o.dir < 0) g.scale(-1, 1);
    const t = o.t || 0,
      mv = !!o.move && !still,
      p = mv ? (t * 1.6) % 1 : 0;
    return { p, mv, by: mv ? -Math.abs(Math.sin(p * Math.PI * beats)) * 2.5 : still ? 0 : Math.sin(t * 2) * 0.8 };
  }

  /* low round body, three bent legs spread wide. Head and body are one */
  function rover(g, o) {
    const c = o.color,
      { p, mv, by } = start(g, o, 44, 3),
      v = [0, 1 / 3, 2 / 3].map((k) => foot(p, k, 9, 11, mv));
    const leg = (hip, knee, ft, dv) => {
      const e = [ft[0] + dv[0], ft[1] + dv[1]],
        k = [knee[0] + dv[0] / 2, knee[1] + by + dv[1] / 2];
      limb(g, [[hip[0], hip[1] + by], k, [e[0], e[1] - 6]], '#4a564f', 8);
      C(g, k[0], k[1], 5.5, c, 3);
      C(g, e[0], e[1] - 4, 11, DARK, 3.5, INK, 6);
    };
    leg([2, -44], [6, -36], [3, -9], v[2]);
    leg([-18, -44], [-40, -46], [-32, 0], v[0]);
    leg([20, -44], [39, -46], [30, 0], v[1]);
    g.translate(0, by);
    R(g, -38, -68, 14, 22, 6, DARK, 3.5);
    gear(g, o, 3, -96, 54, true);
    P(g, 'M-32 -55C-32 -110 32 -110 32 -55Q32 -36 0 -36Q-32 -36 -32 -55z', c, 4);
    P(g, 'M16 -92C28 -82 31 -68 30 -52Q28 -40 12 -38Q22 -60 16 -92z', '#0003', 0);
    R(g, -31, -52, 62, 9, 4, DARK, 2.5);
    R(g, -12, -82, 43, 23, 11, '#0d1512', 3.5);
    led(g, 14, -71, 28, 9, '#6fe3ff');
    C(g, -21, -68, 4, '#f5a92f', 2);
    gear(g, o, 3, -96, 46);
    mic(g, o, [-21, -68], [-20, -54], [-6, -55]);
    arms(
      g,
      o,
      [
        [-24, -58],
        [24, -56],
      ],
      [
        [-30, -34],
        [39, -40],
      ],
      '#4c5952',
      14,
    );
    carried(g, o, 14);
    g.restore();
  }

  /* tall telescopic legs and a big head. The outer pair swing together, then the middle one, like crutches */
  function strider(g, o) {
    const c = o.color,
      { p, mv, by } = start(g, o, 30, 2),
      out = foot(p, 0, 11, 11, mv, 0.5),
      mid = foot(p, 0.5, 11, 11, mv, 0.5);
    const leg = (hx, fx, v, col) => {
      const e = [fx + v[0], v[1]],
        h = [hx, -52 + by],
        m = [(h[0] + e[0]) / 2, (h[1] + e[1] - 6) / 2];
      limb(g, [h, m], col, 10);
      limb(g, [m, [e[0], e[1] - 6]], STEEL, 5);
      C(g, m[0], m[1], 6, DARK, 2.5);
      boot(g, e[0] + 2, e[1], 17);
    };
    leg(0, 1, mid, '#2f3a35');
    leg(-6, -20, out, c);
    leg(7, 19, out, c);
    g.translate(0, by);
    C(g, 0, -52, 13, DARK, 3.5, INK, 8);
    P(g, 'M-15 -74H15L11 -54H-11Z', c, 4);
    R(g, -7, -70, 14, 10, 3, DARK, 2.5);
    R(g, -3, -67, 6, 4, 1, '#f5a92f', 0);
    arms(
      g,
      o,
      [
        [-15, -69],
        [15, -69],
      ],
      [
        [-22, -47],
        [27, -48],
      ],
      '#4c5952',
    );
    gear(g, o, 2, -118, 50, true);
    R(g, -23, -118, 50, 44, 16, o.gear === 2 ? DARK : '#4c5952', 4);
    gear(g, o, 2, -118, 50);
    R(g, -9, -106, 41, 19, 9, '#0d1512', 3.5);
    led(g, 11, -96, 31, 7, '#6fe3ff');
    C(g, -17, -96, 5, c, 3);
    P(g, 'M-18 -81h22', null, 3, c);
    mic(g, o, [-17, -96], [-17, -81], [-3, -81]);
    carried(g, o, 0);
    g.restore();
  }

  /* one boxy shell that is his own toolbox, on three stumpy pistons */
  function toolbox(g, o) {
    const c = o.color,
      { p, mv, by } = start(g, o, 40, 3),
      v = [0, 1 / 3, 2 / 3].map((k) => foot(p, k, 7, 9, mv));
    const leg = (x, d, col) => {
      R(g, x + d[0] - 6, -30 + by, 12, 24 + d[1] - by, 3, STEEL, 3.5);
      R(g, x - 8 + d[0] / 2, -32 + by, 16, 12, 4, col, 3.5);
      boot(g, x + 2 + d[0], d[1]);
    };
    leg(2, v[1], '#2f3a35');
    leg(-20, v[0], '#39443f');
    leg(22, v[2], '#4a564f');
    g.translate(0, by);
    gear(g, o, 2, -96, 52, true);
    R(g, -30, -96, 60, 68, 13, c, 4);
    P(g, 'M18 -93Q28 -92 28 -82V-42Q28 -32 16 -31H12Q20 -60 18 -93z', '#0003', 0);
    P(g, 'M-30 -53H30', null, 4);
    R(g, -12, -86, 39, 24, 9, '#0d1512', 3.5);
    led(g, 11, -74, 26, 9, '#6fe3ff');
    for (const x of [-14, 14]) R(g, x - 4, -58, 8, 12, 2, STEEL, 2.5);
    R(g, -8, -42, 16, 7, 3, DARK, 2.5);
    gear(g, o, 2, -96, 52);
    mic(g, o, [-21, -73], [-20, -58], [-6, -59]);
    arms(
      g,
      o,
      [
        [-25, -60],
        [28, -60],
      ],
      [
        [-31, -38],
        [38, -40],
      ],
      '#4c5952',
      14,
    );
    carried(g, o, 14);
    g.restore();
  }

  return [
    { face: [1.5, -85, 1.35], float: 55, hold: 0 },
    { draw: rover, face: [1, -86, 1], float: 55, hold: 14 },
    { draw: strider, face: [2, -107, 1], float: 65, hold: 0 },
    { draw: toolbox, face: [0, -88, 1], float: 55, hold: 14 },
  ];
})();
const bodyOf = (p) => BODY[p.body || 0];
