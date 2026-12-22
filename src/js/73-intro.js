/* ---------- the intro: about 30 seconds in which Patch says who he is, and what he and the player will learn ----------
   Six lines on the screen, in Patch's own words: they are the narration. The picture behind them is one long shot, with no cuts: one place,
   one clock and one camera, which follows Patch and then a message from the workshop, along a cable, through the boxes, up to the three
   ships, out to Null and back down. It plays once for each player, after Begin on the New game page (`intro: 0` in a new save means "not seen
   yet"; a save without the field has seen it), and again from "Play intro" on the start page. Skip, Escape, and "Let's go" at the end all
   leave it. With reduced motion it is six still pictures that the player steps through. Drawn on Canvas 2D with the game's own pieces:
   operator(), crew(), the roofs of the three ships (hullIn) and the mask. docs/levels.md, “The intro” */

/* the six lines: when each comes up (seconds), what it says, and how far in the still picture is drawn (`rest`, seconds) */
const INTRO = [
  { at: 0, say: 'I am Patch. I fix things with my old friend Spool.', rest: 3.8 },
  { at: 5, say: 'We will learn how cables carry messages.', rest: 3.9 },
  { at: 10, say: 'And what the boxes do: the router, the modem and the gateway.', rest: 3.9 },
  { at: 15.5, say: 'We will fly three ships, and fix what goes wrong.', rest: 4 },
  { at: 21, say: 'Watch out for Null: a hacker, far away, who likes to break things.', rest: 4.6 },
  { at: 26, say: 'Fix the ships. Learn how the internet works. Defend them from Null.', rest: 3 },
];
const INTRO_LEN = 30; // after this the story is over, and the last picture waits for the button with its lights still going
const intro = { t0: 0, step: 0, shown: -1, speak: false, done: false, then: null };

/* a spanner, standing up, held at 0, 0: open jaws at the top, a ring at the bottom, and a groove down the handle. `glow` goes from 0 to 1 */
function spanner(g, glow) {
  if (glow > 0) {
    const q = g.createRadialGradient(0, -56, 8, 0, -56, 46);
    q.addColorStop(0, `rgba(255,223,138,${0.7 * glow})`);
    q.addColorStop(1, 'rgba(255,223,138,0)');
    C(g, 0, -56, 46, q, 0);
  }
  const d = 'M-5.5 -37C-21 -43 -23 -62 -13 -73L-7 -70V-58L0 -53L7 -58V-70L13 -73C23 -62 21 -43 5.5 -37L4.5 11H-4.5Z';
  C(g, 0, 19, 11, '#cdd8d0', 4);
  P(g, d, '#cdd8d0', 4);
  C(g, 0, 19, 9, '#cdd8d0', 0); // no line where the handle meets the ring
  C(g, 0, 19, 4.5, DARK, 2.5);
  P(g, 'M0 -30V4', null, 3, '#8b9a92');
  P(g, 'M-14 -56Q-14 -48 -7 -43', null, 2.5, '#fff');
}
/* the one glow, in the seconds of the intro: it comes as the link lights up, and fades */
const spannerGlow = (t) => (still || t < 27 || t > 29.4 ? 0 : Math.sin(((t - 27) / 2.4) * Math.PI));
/* and carried in both hands, by the bodies that have no arm to hold up */
CARRY.spanner = (g, t) => {
  g.save();
  g.translate(2, -2);
  g.rotate(0.7);
  g.scale(0.72, 0.72);
  spanner(g, spannerGlow(t));
  g.restore();
};

/* what is drawn, all of it worked out from the time `e`. The stage is 640 wide and 560 high at the least. A tall or wide screen shows more
   of the place, never a bigger or smaller Patch. x runs along the depot from the workshop (0) to the boxes; the floor is at 440 and the sky is above the roof.
   To change when something happens, change the keys: everything that moves glides between them, so nothing jumps */
