/* ---------- moving parts ---------- */
let t = 0,
  last = 0,
  mode = 'title',
  keys = {},
  path_ = [],
  goal = null,
  near = null,
  dir = 1,
  ang = 0,
  moving = 0,
  packs = [],
  puffs = [],
  nextPack = 0,
  down = {},
  focus = null,
  bits = [],
  held = null,
  crumbDir = 1,
  night = 0.32,
  pet = { x: 600, y: 640 },
  sec = -1,
  chatH = 0,
  air = [],
  lit = {};
const out = () => S && S.power === 'off',
  /* silent(): who sends and gets nothing but what the mission says, so that its counts are true. 'wan' is everything from outside */
  silent = (d) => !!S && !!mission().silent?.().includes(d);
function step(dt) {
  t += dt;
  if (S && S.phase === 'play' && !S.fixed && (mode === 'play' || mode === 'panel') && S.go) {
    S.time += dt;
    if (save.timer && Math.floor(S.time) !== sec) {
      sec = Math.floor(S.time);
      $('#clock').textContent = mmss(S.time);
    }
    if (out()) S.dark += dt;
  }
  nextPack -= dt;
  if (nextPack < 0 && !out() && !mail && onShip()) {
    nextPack = hub > t ? 1.1 : 0.9;
    if (S) {
      const busy = S.c.victim ? [S.c.victim, S.c.victim] : [],
        d = pick(
          [...IDS, ...IDS, ...busy, 'scanner', 'server', 'helm', 'engine', 'power', 'core', 'ap', 'ap'].filter(
            (d) => awake(d) && !silent(d),
          ),
        ),
        own = S.c.addr[d] === undefined,
        bot = rnd(6), // who on the Wi-Fi it is for: a killbot, or Pip
        n = own ? { scanner: TERM, server: 3, helm: 4, engine: 8, power: 7, core: 6, ap: 101 + bot }[d] : S.c.addr[d],
        to = S.fixed || own ? d : pick(answers(n)),
        way = route3(to);
      if (hub > t)
        for (const k of Object.keys(CABLE).filter((x) => x !== 'book' && !Object.values(VIA).includes(x) && linked(x)))
          packs.push({
            d: 0,
            path: [...UP, ...run(k)],
            gate: 0,
            sw: span(UP),
            to: k,
            lost: false,
            copy: k !== wire(to),
            n,
            meant: k,
            bot,
            air: k === wire(to) && wireless(to) && to,
          });
      else {
        packs.push({ d: 0, ...way, to, lost: to !== d, n, meant: d, bot });
        for (const c of copies(way, wire(to))) packs.push({ d: 0, ...c, lost: false, copy: true, n, meant: c.to, bot });
      }
    }
  }
  if (!out())
    for (const p of packs) {
      p.d += dt * (p.gate && p.d < p.gate ? 300 : 360);
      if (p.sw && p.d >= p.sw && !p.lit) {
        p.lit = 1;
        lit[VIA[wire(p.to)] || wire(p.to)] = t + 0.35; // the socket it leaves the switch by
        if (VIA[wire(p.to)]) lit[wire(p.to)] = t + 0.35;
      }
      if (p.d >= (p.path ? p.len || (p.len = span(p.path)) : LEN[wire(p.to)])) {
        p.end = 1;
        const c = STUFF[p.to],
          by = p.air || (wireless(p.to) && p.to); // the last bit of the way is by radio
        if (by || (p.to === 'ap' && !p.copy)) {
          // the last bit is by radio, and a noisy ship loses some of it on the way (mission().loss)
          if (Math.random() < (S?.phase === 'play' ? mission().loss?.() || 0 : 0)) {
            const x = by ? STUFF[by].x : p.bot < 5 ? STUFF.bots.x + BOTS[p.bot] : pet.x,
              y = by ? STUFF[by].y - 70 : p.bot < 5 ? STUFF.bots.y - 112 : pet.y;
            puffs.push({ x, y, a: 0, bad: 1 });
            p.end = 1;
            continue;
          }
          air.push(by ? { a: 0, to: by } : { a: 0, b: p.bot });
        }
        puffs.push({ x: c.x, y: c.y - 70, a: 0, bad: p.lost, no: p.copy });
        if (p.lost) down[p.meant] = t + 1.1;
      }
    }
  packs = packs.filter((p) => !p.end);
  for (const p of puffs) p.a += dt * 1.5;
  puffs = puffs.filter((p) => p.a < 1);
  for (const a of air) a.a += dt * 1.5;
  air = air.filter((a) => a.a < 1);
  if (mode === 'float') floatStep(dt);
  if (mail) mailStep(dt);
  for (const b of bits) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.vy += 420 * dt;
    b.a -= dt * 0.5;
  }
  bits = bits.filter((b) => b.a > 0);
  const k = STUFF.crumb;
  if (!still && !out() && goal !== 'crumb' && near !== 'crumb' && !(S && mission().places?.crumb)) {
    k.x += crumbDir * 46 * dt;
    if (k.x > 860) crumbDir = -1;
    if (k.x < 240) crumbDir = 1;
  }
  if (mode === 'play' && S) {
    if (said && t - said.at > SAY_FOR) said = null;
    mission().step?.(dt);
    let dx = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0),
      dy = (keys.ArrowDown || keys.s ? 1 : 0) - (keys.ArrowUp || keys.w ? 1 : 0),
      sp = 285 * dt;
    moving = 0;
    if (dx || dy) {
      path_ = [];
      goal = null;
      const l = Math.hypot(dx, dy);
      turn(dx, dy);
      go((dx / l) * sp, (dy / l) * sp);
    } else
      while (path_.length && sp > 0) {
        const p = path_[0],
          l = Math.hypot(p.x - S.x, p.y - S.y);
        if (l <= sp) {
          S.x = p.x;
          S.y = p.y;
          sp -= l;
          path_.shift();
          moving = 1;
        } else {
          const a = (p.x - S.x) / l,
            b = (p.y - S.y) / l;
          S.x += a * sp;
          S.y += b * sp;
          turn(a, b);
          moving = 1;
          sp = 0;
        }
      }
    let bd = 105,
      nn = null;
    for (const id in STUFF) {
      const s = STUFF[id],
        dd =
          Math.hypot(
            Math.max(0, Math.abs(s.x - S.x) - (s.wide || 0)),
            (s.y + (s.kind === 'bot' ? 0 : s.ay || 30) - S.y) * 1.15,
          ) - (id === 'table' ? 45 : 0);
      if (dd < bd && !(id === 'breaker' && !out())) {
        bd = dd;
        nn = id;
      }
    }
    if (goal && !path_.length) {
      const a = goal;
      goal = null;
      if (Math.hypot(Math.max(0, Math.abs(STUFF[a].x - S.x) - (STUFF[a].wide || 0)), STUFF[a].y - S.y) < 190) {
        near = a;
        use(a);
      }
    }
    if (nn !== near) {
      near = nn;
      useBtn();
    }
  } else moving = 0;
  if (S) {
    const e = still ? 1 : 1 - Math.exp(-dt * 4);
    pet.x += (S.x - dir * 44 - pet.x) * e;
    pet.y += (S.y - (S.phase === 'play' && mission().grounded?.() ? 22 : 96) - pet.y) * e; // Pip is on the Wi-Fi, and drops when it goes
  }
  if (S) meter();
  const want =
    !S || mode === 'title'
      ? 0.4
      : mode === 'float'
        ? 0.08
        : S.unlit // every light on board is off, and the network is not
          ? 0.84
          : S.fixed || mail
            ? 0.06
            : out()
              ? 0.965
              : (mission().night ?? 0.3);
  night += (want - night) * (still ? 1 : 1 - Math.exp(-dt * (out() ? 14 : 3)));
  const fx = focus ? focus.x : S && mode !== 'title' ? S.x : MID.x,
    fy = focus ? focus.y : S && mode !== 'title' ? S.y - 30 : MID.y,
    e = still ? 1 : 1 - Math.exp(-dt * 5);
  if (here.view || (mail && still && !mail.done)) {
    const under = Math.min(vh * 0.4, $('#job').getBoundingClientRect().bottom + 8),
      [s, x, y] = here.view ? whole() : whole(area(), 0, under); // the whole ship, for a message that does not move
    sc += (s - sc) * e;
    cam.x += (x - cam.x) * e;
    cam.y += (y - cam.y) * e;
    return;
  }
  if (mode === 'float') {
    cam.x += (fx - cam.x) * e;
    cam.y += (fy - cam.y) * e;
    return;
  }
  const [x0, y0, x1, y1] = area();
  cam.x += (hold(fx, vw / sc, x0, x1, chatPad() / sc) - cam.x) * e;
  cam.y +=
    (hold(
      fy,
      vh / sc,
      y0,
      y1,
      vw <= 620 && !chat.hidden ? (chatH + 100) / sc : 0,
      S && mode !== 'title'
        ? (vw > 620 && vw < 1100 && !chat.hidden && !chat.classList.contains('shut')
            ? Math.max(130, chatH + 14)
            : 130) / sc
        : 0,
    ) -
      cam.y) *
    e;
}
function turn(a, b) {
  if (Math.abs(a) > 0.2) dir = Math.sign(a);
  let d = Math.atan2(b, a) - ang;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  ang += d * 0.2;
}
const area = () =>
  (typeof here.bounds === 'function' ? here.bounds() : here.bounds) || [SHIP.x0, SHIP.y0, SHIP.x1, SHIP.y1]; // the camera never leaves this
