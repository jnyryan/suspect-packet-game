/* ---------- the intro: about 30 seconds that say who Patch is and what the game is about ----------
   Six scenes, each with one line on the screen: the words are the narration. It plays once for each player, after Begin on the New game page
   (`intro: 0` in a new save means "not seen yet"; a save without the field has seen it), and again from "Watch the story" on the start page.
   Skip, Escape, and "Let's go" at the end all leave it. With reduced motion it is six still pictures that the player steps through. Drawn on
   Canvas 2D with the game's own pieces: operator(), crew(), the roofs of the three ships (hullIn) and the mask. docs/levels.md, “The intro” */

/* the six scenes: when each starts (seconds), the line, and how far in the still picture is drawn (`rest`, seconds) */
const INTRO = [
  { at: 0, say: 'This is Patch.', rest: 4 },
  { at: 5, say: 'He fixes things with his old friend Spool.', rest: 3 },
  { at: 10, say: 'Ships talk to each other along cables.', rest: 2.4 },
  { at: 16, say: 'A shuttle, a cargo ship, a big cruiser.', rest: 2.5 },
  { at: 21, say: 'Meet Null. A hacker, far away, who likes to break things.', rest: 4.2 },
  { at: 26, say: 'Fix the ships. Learn how the internet works. Stop Null.', rest: 2 },
];
const INTRO_LEN = 30; // after this the last picture waits for the button
const intro = { t0: 0, step: 0, shown: -1, speak: false, done: false, then: null };

/* a held spanner, for the last scene: drawn from Patch's hands, in the same place as a carried laptop */
CARRY.spanner = (g, t) => {
  const glow = still ? 0.5 : 0.5 + Math.sin(t * 6) * 0.3;
  g.save();
  g.translate(4, -2); // a little smaller, so that it stays inside what a carried thing may fill
  g.scale(0.8, 0.8);
  g.translate(-4, 2);
  C(g, 38, -50, 26, `rgba(255,223,138,${0.25 * glow})`, 0);
  P(g, 'M4 -2L34 -46', null, 14);
  P(g, 'M4 -2L34 -46', null, 8, '#cdd8d0');
  P(g, 'M26 -58Q26 -72 36 -70L33 -62L39 -56L47 -58Q52 -48 42 -40Q34 -38 28 -46Z', '#cdd8d0', 4);
  C(g, 6, 1, 6, DARK, 3);
  g.restore();
};

/* what is drawn: each scene is a function of its own seconds `u`, in a stage that is 640 wide and 560 high at the least, with 0 across the
   middle and the floor at 440. A tall or wide screen shows more of the room, never a bigger or smaller Patch */