const INTRO_ART = (() => {
  const FLOOR = 440,
    ROOF = -150,
    LAPTOP = 600,
    ROUTER = 1050,
    MODEM = 1262,
    UP = 1385, // where the socket in the wall is, and the dish above it that the cable goes up to, behind the wall
    HOME = 905, // where Patch stands at the end
    NULL = [2100, -1060],
    clamp = (x) => Math.max(0, Math.min(1, x)),
    ease = (x) => ((x = clamp(x)), x * x * (3 - 2 * x)),
    span = (e, a, b) => ease((e - a) / (b - a)), // 0 before a, 1 after b
    mix = (a, b, k) => a + (b - a) * k;
  /* a value that glides through [time, value] keys: it never overshoots one, and slows down and speeds up without a jolt */
  const glide = (keys, e) => {
    const n = keys.length;
    if (e <= keys[0][0]) return keys[0][1];
    if (e >= keys[n - 1][0]) return keys[n - 1][1];
    const i = keys.findIndex((k) => e < k[0]) - 1,
      slope = (j) => (keys[j + 1][1] - keys[j][1]) / (keys[j + 1][0] - keys[j][0]),
      pace = (j) => {
        if (!j || j === n - 1) return 0;
        const a = slope(j - 1),
          b = slope(j);
        return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
      },
      d = keys[i + 1][0] - keys[i][0],
      u = (e - keys[i][0]) / d,
      u2 = u * u,
      u3 = u2 * u;
    return (
      (2 * u3 - 3 * u2 + 1) * keys[i][1] +
      (u3 - 2 * u2 + u) * d * pace(i) +
      (3 * u2 - 2 * u3) * keys[i + 1][1] +
      (u3 - u2) * d * pace(i + 1)
    );
  };
  /* ---- when: the camera, Patch and the message ---- */
  const CAM_X = [
      [0, 0],
      [5, 0],
      [7.8, 620],
      [9.6, 830],
      [11.8, 1080],
      [14, 1096],
      [17, 1290],
      [19.8, 1430],
      [20.3, 1432],
      [21.8, 1930],
      [22.5, 1934],
      [25.3, 1006],
    ],
    CAM_Y = [
      [14.1, 280],
      [17, -530],
      [19.8, -722],
      [20.3, -724],
      [21.8, -1010],
      [22.5, -1010],
      [25.3, 280],
    ],
    walk = (vis) => [
      [0, -vis - 110],
      [2.7, -120],
      [5.1, -120],
      [7.5, 462],
      [8.7, 462],
      [12.4, HOME],
    ],
    /* the message, counted in the legs of trail(): 1 is at the router, 3 at the modem, 6 the dish, then a ship each */
    MAIL = [
      [7.7, 0],
      [10.2, 1],
      [10.9, 2],
      [11.7, 3],
      [12.4, 3.5],
      [13.5, 3.5],
      [13.8, 4],
      [14.3, 5],
      [15.9, 6],
      [17.4, 7],
      [18.8, 8],
      [20.1, 9],
    ],
    BREAK = [25, 25.4],
    MEND = [27, 28.2];
  /* ---- the three ships: each keeps still enough to be looked at, and floats a little ---- */
  const FLEET = [
    { name: 'Shuttle', x: 1185, y: -540, w: 190, h: 121 },
    { name: 'Cargo ship', x: 1385, y: -690, w: 240, h: 136 },
    { name: 'Star Cruiser', x: 1580, y: -856, w: 340, h: 207 },
  ];
  const berth = (i, n) => [FLEET[i].x, FLEET[i].y + (still ? 0 : Math.sin(n * 1.1 + i * 2) * 5)];
  /* each ship is drawn once, and then only copied, because it has a great many lines in it */
  const prints = [];
  const print = (g, i, x, y, w, h) => {
    if (!prints[i]) {
      const c = (prints[i] = document.createElement('canvas')),
        k = 1100 / FLEET[i].w;
      c.width = 1100;
      c.height = Math.round(FLEET[i].h * k);
      hullIn(c.getContext('2d'), i, 0, 0, c.width, c.height, 1);
    }
    g.drawImage(prints[i], x - w / 2, y - h / 2, w, h);
  };
  /* ---- cables, as lists of points ---- */
  const hang = (a, b, sag) =>
    Array.from({ length: 31 }, (_, i) => [
      mix(a[0], b[0], i / 30),
      Math.min(FLOOR + 12, mix(a[1], b[1], i / 30) + Math.sin((i / 30) * Math.PI) * sag),
    ]);
  const JACK = FLOOR - 92, // how high the sockets on the boxes are
    CABLES = [
      hang([LAPTOP + 50, FLOOR - 62], [ROUTER - 74, JACK], 90),
      hang([ROUTER + 74, JACK], [MODEM - 48, JACK], 30),
      hang([MODEM + 48, JACK], [UP, JACK - 24], 26), // into the socket in the wall
      hang([UP, JACK - 24], [UP, ROOF - 30], 0), // and up behind the wall: see inWall()
    ];
  const along = (pts, k) => {
    const f = clamp(k) * (pts.length - 1),
      i = Math.min(pts.length - 2, Math.floor(f));
    return [mix(pts[i][0], pts[i + 1][0], f - i), mix(pts[i][1], pts[i + 1][1], f - i)];
  };
  const DISH = [UP, ROOF - 86],
    horn = [UP - 14, ROOF - 112];
  /* where the message is, that many legs into its trip */
  const trail = (p, n) => {
    const leg = Math.min(8, Math.floor(p)),
      k = p - leg,
      line = (a, b) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
    if (leg === 0) return along(CABLES[0], k);
    if (leg === 1) return line([ROUTER - 74, JACK], [ROUTER + 74, JACK]);
    if (leg === 2) return along(CABLES[1], k);
    if (leg === 3) return line([MODEM - 48, JACK], [MODEM + 48, JACK]);
    if (leg === 4) return along(CABLES[2], k);
    if (leg === 5) return line([UP, JACK - 24], horn);
    return line(leg === 6 ? horn : berth(leg - 7, n), berth(leg - 6, n));
  };
  const stroke = (g, pts, w, col) => {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.lineWidth = w;
    g.strokeStyle = col;
    g.lineJoin = g.lineCap = 'round';
    g.stroke();
  };
  const envelope = (g, x, y, k, a = 1) => {
    if (k <= 0 || a <= 0) return;
    g.save();
    g.globalAlpha *= a;
    g.translate(x, y);
    g.scale(k, k);
    C(g, 0, 0, 34, '#ffdf8a2e', 0);
    C(g, 0, 0, 25, '#ffdf8a33', 0);
    R(g, -18, -13, 36, 26, 3, '#ffe9a8', 3.5);
    P(g, 'M-17 -11L0 3L17 -11', null, 3.5);
    g.restore();
  };
  const sign = (g, x, y, words, a, size = 23, back = '#101a18', ink = '#fff6e0') => {
    if (a <= 0) return;
    g.save();
    g.globalAlpha *= a;
    g.font = `700 ${size}px 'Chakra Petch', sans-serif`;
    g.textAlign = 'center';
    const w = g.measureText(words).width + 26;
    y += (1 - a) * 12; // it rises into its place
    R(g, x - w / 2, y - size * 0.78, w, size * 1.56, 8, back, 3);
    g.fillStyle = ink;
    g.fillText(words, x, y + size * 0.34);
    g.restore();
  };
  /* ---- the sky over the depot, with stars that move less than what is near ---- */
  const sky = (g, view, n) => {
    const q = g.createLinearGradient(0, ROOF, 0, ROOF - 420);
    q.addColorStop(0, '#1d4a63');
    q.addColorStop(1, '#0a0f10');
    g.fillStyle = q;
    g.fillRect(view.l, view.t, view.r - view.l, view.b - view.t);
    const W = 1500,
      H = 900,
      dx = view.x * 0.55,
      dy = view.y * 0.55;
    for (let i = 0; i < 110; i++) {
      const x = i * 7919.7 + i * i * 131.3 + dx - (still ? 0 : n * 5),
        y = i * 4153.3 + i * i * 87.1 + dy;
      const sx = view.l + ((((x - view.l) % W) + W) % W),
        sy = view.t + ((((y - view.t) % H) + H) % H);
      if (sx < view.r && sy < view.b && sy < ROOF - 60) star(g, sx, sy, ((i * 7) % 10) / 10, ((i * 13) % 100) / 100);
    }
  };
  const pane = (g, x, y, w, h, inside) => {
    R(g, x - 22, y - 22, w + 44, h + 44, 22, '#8b9a92', 7);
    R(g, x - 3, y - 3, w + 6, h + 6, 10, '#0a0f10', 7);
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    g.translate(x, y);
    fewStars(g, w, h, 34);
    inside();
    g.restore();
  };
  /* ---- the depot: walls, windows, the workshop at one end and the boxes at the other ---- */
  const depot = (g, view, n) => {
    const { l, r, b } = view;
    g.fillStyle = '#2b3531';
    g.fillRect(l, ROOF, r - l, FLOOR - ROOF);
    for (let i = Math.floor(l / 112); i * 112 < r; i++)
      R(g, i * 112, ROOF + 26, 108, FLOOR - ROOF - 20, 4, i % 2 ? '#46524c' : '#4c5952', 4, '#0005');
    R(g, l - 20, ROOF, r - l + 40, 30, 0, '#6a756c', 5); // the roof
    g.fillStyle = '#59665f';
    g.fillRect(l, FLOOR, r - l, Math.max(0, b - FLOOR));
    P(g, `M${l} ${FLOOR}H${r}`, null, 7);
    hazard(g, -260, FLOOR + 4, 560, 12);
    hazard(g, ROUTER - 150, FLOOR + 4, 440, 12);
    if (l < 340) {
      pane(g, -228, 30, 456, 166, () => bigEarth(g, 330, 190, 110));
      sign(g, 150, 246, 'WORKSHOP', 1, 21, '#e8822e', INK);
      R(g, 262, FLOOR - 78, 130, 78, 4, '#6a756c', 4); // a bench, with a few tools on it
      P(g, `M284 ${FLOOR - 78}l26 -22M324 ${FLOOR - 78}v-26M352 ${FLOOR - 78}l20 -18`, null, 5, '#cdd8d0');
    }
    if (r > 780)
      pane(g, 878, 28, 440, 150, () => {
        bigEarth(g, 60, 190, 100);
        FLEET.forEach((s, i) => {
          const k = 0.42;
          print(g, i, [150, 235, 352][i], [92, 58, 82][i] + (berth(i, n)[1] - s.y) * 0.5, s.w * k, s.h * k);
        });
      });
    if (r > UP - 60) {
      R(g, UP - 14, ROOF - 8, 28, 40, 4, '#39443f', 4); // where the cable goes through the roof
      P(g, `M${UP} ${ROOF - 4}V${DISH[1]}`, null, 14);
      P(g, `M${UP} ${ROOF - 4}V${DISH[1]}`, null, 7, STEEL);
      g.save();
      g.translate(...DISH);
      g.rotate(-1.95);
      P(g, 'M0 -50C-38 -38 -38 38 0 50Z', '#8b9a92', 5);
      C(g, 0, 0, 16, '#e6ece2', 5, INK, 50);
      P(g, 'M-3 -42L38 0L-3 42', null, 4);
      C(g, 40, 0, 9, '#f5a92f', 4);
      g.restore();
    }
  };
  const box = (g, x, w, h, col, on, n, more) => {
    g.save();
    g.translate(x, FLOOR);
    R(g, -w / 2 + 10, -52, w - 20, 52, 4, '#4c5952', 4);
    P(g, `M${-w / 2 + 22} -28H${w / 2 - 22}`, null, 3, '#0006');
    more(-52 - h);
    R(g, -w / 2, -52 - h, w, h, 10, col, 4);
    for (let i = 0; i < 4; i++) {
      const lit = on * (still || i < 2 || Math.sin(n * (4 + i) + i) > -0.4 ? 1 : 0.35);
      C(g, -27 + i * 18, -34 - h, 5.5, '#1b2a23', 2.5);
      g.save();
      g.globalAlpha *= lit;
      C(g, -27 + i * 18, -34 - h, 5.5, '#7dffa8', 2.5);
      g.restore();
    }
    g.restore();
  };
  /* the way the cable goes behind the wall, as if by X-ray: the wall is see-through there, with its beams showing and a dashed edge */
  const inWall = (g) => {
    const l = UP - 27,
      top = ROOF + 34,
      h = JACK - 24 - top + 34;
    R(g, l, top, 54, h, 12, '#0d2430', 0);
    for (let y = top + 34; y < top + h - 50; y += 74) R(g, l, y, 54, 9, 0, '#2c5266', 0);
    P(g, `M${l + 9} ${top + 8}V${top + h - 8}M${l + 45} ${top + 8}V${top + h - 8}`, null, 2, '#2c5266');
    g.save();
    g.setLineDash([9, 8]);
    R(g, l, top, 54, h, 12, null, 3, '#9bdcf5');
    g.restore();
  };
  /* the socket on the wall, over the end of the cable, with the plug in it */
  const socketPlate = (g) => {
    const y = JACK - 24;
    R(g, UP - 21, y - 25, 42, 50, 6, '#e6ece2', 4);
    for (const d of [-18, 18]) C(g, UP, y + d, 2.2, STEEL, 0);
    R(g, UP - 11, y - 10, 22, 20, 3, '#1b2a23', 3);
    R(g, UP - 7, y - 5, 14, 13, 2, '#5cc8f2', 2.5);
  };
  /* what stands in the depot, the cables between, and how alive they are. `on` is 1 while all is well */
  const gear = (g, e, n, view) => {
    if (view.r < LAPTOP - 120) return;
    const off = span(e, ...BREAK),
      mend = clamp((e - MEND[0]) / (MEND[1] - MEND[0])) * CABLES.length, // the light runs back along the cables, one after another
      on = (i) => Math.max(1 - off, ease(mend - i));
    inWall(g);
    CABLES.forEach((pts, i) => {
      stroke(g, pts, 15, INK);
      stroke(g, pts, 7, '#46534f');
      if (1 - off > 0) {
        g.save();
        g.globalAlpha *= 1 - off;
        stroke(g, pts, 7, '#5cc8f2');
        g.restore();
      }
      const k = clamp(mend - i);
      if (off === 1 && k > 0) {
        const part = Array.from({ length: 24 }, (_, j) => along(pts, (j / 23) * k));
        stroke(g, part, 16, 'rgba(92,200,242,.25)');
        stroke(g, part, 7, '#5cc8f2');
      }
    });
    socketPlate(g);
    g.save();
    g.translate(LAPTOP, FLOOR);
    g.scale(1.25, 1.25);
    GEAR.laptop(g, n, {});
    g.restore();
    /* the box round the pair of them, drawn in a line at a time: a gateway is both in one */
    const both = span(e, 12.3, 13.5) * (1 - span(e, 22, 22.5)); // gone again while the camera is with Null
    if (both > 0) {
      const l = ROUTER - 92,
        w = MODEM + 66 - l,
        top = FLOOR - 206;
      g.save();
      g.globalAlpha *= both;
      R(g, l, top, w, 214, 18, 'rgba(255,223,138,.13)', 0);
      g.setLineDash([Math.max(0.1, both * 2 * (w + 214)), 4000]);
      R(g, l, top, w, 214, 18, null, 5, '#ffdf8a');
      g.setLineDash([]);
      g.restore();
      sign(g, l + w / 2, top - 2, 'Gateway: both in one box', span(e, 12.9, 13.5) * both, 23, '#ffdf8a', INK);
    }
    box(g, ROUTER, 148, 74, '#e6ece2', on(0), n, (y) => {
      P(g, `M-52 ${y}V${y - 42}M52 ${y}V${y - 42}`, null, 9);
      for (const x of [-52, 52]) C(g, x, y - 44, 5, '#6fe3ff', 3);
    });
    box(g, MODEM, 96, 74, '#3d6c86', on(1), n, () => {});
    sign(g, ROUTER, FLOOR - 25, 'Router', span(e, 10.1, 10.7), 22);
    sign(g, MODEM, FLOOR - 25, 'Modem', span(e, 11.3, 11.9), 22);
  };
  /* ---- who is in it ---- */
  const patch = (g, e, n, x, pace) => {
    const hi = span(e, 2.9, 3.4) * (1 - span(e, 4.7, 5.2)),
      tool = span(e, 26, 26.7),
      up = Math.max(hi, tool),
      other = !!me().body, // a body with its own arms: it hops hello, and holds the spanner as it holds anything
      hop = other && !still ? Math.abs(Math.sin(n * 6)) * hi * -10 : 0;
    g.save();
    g.translate(x, FLOOR + hop);
    g.scale(1.5, 1.5);
    operator(g, {
      ...looks(me()),
      dir: 1,
      t: n,
      move: pace,
      carry: other && tool > 0 ? 'spanner' : null,
      wave: up > 0 ? [up, still ? 0.4 : hi * Math.sin(n * 8)] : null,
      tool: tool > 0 && ((g) => (g.scale(tool * 0.85, tool * 0.85), g.rotate(0.22), spanner(g, spannerGlow(n)))),
    });
    g.restore();
  };
  const spool = (g, e, n, x) => {
    const hi = span(e, 2.1, 2.7) * (1 - span(e, 4.6, 5.2)) + span(e, 27.9, 28.5),
      hx = mix(-58, -62, hi) + (still ? 0 : Math.sin(n * 8 + 1) * 5 * hi),
      hy = mix(-36, -108, hi),
      arm = `M-45 -66Q${mix(-62, -70, hi)} ${mix(-58, -76, hi)} ${hx} ${hy}`;
    g.save();
    g.translate(x, FLOOR);
    g.scale(1.4, 1.4);
    P(g, arm, null, 11);
    P(g, arm, null, 5, STEEL);
    C(g, hx, hy - 3, 6.5, '#f5a92f', 3);
    crew(g, 'spool', n);
    g.restore();
  };
  const pip = (g, x, y, n) => {
    g.save();
    g.translate(x, y + (still ? 0 : Math.sin(n * 2.4) * 6));
    g.scale(1.1, 1.1);
    drone(g, { t: n, color: COLORS[me().color][1], dir: 1 });
    g.restore();
  };
  /* ---- the ships, joined by a dashed beam that grows with the message ---- */
  const fleet = (g, e, n) => {
    const p = glide(MAIL, e);
    if (p > 6) {
      g.save();
      g.setLineDash([11, 11]);
      g.lineDashOffset = still ? 0 : -n * 30;
      const pts = [horn];
      for (let i = 7; i < p; i++) pts.push(berth(i - 7, n));
      stroke(g, [...pts, trail(p, n)], 4, '#5cc8f2aa');
      g.restore();
    }
    FLEET.forEach((s, i) => {
      const [x, y] = berth(i, n),
        got = span(p, i + 6.75, i + 7.05);
      if (got > 0) C(g, x, y, s.w * 0.52, `rgba(92,200,242,${0.13 * got})`, 0);
      print(g, i, x, y, s.w, s.h);
      sign(g, x, y + s.h / 2 + 20, s.name, 1, 21, '#0d1a1fcc', '#dff1fa');
    });
  };
  /* ---- Null, far off, and the cheeky line it sends down to the depot ---- */
  const LINE = 'hello, patch. lights out?';
  const villain = (g, e, n) => {
    const [x, y] = NULL,
      a = span(e, 20.4, 21.7);
    g.save();
    g.globalAlpha *= a;
    const q = g.createRadialGradient(x, y, 40, x, y, 250);
    q.addColorStop(0, 'rgba(255,79,139,.28)');
    q.addColorStop(1, 'rgba(255,79,139,0)');
    C(g, x, y, 250, q, 0);
    C(g, x, y, 84, '#150b13', 5, '#ff4f8b88');
    mask(g, x, y + (still ? 0 : Math.sin(n * 1.6) * 3), 46);
    g.restore();
  };
  const LANDS = [ROUTER + 40, FLOOR - 244];
  const cheek = (g, e) => {
    const a = span(e, 21.5, 21.9) * (1 - span(e, 26.2, 26.9));
    if (a <= 0) return;
    const k = span(e, 22.5, 25.1),
      w = 318,
      x = mix(NULL[0] - 268, LANDS[0], k),
      y = mix(NULL[1] - 16, LANDS[1], k) - Math.sin(k * Math.PI) * 30,
      said = still ? LINE : LINE.slice(0, Math.max(0, Math.floor((e - 21.7) * 30)));
    g.save();
    g.globalAlpha *= a;
    const far = 1 - span(e, 22.7, 24.4); // the way it came: a dashed line that fades once it is on its way
    if (far > 0) {
      g.save();
      g.globalAlpha *= far;
      g.setLineDash([8, 10]);
      P(g, `M${NULL[0] - 80} ${NULL[1] - 6}L${x} ${y}`, null, 3, '#ff4f8baa');
      g.restore();
    }
    R(g, x - w / 2, y - 27, w, 54, 14, '#1d0f17', 4, '#ff4f8b');
    mask(g, x - w / 2 + 30, y, 16);
    g.font = "600 16px 'JetBrains Mono', monospace";
    g.fillStyle = '#ffc2d6';
    g.textAlign = 'left';
    g.fillText(said, x - w / 2 + 58, y + 6);
    g.restore();
  };
  /* the link between the two boxes: a cross while it is dark, a tick once the light is back. Shapes, so never colour alone */
  const verdict = (g, e, n) => {
    const bad = span(e, 25, 25.4),
      good = span(e, 27.5, 27.9);
    if (bad <= 0) return;
    const [x, y] = along(CABLES[1], 0.5),
      r = 22 * bad;
    if (good > 0 && !still)
      for (let i = 0; i < 6; i++)
        star(g, x + Math.cos(i * 1.05 + n * 0.8) * 42 * good, y + Math.sin(i * 1.05 + n * 0.8) * 42 * good, 1, 0.9);
    C(g, x, y, r, good > 0.5 ? '#8ff0a0' : '#ff5a3c', 4);
    const k = r * 0.42 * Math.abs(good * 2 - 1); // the sign turns over from one to the other
    if (good <= 0.5) P(g, `M${x - k} ${y - k}L${x + k} ${y + k}M${x + k} ${y - k}L${x - k} ${y + k}`, null, 5, '#fff');
    else P(g, `M${x - k} ${y}L${x - k * 0.2} ${y + k * 0.8}L${x + k} ${y - k * 0.8}`, null, 5, INK);
  };
  const mail = (g, e, n) => {
    if (e > 7.6 && e < 21.5) {
      const p = glide(MAIL, e),
        inside = (a, b) => span(p, a - 0.35, a) * (1 - span(p, b, b + 0.35)),
        k = 1.15 - 0.3 * Math.max(inside(1, 2), inside(3, 4)); // smaller as it goes through a box
      envelope(g, ...trail(p, n), k * span(e, 7.6, 7.9), 1 - span(e, 20.4, 21.2));
    }
    if (e > MEND[1]) {
      const u = still ? 0.3 : ((n - MEND[1]) / 4.2) % 1; // messages go by again, for as long as the page is open
      envelope(g, ...trail(u * 5.5, n), 1, clamp(u * 12) * clamp((1 - u) * 12));
    }
  };
  /* one frame, `e` seconds into the story. `n` is a clock that goes on after the story is over, for whatever blinks, bobs or waves */
  return (g, w, h, e, n) => {
    const s = Math.min(h / 560, w / 640),
      vis = w / 2 / s,
      tall = h / 2 / s,
      x = glide(CAM_X, e),
      y = glide(CAM_Y, e),
      view = { x, y, l: x - vis, r: x + vis, t: y - tall, b: y + tall };
    g.fillStyle = '#0a0f10';
    g.fillRect(0, 0, w, h);
    g.save();
    g.translate(w / 2, h / 2);
    g.scale(s, s);
    g.translate(-x, -y);
    g.textBaseline = 'alphabetic';
    if (view.t < ROOF) sky(g, view, n);
    if (view.b > ROOF - 160) {
      const way = walk(vis),
        at = (t) => glide(way, t),
        px = at(e),
        pace = still ? 0 : clamp(Math.abs(at(e + 0.05) - at(e - 0.05)) / 0.1 / 90);
      depot(g, view, n);
      gear(g, e, n, view);
      const dim = span(e, ...BREAK) * (1 - span(e, 26.8, 28));
      if (dim > 0) {
        g.fillStyle = `rgba(4,8,12,${0.5 * dim})`;
        g.fillRect(view.l, ROOF, view.r - view.l, view.b - ROOF);
      }
      spool(g, e, n, e < 19.5 ? 150 : HOME - 116); // Spool comes along to the boxes while the camera is up in the sky
      patch(g, e, n, px, pace);
      pip(g, at(e - 0.3) - 96, FLOOR - 196, n);
      verdict(g, e, n);
    }
    if (view.t < FLEET[0].y + 150) {
      fleet(g, e, n);
      villain(g, e, n);
    }
    mail(g, e, n);
    cheek(g, e);
    g.restore();
    const dawn = still ? 0 : 1 - span(e, 0, 0.7);
    if (dawn > 0) {
      g.fillStyle = `rgba(10,15,16,${dawn})`;
      g.fillRect(0, 0, w, h);
    }
  };
})();