const chatPad = () => (chat.hidden || vw <= 620 || chat.classList.contains('shut') ? 0 : 340); // how much of the right-hand side the chat covers
const hold = (v, view, min, max, pad = 0, head = 0) => {
  const lo = min + view / 2 - 60 - head,
    hi = max + 60 + pad - view / 2;
  return hi < lo ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, v));
}; // pad: room for the chat window
const slip = (ok, v) => {
  for (let d = 4; d <= 44; d += 4) for (const s of [1, -1]) if (ok(s * d)) return s * Math.min(d, v);
  return 0;
}; // slide round a door frame instead of sticking to it
function go(a, b) {
  const x = S.x,
    y = S.y,
    v = Math.hypot(a, b);
  if (free(x + a, y)) S.x += a;
  else if (a && Math.abs(b) < 0.1) {
    const m = slip((d) => free(x, y + d) && free(x + a, y + d), v);
    if (free(x, y + m)) S.y += m;
  }
  if (free(S.x, S.y + b)) S.y += b;
  else if (b && Math.abs(a) < 0.1) {
    const m = slip((d) => free(S.x + d, y) && free(S.x + d, y + b), v);
    if (free(S.x + m, y)) S.x += m;
  }
  if (S.x !== x || S.y !== y) moving = 1;
}
/* the little sign beside anything on the Wi-Fi: a dot and two waves, or crossed out if it is cut off */
function wifiSign(g, x, y, on) {
  const hue = on ? '#6fe3ff' : '#8b9a92';
  C(g, x, y, 17, '#141b19', 2.5, hue);
  C(g, x, y + 7, 2.8, hue, 0);
  P(
    g,
    `M${x - 5} ${y + 1}Q${x} ${y - 4} ${x + 5} ${y + 1}M${x - 10} ${y - 4}Q${x} ${y - 13} ${x + 10} ${y - 4}`,
    null,
    3,
    hue,
  );
  if (!on) P(g, `M${x - 11} ${y + 11}L${x + 11} ${y - 11}`, null, 3.5, '#ff5a3c');
}
/* a name over a thing. `sub` is a smaller line under it, and the name moves up to make room */
function pill(s, x, y, hot, sub) {
  g.font = '600 16px "Chakra Petch","Trebuchet MS",sans-serif';
  let w = g.measureText(s).width + 20;
  if (sub) {
    g.font = '600 12px "Chakra Petch","Trebuchet MS",sans-serif';
    w = Math.max(w, g.measureText(sub).width + 20);
    y -= 8;
  }
  R(g, x - w / 2, y - 13, w, sub ? 40 : 26, 5, hot ? '#f5a92f' : '#141b19ee', 2, hot ? INK : '#7c8b80');
  T(g, s, x, y + 1, 16, hot ? '#1a1405' : '#eef2e6');
  if (sub) T(g, sub, x, y + 17, 12, hot ? '#1a1405' : '#b9c7bd');
}
const TALL = {
  tv: 126,
  console: 80,
  laptop: 112,
  fridge: 152,
  router: 164,
  book: 118,
  scanner: 114,
  plates: 98,
  table: 92,
  juno: 142,
  spool: 112,
  ledger: 132,
  latch: 128,
  beacon: 152,
  crumb: 90,
  breaker: 88,
  engine: 190,
  power: 92,
  hub: 60,
  modem: 96,
  server: 160,
  core: 132,
  helm: 206,
  chair: 92,
  ap: 104,
  bots: 146,
  airlock: 80,
  dock: 80,
  pilot: 114,
  cargo: 114,
  hatch: 66,
  workbench: 90,
  bbpost: 60,
  pegboard: 134,
  bin: 52,
  kettle: 72,
  fuel: 240,
  rack1: 232,
  rack2: 232,
  rack3: 232,
  rack4: 232,
  reels: 56,
  charger: 92,
  lost: 72,
  box: 120,
  desk: 64,
  crouter: 120,
  cmodem: 100,
  autopilot: 128,
  chelm: 180,
  cchair: 92,
  kbots: 140,
  seal: 78,
  mini: 100,
  micro: 132,
};
/* These are drawn a little small, so that there is room round them to see the cables and walk. Their place on the floor is the same */
const SMALL = 0.84,
  LITTLE = new Set([
    'tv',
    'console',
    'laptop',
    'fridge',
    'router',
    'book',
    'scanner',
    'modem',
    'table',
    'server',
    'core',
    'chair',
    'ap',
    ...Object.keys(CREW),
  ]);