const INTRO_ART = (() => {
  const FLOOR = 440,
    ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)),
    mine = () => ({ ...looks(me()), t: 0 }),
    font = (px, mono) =>
      `${mono ? '600' : '700'} ${px}px ${mono ? "'JetBrains Mono', monospace" : "'Chakra Petch', sans-serif"}`;
  const body = (g, x, y, k, o) => {
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    operator(g, { ...mine(), dir: 1, ...o });
    g.restore();
  };
  const pip = (g, x, y, e) => {
    g.save();
    g.translate(x, y + (still ? 0 : Math.sin(e * 2.4) * 6));
    g.scale(1.1, 1.1);
    drone(g, { t: e, color: COLORS[me().color][1], dir: 1 });
    g.restore();
  };
  /* the depot: a wall of panels, a window on to the stars and Earth, and the floor */
  const depot = (g, vis, e) => {
    const L = vis + 120;
    g.fillStyle = '#2b3531';
    g.fillRect(-L, -700, 2 * L, 1400);
    for (let x = -L - 56; x < L; x += 112)
      R(g, x, -700, 108, FLOOR + 706, 4, Math.round(x / 112) % 2 ? '#46524c' : '#4c5952', 4, '#0005');
    R(g, -250, 40, 500, 210, 22, '#8b9a92', 8);
    R(g, -228, 62, 456, 166, 10, '#0a0f10', 8);
    g.save();
    g.beginPath();
    g.rect(-224, 66, 448, 158);
    g.clip();
    g.translate(-224, 66);
    fewStars(g, 448, 158, 38);
    bigEarth(g, 330, 190, 110);
    g.restore();
    hazard(g, -250, FLOOR - 14, 500, 14);
    g.fillStyle = '#59665f';
    g.fillRect(-L, FLOOR, 2 * L, 700);
    P(g, `M${-L} ${FLOOR}H${L}`, null, 7);
  };
  /* ---- 1: Patch rolls in ---- */
  const first = (g, u, vis) => {
    depot(g, vis, u);
    const x = still ? -10 : -vis - 140 + (vis + 130) * ease(u / 3.4);
    body(g, x, FLOOR, 1.5, { t: u, move: !still && u < 3.4 });
    pip(g, x - 84, FLOOR - 190, u);
  };
  /* ---- 2: Spool waves from the workshop, and Patch waves back ---- */
  const second = (g, u, vis) => {
    depot(g, vis, u);
    R(g, 118, 258, 164, 34, 6, '#e8822e', 4);
    g.fillStyle = INK;
    g.font = font(22);
    g.textAlign = 'center';
    g.fillText('WORKSHOP', 200, 283);
    R(g, 330, FLOOR - 78, 130, 78, 4, '#6a756c', 4); // a bench, with a few tools on it
    P(g, 'M352 362l26 -22M392 362v-26M420 362l20 -18', null, 5, '#cdd8d0');
    const sw = still ? 8 : Math.sin(u * 9) * 12,
      sx = 200;
    g.save();
    g.translate(sx, FLOOR);
    g.scale(1.4, 1.4);
    crew(g, 'spool', u);
    P(g, `M-47 -62Q-60 -80 ${-60 + sw * 0.4} -96`, null, 11);
    P(g, `M-47 -62Q-60 -80 ${-60 + sw * 0.4} -96`, null, 5, STEEL);
    C(g, -60 + sw * 0.4, -100, 6.5, '#f5a92f', 3);
    g.restore();
    const px = -150,
      pw = still ? 6 : Math.sin(u * 9 + 1) * 10;
    g.save();
    g.translate(px, FLOOR);
    g.scale(1.5, 1.5);
    operator(g, { ...mine(), dir: 1, t: u });
    P(g, `M20 -62Q32 -84 ${38 + pw * 0.4} -104`, null, 12); // the arm that waves
    P(g, `M20 -62Q32 -84 ${38 + pw * 0.4} -104`, null, 6, COLORS[me().color][1]);
    C(g, 38 + pw * 0.4, -107, 6, DARK, 3);
    g.restore();
    pip(g, px - 70, FLOOR - 190, u);
  };
  /* the cable between two things, as points: a smooth line from the laptop to the box */
  const wire = (a, b) => {
    const pts = [],
      n = 40;
    for (let i = 0; i <= n; i++) {
      const k = i / n,
        sag = Math.sin(k * Math.PI) * 54;
      pts.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + sag]);
    }
    return pts;
  };
  const along = (pts, k) => {
    const f = Math.max(0, Math.min(0.999, k)) * (pts.length - 1),
      i = Math.floor(f),
      r = f - i;
    return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * r, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * r];
  };
  const stroke = (g, pts, w, col) => {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.lineWidth = w;
    g.strokeStyle = col;
    g.stroke();
  };
  const envelope = (g, x, y, k = 1) => {
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    C(g, 0, 0, 30, '#ffdf8a33', 0);
    R(g, -16, -11, 32, 22, 3, '#ffe9a8', 3);
    P(g, 'M-15 -9L0 3L15 -9', null, 3);
    g.restore();
  };
  /* ---- 3: a message runs along a cable ---- */
  const third = (g, u, vis) => {
    g.fillStyle = '#101a18';
    g.fillRect(-vis - 100, -700, 2 * vis + 200, 1500);
    g.strokeStyle = '#1c2a26';
    g.lineWidth = 2;
    for (let x = -Math.ceil((vis + 100) / 60) * 60; x < vis + 100; x += 60) P(g, `M${x} -700V900`, null, 2, '#1c2a26');
    g.fillStyle = '#59665f';
    g.fillRect(-vis - 100, FLOOR, 2 * vis + 200, 700);
    P(g, `M${-vis - 100} ${FLOOR}H${vis + 100}`, null, 6);
    const A = [-175, FLOOR - 70],
      B = [175, FLOOR - 70],
      pts = wire(A, B);
    stroke(g, pts, 14, INK);
    stroke(g, pts, 7, '#5cc8f2');
    const k = still ? 0.5 : ((u - 0.5) / 2.3) % 1,
      sent = still || u > 0.5,
      arrive = !still && sent && k > 0.88;
    if (sent && !still) for (let i = 1; i < 5; i++) C(g, ...along(pts, k - i * 0.05), 5 - i * 0.7, '#ffdf8a', 0);
    g.save();
    g.translate(-235, FLOOR);
    g.scale(1.6, 1.6);
    GEAR.laptop(g, u, {});
    g.restore();
    g.save();
    g.translate(235, FLOOR);
    g.scale(1.2, 1.2);
    GEAR.router(g, u, {});
    g.restore();
    if (sent) envelope(g, ...along(pts, k), 1 + (still ? 0.1 : Math.sin(u * 10) * 0.05));
    if (arrive || still) {
      C(g, 235, FLOOR - 110, 38, '#8ff0a022', 3, '#8ff0a0');
      P(g, 'M221 ' + (FLOOR - 112) + 'l10 11l18 -22', null, 6, '#8ff0a0');
    }
  };
  /* ---- 4: the three ships glide past ---- */
  const SHIP = [
    ['Shuttle', 300, 190],
    ['Cargo ship', 420, 240],
    ['Star Cruiser', 560, 340],
  ];
  const fourth = (g, u, vis) => {
    g.fillStyle = '#0a0f10';
    g.fillRect(-vis - 100, -700, 2 * vis + 200, 1500);
    const W = 2 * vis + 300;
    for (let i = 0; i < 70; i++) {
      const sp = 1 + (i % 3) * 0.7,
        x = ((((i * 397.3 - (still ? 0 : u * 38 * sp)) % W) + W) % W) - W / 2;
      star(g, x, (i * 211.7) % 560, ((i * 7) % 10) / 10, ((i * 13) % 100) / 100);
    }
    const go = still ? 0 : ease(u / 5) * 2.5 - 0.25;
    SHIP.forEach(([name, w, h], i) => {
      const k = still ? 0.4 : 1,
        x = still ? [-200, -25, 145][i] : 560 * (i - go);
      if (Math.abs(x) > vis + w) return;
      hullIn(g, i, x - (w * k) / 2, 240 - (h * k) / 2, w * k, h * k, 1);
      g.fillStyle = '#cfe1d6';
      g.font = font(still ? 17 : 22);
      g.textAlign = 'center';
      g.fillText(name, x, 240 + (h * k) / 2 + 30);
    });
  };
  /* ---- 5: Null, far off, sends a cheeky message, and the lights flicker ---- */
  const LINE = 'hello, patch. lights out?';
  const fifth = (g, u, vis) => {
    depot(g, vis, u);
    const A = [-30, FLOOR - 50],
      B = [215, FLOOR - 50],
      pts = wire(A, B),
      off = u > (still ? 0 : 3.3),
      flick = still ? 0.5 : u < 2.6 ? 0 : u < 3.4 ? (Math.floor(u * 9) % 2 ? 0.7 : 0.05) : 0.5;
    body(g, -150, FLOOR, 1.5, { t: u });
    pip(g, -230, FLOOR - 190, u);
    g.save();
    g.translate(A[0] - 6, FLOOR);
    g.scale(0.9, 0.9);
    GEAR.laptop(g, u, {});
    g.restore();
    g.save();
    g.translate(B[0] + 4, FLOOR);
    g.scale(0.9, 0.9);
    GEAR.router(g, u, {});
    g.restore();
    stroke(g, pts, 12, INK);
    stroke(g, pts, 6, off ? '#4a5552' : '#5cc8f2');
    if (off) {
      const [mx, my] = along(pts, 0.5);
      C(g, mx, my, 15, '#ff5a3c', 3);
      P(g, `M${mx - 6} ${my - 6}l12 12m0 -12l-12 12`, null, 4, '#fff');
    } else C(g, ...along(pts, 0.5), 7, '#8ff0a0', 2);
    g.fillStyle = `rgba(4,8,12,${flick})`;
    g.fillRect(-vis - 100, -700, 2 * vis + 200, 1500);
    /* Null: far away, a dim round window with the mask in it, and a dashed line of signal coming down */
    const nx = Math.min(vis - 60, 230),
      ny = 118,
      show = still ? 1 : ease((u - 0.2) / 1);
    g.globalAlpha = show;
    C(g, nx, ny, 62, '#150b13', 4, '#ff4f8b55');
    C(g, nx, ny, 62, 'rgba(255,79,139,.08)', 0);
    mask(g, nx, ny, 30);
    g.setLineDash([8, 10]);
    g.lineDashOffset = still ? 0 : -u * 30;
    P(g, `M${nx - 20} ${ny + 60}Q${nx - 60} 300 ${B[0]} ${B[1] - 120}`, null, 3, '#ff4f8b99');
    g.setLineDash([]);
    g.font = font(15, true);
    const said = still ? LINE : LINE.slice(0, Math.max(0, Math.floor((u - 1) * 16))),
      bw = 262,
      bx = Math.max(-vis + 14, nx - bw - 52);
    if (said) {
      R(g, bx, ny + 20, bw, 46, 12, '#1d0f17', 3, '#ff4f8b');
      g.fillStyle = '#ffc2d6';
      g.textAlign = 'left';
      g.fillText(said, bx + 14, ny + 49);
    }
    g.globalAlpha = 1;
  };
  /* ---- 6: Patch holds up a tool, and the link lights up ---- */
  const sixth = (g, u, vis) => {
    depot(g, vis, u);
    const A = [-30, FLOOR - 50],
      B = [215, FLOOR - 50],
      pts = wire(A, B),
      lit = still ? 1 : ease((u - 0.6) / 0.6);
    g.save();
    g.translate(A[0] - 6, FLOOR);
    g.scale(0.9, 0.9);
    GEAR.laptop(g, u, {});
    g.restore();
    g.save();
    g.translate(B[0] + 4, FLOOR);
    g.scale(0.9, 0.9);
    GEAR.router(g, u, {});
    g.restore();
    stroke(g, pts, 12, INK);
    stroke(g, pts, 6, lit > 0.5 ? '#5cc8f2' : '#4a5552');
    if (lit > 0.5) {
      stroke(g, pts, 14, 'rgba(92,200,242,.25)');
      const [mx, my] = along(pts, 0.5);
      C(g, mx, my, 15, '#8ff0a0', 3);
      P(g, `M${mx - 7} ${my}l5 6l10 -12`, null, 4, INK);
      if (!still)
        for (let i = 0; i < 6; i++)
          star(g, mx + Math.cos(i + u * 3) * (24 + lit * 14), my + Math.sin(i * 2 + u * 3) * (20 + lit * 10), 0.8, 0.9);
    }
    body(g, -150, FLOOR, 1.5, { t: u, carry: 'spanner' });
    pip(g, -230, FLOOR - 190, u);
    g.globalAlpha = 0.4;
    mask(g, Math.min(vis - 60, 230), 80, 16);
    g.globalAlpha = 1;
  };
  const SCENES = [first, second, third, fourth, fifth, sixth];
  /* one frame: the stage is centred, and as big as the screen allows, but never so big that less than 640 across shows */
  return (g, w, h, i, u) => {
    const s = Math.min(h / 560, w / 640),
      vis = w / 2 / s;
    g.fillStyle = '#0a0f10';
    g.fillRect(0, 0, w, h);
    g.save();
    g.translate(w / 2, h / 2 - 280 * s);
    g.scale(s, s);
    g.textBaseline = 'alphabetic';
    SCENES[i](g, u, vis);
    g.restore();
  };
})();