/* ---- the page ---- */
const introWhere = (e) => INTRO.reduce((n, s, i) => (e >= s.at ? i : n), 0);
function introSay(i) {
  if (!intro.speak || !window.speechSynthesis) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(INTRO[i].say);
    u.lang = 'en-IE';
    speechSynthesis.speak(u);
  } catch (e) {}
}
/* the player has left: it counts as seen. Then wherever the page was going next */
function introLeave() {
  if (intro.done) return;
  intro.done = true;
  hush();
  const p = me();
  if (p !== guest && p.intro === 0) {
    p.intro = 1;
    keep();
  }
  menuBack = null;
  const f = intro.then;
  intro.then = null;
  if (f) f();
}
/* what the page shows at this moment: the line, the dots, and what the right-hand button says */
function introShow(i) {
  const last = i === INTRO.length - 1;
  if (intro.shown === i) return;
  intro.shown = i;
  $('#cap').textContent = INTRO[i].say;
  if (!still) $('#cap').animate({ opacity: [0, 1] }, 350); // a new line fades in, as the picture never cuts
  panel.querySelectorAll('.dots i').forEach((d, k) => d.classList.toggle('now', k === i));
  const s = $('#skip'),
    n = $('#next');
  s.textContent = last ? 'Let’s go' : 'Skip';
  s.classList.toggle('go', last);
  if (n) n.hidden = last;
  if (still) $('#step').textContent = `${i + 1} of ${INTRO.length}`;
  introSay(i);
}
function introPage(then) {
  Object.assign(intro, { t0: performance.now(), step: 0, shown: -1, done: false, then });
  page(
    `<div id="intro"><div class="stage"><canvas class="scene" aria-hidden="true"></canvas></div><p id="cap" class="cap" aria-live="polite"></p><div class="dots" aria-hidden="true">${INTRO.map(() => '<i></i>').join('')}</div>${still ? '<p id="step" class="stepno"></p>' : ''}<div class="bar">${window.speechSynthesis ? `<button id="aloud" class="read" aria-pressed="${intro.speak}">${SPEAKER}<span>Read aloud</span></button>` : ''}<span class="gap"></span>${still ? '<button id="next">Next</button>' : ''}<button id="skip">Skip</button></div></div>`,
    (g, w, h) => {
      const n = still ? INTRO[intro.step].at + INTRO[intro.step].rest : (performance.now() - intro.t0) / 1000,
        e = Math.min(INTRO_LEN, n),
        i = still ? intro.step : introWhere(e);
      introShow(i);
      INTRO_ART(g, w, h, e, n);
    },
    null,
  );
  menuBack = introLeave; // no Back here: Skip does that, and Escape presses it
  $('#skip').onclick = () => {
    sfx.tap();
    introLeave();
  };
  if ($('#next'))
    $('#next').onclick = () => {
      sfx.tap();
      intro.step = Math.min(INTRO.length - 1, intro.step + 1);
      $('#skip').focus({ preventScroll: true });
    };
  if ($('#aloud'))
    $('#aloud').onclick = () => {
      intro.speak = !intro.speak;
      $('#aloud').setAttribute('aria-pressed', intro.speak);
      if (intro.speak) introSay(intro.shown);
      else hush();
    };
  if (still)
    panel.onkeydown = (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      intro.step = Math.max(0, Math.min(INTRO.length - 1, intro.step + d));
    };
  keysFor('#skip');
}
/* on to the ship page: first the intro, if this player has not seen it. A save from before there was an intro has no `intro`, and counts as seen */
const toShips = () => (me() !== guest && me().intro === 0 ? introPage(shipPage) : shipPage());