for (const id of LITTLE) TALL[id] *= SMALL;
function glow(x, y, r, a) {
  const q = lg.createRadialGradient(x, y, 0, x, y, r);
  q.addColorStop(0, `rgba(0,0,0,${a})`);
  q.addColorStop(0.55, `rgba(0,0,0,${a * 0.6})`);
  q.addColorStop(1, 'rgba(0,0,0,0)');
  lg.fillStyle = q;
  lg.beginPath();
  lg.arc(x, y, r, 0, 7);
  lg.fill();
}
function lights(ox, oy) {
  // darkness with pools of light cut out of it, painted at quarter size
  if (night < 0.08) return;
  const k = sc / 4;
  lg.setTransform(1, 0, 0, 1, 0, 0);
  lg.globalCompositeOperation = 'source-over';
  lg.clearRect(0, 0, lc.width, lc.height);
  lg.fillStyle = `rgba(3,8,10,${night})`;
  lg.fillRect(0, 0, lc.width, lc.height);
  lg.globalCompositeOperation = 'destination-out';
  lg.setTransform(k, 0, 0, k, ox * k, oy * k);
  if (S && mode !== 'title') {
    glow(S.x, S.y - 40, out() ? 125 : 230, 0.95);
    const R_ = out() ? 430 : 330,
      q = lg.createRadialGradient(S.x, S.y - 40, 20, S.x, S.y - 40, R_);
    q.addColorStop(0, 'rgba(0,0,0,.95)');
    q.addColorStop(0.6, 'rgba(0,0,0,.7)');
    q.addColorStop(1, 'rgba(0,0,0,0)');
    lg.fillStyle = q;
    lg.beginPath();
    lg.moveTo(S.x, S.y - 40);
    lg.arc(S.x, S.y - 40, R_, ang - 0.42, ang + 0.42);
    lg.fill();
  }
  if (onShip()) for (const y of DRIVES) glow(DRIVE_X - 150, y, 240, 0.9);
  if (!out()) {
    if (S?.unlit) {
      // what has power has a little light of its own, and the squad have torches
      for (const id in STUFF)
        if (STUFF[id].kind === 'bot') glow(STUFF[id].x, STUFF[id].y - 50, 130, 0.8);
        else if (id !== 'breaker' && linked(id)) glow(STUFF[id].x, STUFF[id].y - 40, 80, 0.6);
      lg.fillStyle = 'rgba(0,0,0,.95)';
      for (const q of ROOMS.filter((r) => S.bright?.includes(r.n))) {
        lg.beginPath();
        q.poly ? q.poly.forEach(([x, y]) => lg.lineTo(x, y)) : lg.rect(q.x - 10, q.y - 40, q.w + 20, q.h + 50);
        lg.fill();
      }
    } else
      for (const id in STUFF)
        if (id !== 'breaker')
          glow(
            STUFF[id].x,
            STUFF[id].y - 50,
            id === 'table' ? 230 : id === 'bots' ? 300 : id === 'helm' ? 220 : 150,
            0.75,
          );
    for (const p of packs) {
      const [x, y] = along(p.path || p.to, p.d);
      glow(x, y, 60, 0.7);
    }
    if (mail) glow(...along(mail.path, mail.d), 190, 0.9);
  } else glow(STUFF.breaker.x, STUFF.breaker.y - 44, 95, 0.5 + 0.35 * Math.sin(t * 6));
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.imageSmoothingEnabled = true;
  g.drawImage(lc, 0, 0, cv.width, cv.height);
  if (S && hacked() && !S.fixed && mode !== 'title') {
    const a = out() ? 0.1 : 0.05;
    g.fillStyle = `rgba(255,60,30,${still ? a * 0.5 : a * (0.5 + 0.5 * Math.sin(t * 3))})`;
    g.fillRect(0, 0, cv.width, cv.height);
  }
}
function draw() {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#0a0f10';
  g.fillRect(0, 0, cv.width, cv.height);
  const k = sc * dpr,
    ox = vw / 2 / sc - cam.x,
    oy = vh / 2 / sc - cam.y,
    tf = () => g.setTransform(k, 0, 0, k, ox * k, oy * k);
  tf();
  sky(g, -ox, -oy, vw / sc - ox, vh / sc - oy);
  g.drawImage(bg, BG.x, BG.y, BG.w, BG.h);
  if (onShip()) ions(g);
  signs(g);
  showCables(g);
  if (onShip()) slideDoors(g, frameDt);
  if (onShip()) shuttle(g);
  here.behind?.(g);
  if (S && S.wan !== false && !mission().cut?.() && !out()) {
    // cut(): nothing goes along the line outside
    g.setLineDash([10, 12]);
    g.lineDashOffset = still ? 0 : t * 40;
    P(g, 'M1664 -145L1938 -186', null, 3, '#5cc8f288');
    g.setLineDash([]);
  }
  if (!out())
    for (const p of packs) {
      const [x, y] = along(p.path || p.to, p.d),
        w = p.gate && p.d < p.gate;
      g.globalCompositeOperation = 'lighter';
      C(g, x, y, 20, w ? '#2aa8ff3a' : '#ff9b2a3a', 0);
      g.globalCompositeOperation = 'source-over';
      const hue = w ? '#5cc8f2' : p.copy ? '#8b9a92' : '#f5a92f';
      if (taught('packet')) {
        P(g, `M${x - 15} ${y}l6 -9h18l6 9l-6 9h-18z`, hue, 3);
        T(g, w ? 'WAN' : p.n, x, y + 1, w ? 11 : 13, '#1a1405');
      } else envelope(g, x, y, 1, hue);
    }
  const L = DECOR.map((d) => ({ y: d.y, f: () => d.d(g) }));
  here.among?.(L);
  if (S) mission().among?.(L);
  for (const id in STUFF) {
    const s = STUFF[id];
    if (!onShip() && !placed[id] && s.kind !== 'bot') continue; // the big ship's things are not in the room, even where the camera reaches them
    L.push({
      y: s.y,
      f() {
        g.translate(s.x, s.y);
        if (id === near && mode === 'play') C(g, 0, 0, (s.hw || 36) + 22, '#f5a92f44', 3, '#ffd257', 22);
        if (LITTLE.has(id)) g.scale(SMALL, SMALL);
        if (s.kind === 'bot') {
          if (id === 'crumb' && crumbDir < 0) g.scale(-1, 1);
          if (said?.id === id && !still)
            g.translate(0, -Math.abs(Math.sin((t - said.at) * 7)) * 16 * Math.max(0, 1 - (t - said.at) / 1.3));
          crew(g, id, t);
        } else if (id === 'table') table(g, t);
        else {
          if (id !== 'breaker' && !s.flat) C(g, 0, 2, s.hw + 10, '#0005', 0, INK, 12);
          const alone = id === 'laptop' && !linked(id) && !out(); // a laptop has a battery, so it stays awake unplugged
          GEAR[id](g, t, {
            down: (down[id] || 0) > t || out() || (!linked(id) && !alone),
            off: out(),
            alone,
            nap: S?.nap === id,
            gone: S?.carry === id,
            plugs: id === 'laptop' && S?.plugs,
          });
        }
      },
    });
  }
  if (S && mode === 'float') {
    if (F.who === 'pip')
      L.push({
        y: S.y,
        f() {
          g.translate(S.x, S.y);
          operator(g, { t, color: COLORS[me().color][1], gear: me().gear, dir: 1 });
        },
      });
  } else if (S && mode !== 'title')
    L.push(
      {
        y: S.y,
        f() {
          g.translate(S.x, S.y);
          g.scale(SMALL, SMALL);
          operator(g, { t, color: COLORS[me().color][1], gear: me().gear, dir, move: moving, carry: S.carry });
        },
      },
      {
        y: S.y + 1,
        f() {
          g.translate(pet.x, pet.y + (still ? 0 : Math.sin(t * 3) * 4));
          g.scale(SMALL, SMALL);
          drone(g, { t, color: COLORS[me().color][1], dir, near: near && !S.seen[near] });
        },
      },
    );
  if (mail) mailDraw(L);
  L.sort((a, b) => a.y - b.y);
  for (const o of L) {
    g.save();
    o.f();
    g.restore();
  }
  for (const p of puffs) {
    g.globalAlpha = 1 - p.a;
    C(g, p.x, p.y, 16 + p.a * 34, null, 5, p.bad ? '#ff4b33' : p.no ? '#8b9a92' : '#7fd08a');
    if (p.no) T(g, 'not mine', p.x, p.y - p.a * 20, 18, '#dfe6da');
    if (p.bad) T(g, '!', p.x, p.y - p.a * 20, 36, '#ff4b33');
    g.globalAlpha = 1;
  }
  for (const a of air) {
    const [x0, y0] = aerial(),
      x1 = a.to ? STUFF[a.to].x : a.b < 5 ? STUFF.bots.x + BOTS[a.b] : S ? pet.x : x0,
      y1 = a.to ? STUFF[a.to].y - 60 : a.b < 5 || !S ? STUFF.bots.y - 112 : pet.y,
      x = x0 + (x1 - x0) * a.a,
      y = y0 + (y1 - y0) * a.a;
    g.globalAlpha = 1 - a.a * 0.5;
    C(g, x0, y0, 20 + a.a * 190, null, 3, '#6fe3ff');
    C(g, x, y, 8, '#6fe3ff', 3);
    g.globalAlpha = 1;
  }
  if (S && mode !== 'title') waves(g);
  if (mode === 'float') floatDraw();
  lights(ox, oy);
  tf();
  if (S && mode !== 'title') mission().over?.(g); // what a mission draws on top of the dark
  if (out())
    for (const b of BOTS) {
      const x = STUFF.bots.x + b + (still ? 0 : Math.sin(t * 1.6 + b * 0.007) * 11);
      led(g, x, STUFF.bots.y - 104, 12, 6, '#ff3b20');
    }
  if (S && mode !== 'title')
    for (const id in STUFF) {
      const s = STUFF[id],
        y = s.y - TALL[id] - 10,
        off = out();
      if (mode === 'float') break;
      if (!onShip() && !placed[id] && s.kind !== 'bot') continue; // nor are their names
      if ((wireless(id) || id === 'bots' || s.aired) && !off && taught('wifi'))
        wifiSign(
          g,
          s.x + (s.hw || 36) * (id === 'bots' || s.aired ? 1 : SMALL) + 20,
          s.y - TALL[id] * 0.62,
          linked(id) && radio().on(),
        );
      if ((off && id !== 'breaker' && id !== near) || (id === 'breaker' && !off)) continue;
      const name = mission().label?.(id) || (taught(id) && cap(s.name)),
        here = id === near && mode === 'play', // offer() has this one
        lab = name && !here && (s.kind !== 'bot' || id === near);
      if (lab) pill(id === 'table' && ready() ? 'Call the debrief' : name, s.x, y, id === near, s.sub?.());
      if (here) continue;
      if (off ? id === 'breaker' : id === 'table' ? ready() && !S.fixed : todoMark(id)) {
        const b = still ? 0 : Math.sin(t * 4 + s.x) * 4,
          yy = y - (lab ? 32 : 8) + b;
        P(g, `M${s.x} ${yy - 15}l14 15l-14 15l-14 -15z`, '#e5482f', 3);
        T(g, '!', s.x, yy + 1, 19, '#fff');
      }
    }
  for (const b of bits) {
    g.globalAlpha = Math.min(1, b.a * 2);
    g.fillStyle = b.c;
    g.fillRect(b.x, b.y, 9, 4);
  }
  g.globalAlpha = 1;
  if (mail) mailMark();
  if (said) {
    const s = STUFF[said.id];
    bubble(s.x, here.under ? s.y + 10 : s.y - TALL[said.id] - 8, said.lines, here.under);
  }
  guide();
  offer();
  areaHelp();
}
let frameDt = 0;
function frame(now) {
  const dt = (frameDt = Math.min(0.05, (now - last) / 1000 || 0));
  last = now;
  step(dt);
  draw();
  requestAnimationFrame(frame);
}