/* ---- the page ---- */
const introIcon = (on) =>
  `<svg class="spk" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/>${on ? '<path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12"/>' : '<path d="M15.5 9l5 6m0-6l-5 6"/>'}</svg>`;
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
    `<div id="intro"><div class="stage"><canvas class="scene" aria-hidden="true"></canvas></div><p id="cap" class="cap" aria-live="polite"></p><div class="dots" aria-hidden="true">${INTRO.map(() => '<i></i>').join('')}</div>${still ? '<p id="step" class="stepno"></p>' : ''}<div class="bar">${window.speechSynthesis ? `<button id="aloud" aria-pressed="${intro.speak}">${introIcon(intro.speak)}Read aloud</button>` : ''}<span class="gap"></span>${still ? '<button id="next">Next</button>' : ''}<button id="skip">Skip</button></div></div>`,
    (g, w, h) => {
      const e = still
          ? INTRO[intro.step].at + INTRO[intro.step].rest
          : Math.min(INTRO_LEN, (performance.now() - intro.t0) / 1000),
        i = still ? intro.step : introWhere(e);
      introShow(i);
      INTRO_ART(g, w, h, i, still ? INTRO[i].rest : e - INTRO[i].at);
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
      $('#aloud').innerHTML = introIcon(intro.speak) + 'Read aloud';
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
