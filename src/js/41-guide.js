/* ---------- pointing things out: what is in reach, the arrow, one message to watch, and a speech bubble ---------- */
const toScreen = (x, y) => [(x - cam.x) * sc + vw / 2, (y - cam.y) * sc + vh / 2];
/* What you can do with the thing in reach, right over the thing: the key to press, or a dot to tap, and what it does.
   The words are the action button's, and it can be pressed in the same way */
const fingers = matchMedia('(hover: none)');
/* what a thing is, in a few words, under its button: nobody should have to know already */
const WHATIS = {
  plates: 'All the cables meet here',
  doorbtn: 'Opens the big hangar door',
  mini: 'More sockets for the rec deck',
  router: 'The way in and out of the ship',
  modem: 'Talks to Earth',
  ap: 'Makes the Wi-Fi',
  book: 'Who has which address',
  scanner: 'Type commands here',
  server: 'The computer Vega runs on',
  hub: 'Copies everything to everybody on it',
  power: 'Turns the lights on and off',
  engine: 'Makes the light the engines use',
  core: 'The ship’s AI',
};
let hint = null; // { id, at, box }, where box is its place on the screen
function offer() {
  if (!S || mode !== 'play' || !near) {
    hint = null;
    return;
  }
  if (hint?.id !== near) hint = { id: near, at: t };
  const text = $('#use').textContent,
    s = STUFF[near],
    wide = s.wide || 0,
    [sx, sy] = toScreen(Math.max(s.x - wide, Math.min(s.x + wide, S.x)), s.y - TALL[near]), // the part nearest the player
    about =
      near === 'router' && taught('wan')
        ? 'Joins the ship (LAN) to the outside (WAN)'
        : WHATIS[near] && taught(near)
          ? WHATIS[near]
          : '',
    h = about ? 64 : 46,
    mid = about ? 41 : 23; // how far up the words on the button are
  g.save();
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.font = '600 19px "Chakra Petch","Trebuchet MS",sans-serif';
  let room = g.measureText(text).width + 64;
  g.font = '600 14px "Chakra Petch","Trebuchet MS",sans-serif';
  if (about) room = Math.max(room, g.measureText(about).width + 30);
  const w = room,
    x = Math.max(w / 2 + 8, Math.min(vw - w / 2 - 8, sx));
  // over it, or across it if the player walks behind it: above the killbots is the way to the mess, and it must stay free to tap
  // and never at the height of the player's feet, which can be close to it when the view is small
  let y = s.ay < 0 ? Math.max(sy + TALL[near] * sc - h + 10, toScreen(S.x, S.y)[1] + 8) : Math.max(8, sy - h - 6);
  for (const q of ['#job', '#chat']) {
    const b = $(q).getBoundingClientRect();
    if (b.width && x - w / 2 < b.right + 4 && x + w / 2 > b.left - 4 && y < b.bottom + 6 && y + h > b.top)
      // under the box, or on a phone, where the chat is at the bottom, over the thing after all
      y = b.bottom + 8 + h < vh - 100 ? b.bottom + 8 : Math.max(8, Math.min(sy, b.top) - h - 6);
  }
  // squeezed against the top of the screen, where it would cover the floor at the player's feet: under their feet instead
  const feet = toScreen(S.x, S.y)[1];
  if (!(s.ay < 0) && y - 4 < feet && feet < y + h + 4 && feet + 12 + h < vh - 8) y = feet + 12;
  hint.box = [x - w / 2, y, w, h];
  hint.moved = !(s.ay < 0) && y > Math.max(8, sy - h - 6); // pushed down by a box, so it may cover the next thing along
  const q = still ? 0 : Math.min(1, (t - hint.at) / 0.3) - 1, // it pops up a little too big, then settles
    pop = 1 + 2.7 * q ** 3 + 1.7 * q ** 2;
  g.translate(x, y + h + (still ? 0 : Math.sin(t * 3.5) * 3));
  g.scale(pop, pop);
  if (y < sy - h) P(g, 'M-12 -4L0 11L12 -4Z', '#f5a92f', 4);
  R(g, -w / 2, -h, w, h, 11, '#f5a92f', 4);
  if (y < sy - h) P(g, 'M-10 -5L0 8L10 -5Z', '#f5a92f', 0);
  const kx = -w / 2 + 26;
  if (fingers.matches) {
    const a = still ? 0.5 : (t * 1.1) % 1;
    C(g, kx, -mid, 6 + a * 9, null, 2.5, `rgba(26,20,5,${1 - a})`);
    C(g, kx, -mid, 6.5, '#1a1405', 0);
  } else {
    R(g, kx - 14, -mid - 14, 28, 28, 6, '#fff6e0', 3);
    T(g, 'E', kx, -mid + 1, 18, '#1a1405');
  }
  T(g, text, kx + 22 + (w - 64) / 2, -mid + 1, 19, '#1a1405');
  if (about) T(g, about, 0, -13, 14, '#4a3708');
  g.restore();
}
const offered = (e) => {
  const b = hint?.box;
  if (hint?.moved) {
    const p = world(e);
    for (const id in STUFF) {
      const s = STUFF[id];
      if (id !== near && Math.abs(p.x - s.x) < (s.hw || 36) && p.y < s.y && p.y > s.y - TALL[id]) return false; // that tap is for what it covers
    }
  }
  return b && e.clientX > b[0] && e.clientX < b[0] + b[2] && e.clientY > b[1] && e.clientY < b[1] + b[3];
};
const ARROW = 'M-30 -11H2V-27L34 0L2 27V11H-30Z';
let guideBox = null, // where the arrow is on the screen, for Pip's bubble to keep clear of
  way = null, // which way the arrow points, in radians
  wayAt = 0;
/* mission().guide() names the next place to go. An arrow hangs over it when it is in view. Until then one at the edge of the
   screen points along the way there, round the walls, not straight through them */
function guide() {
  guideBox = null;
  const id = S && mode === 'play' && mission().guide?.();
  if (!id || id === near) {
    way = null; // there already, and offer() says what to do
    return;
  }
  const s = id.x ? id : STUFF[id], // a mission may point at a place with nothing to use there, such as a doorway
    boxes = ['#job', '#chat', '#use'].map((q) => $(q).getBoundingClientRect()).filter((b) => b.width),
    bare = (x, y, m) =>
      x > m &&
      x < vw - m &&
      y > m &&
      y < vh - m &&
      !boxes.some((b) => x > b.left - m && x < b.right + m && y > b.top - m && y < b.bottom + m),
    put = (x, y, a, size) => {
      const b = still ? 0 : Math.sin(t * 5) * 5;
      guideBox = [x - 40 * size, y - 40 * size, 80 * size, 80 * size];
      g.save();
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.translate(x + Math.cos(a) * b, y + Math.sin(a) * b);
      g.rotate(a);
      g.scale(size, size);
      P(g, ARROW, '#f5a92f', 10, '#0c1210');
      P(g, ARROW, '#f5a92f', 3, '#ffe3ae');
      g.restore();
    },
    [gx, gy] = toScreen(s.x, s.y - (TALL[id] || 0) - 62);
  if (bare(gx, gy, 24)) {
    way = null;
    put(gx, gy, Math.PI / 2, Math.max(0.8, sc));
    return;
  }
  if (way === null || t > wayAt) {
    wayAt = t + 0.2;
    const p = route(s.x, s.y + (s.ay || 36)),
      q = p.find((c) => Math.hypot(c.x - S.x, c.y - S.y) > 60) || s,
      to = Math.atan2(q.y - S.y, q.x - S.x);
    way = way === null ? to : way + Math.atan2(Math.sin(to - way), Math.cos(to - way)) * (still ? 1 : 0.5);
  }
  const [x, y] = toScreen(S.x, S.y - 50),
    a = Math.cos(way),
    b = Math.sin(way);
  let d = 90;
  while (d < 2000 && bare(x + a * (d + 8), y + b * (d + 8), 46)) d += 8;
  put(x + a * d, y + b * d, way, 1);
}
/* a message before anybody has said "packet". `mark` is written on the front, as a ? on one that nobody asked for */
function envelope(g, x, y, s, hue, mark) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  R(g, -14, -10, 28, 20, 3, hue, 3);
  P(g, 'M-12 -8L0 3L12 -8', null, 2.5);
  if (mark) {
    C(g, 0, 1, 8, '#1a1f1d', 0);
    T(g, mark, 0, 2, 13, '#fff');
  }
  g.restore();
}
/* a packet, with the address it is for on the front */
function packet(g, x, y, s, n, hue) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  P(g, 'M-15 0l6 -9h18l6 9l-6 9h-18z', hue, 3);
  T(g, n, 0, 1, String(n).length > 3 ? 9 : 13, '#1a1405');
  g.restore();
}
/* One message along `path` (points, as in CABLE) with the camera behind it, then landed(). A tap or a key skips to the end.
   With reduced motion the whole route is shown at once, standing still. Options: `speed`, `size`, `stuck` if it does not arrive,
   `lift`, how far over the last point to show that it did, `radio`, how many legs at the start go through the air, and `tail`,
   how many at the end. `speed` is for this message alone: without it the place's own (`mail` in PLACES, slow where children have to follow it
   along the cable) or MAIL_SPEED, on the big ship. `hue` and `mark` are the envelope's colour and what is written on it. `n` is the address
   on the front: then it goes as three packets, one behind the other, and not as an envelope */
const MAIL_SPEED = 680,
  MAIL_WAIT = 0.9,
  TUNE = [392, 440, 523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760, 2093];
let mail = null;
function follow(path, landed, o = {}) {
  mode = 'watch';
  near = null;
  useBtn();
  packs = [];
  mail = {
    speed: here.mail || MAIL_SPEED,
    pop: here.pop ?? 115,
    size: 1.75,
    lift: 60,
    ...o,
    path,
    landed,
    len: span(path),
    d: 0,
    at: t,
    bend: 0,
  };
  mail.wait = still ? 1 : MAIL_WAIT;
  focus = { x: path[0][0], y: path[0][1] - 40 };
  tone(660, 0.12, 0.1, 'triangle', 0.1, 990);
}
function mailStep(dt) {
  const m = mail;
  if (m.done) return;
  if (m.wait > 0) {
    m.wait -= dt;
    if (m.wait > 0) return;
    if (still) return mailLand();
    tone(330, 0.25, 0, 'triangle', 0.12, 990);
  }
  m.d += m.speed * dt;
  let n = 0;
  for (let i = 1, d = m.d; i < m.path.length; i++) {
    d -= Math.hypot(m.path[i][0] - m.path[i - 1][0], m.path[i][1] - m.path[i - 1][1]);
    if (d > 0) n++;
  }
  if (n > m.bend) tone(TUNE[(m.bend = n) - 1] || 2093, 0.3, 0, 'triangle', 0.1);
  if (m.d >= m.len) return mailLand();
  const [x, y] = along(m.path, Math.min(m.len, m.d + 110)); // look a little ahead
  focus = { x, y };
}
function mailLand() {
  const m = mail,
    [x, y] = m.path[m.path.length - 1];
  m.done = t;
  m.d = m.len;
  if (still) fit();
  focus = { x, y };
  puffs.push({ x, y: y - m.lift, a: 0, bad: m.stuck });
  if (m.stuck) tone(170, 0.3, 0, 'triangle', 0.16, 80);
  else [784, 1047, 1319].forEach((f, i) => tone(f, 0.5, i * 0.09, 'triangle', 0.12));
  m.landed();
}
function skipMail() {
  if (mail.done || t - mail.at < 0.4) return; // not the press that sent it
  mailLand();
  cam.x = focus.x;
  cam.y = focus.y;
}
function mailDraw(L) {
  const m = mail,
    old = m.done && !still ? Math.max(0, 1 - (t - m.done)) : 1,
    end = still ? m.len : m.d,
    flat = still && !onShip(); // nothing moves, so the whole route has to be on top, where it can be seen
  if (!old) return;
  const trail = () => {
    g.save();
    g.globalAlpha = old;
    const wire = new Path2D();
    for (let i = 1, d = end; i < m.path.length && d > 0; i++) {
      const [a, b] = m.path[i - 1],
        [c, e] = m.path[i],
        l = Math.hypot(c - a, e - b),
        k = Math.min(1, d / l);
      if (i <= (m.radio || 0) || i >= m.path.length - (m.tail || 0))
        for (
          let q = 40;
          q < l * k;
          q += 60 // waves, not a wire
        )
          ripple(g, a + ((c - a) * q) / l, b + ((e - b) * q) / l, Math.atan2(e - b, c - a), 0.75, '#9bebff');
      else {
        if (i === (m.radio || 0) + 1) wire.moveTo(a, b);
        wire.lineTo(a + (c - a) * k, b + (e - b) * k);
      }
      d -= l;
    }
    if (still) g.setLineDash([2, 26]);
    g.lineWidth = flat ? 14 : still ? 20 : 7;
    g.strokeStyle = '#ffe9bd';
    g.stroke(wire);
    g.restore();
  };
  if (flat) L.push({ y: 1e4, f: trail });
  else trail();
  if (m.done) return;
  // it pops up over where it starts, then drops in and sets off
  const up = still ? 0 : Math.max(0, Math.min(1, m.wait * 4)),
    [x, y0] = along(m.path, end),
    y = y0 - (flat ? (m.stuck ? 8 : m.lift) : up * m.pop * m.size),
    s = flat ? m.size : still ? m.size * 2 : Math.min(1, (MAIL_WAIT - m.wait) * 5) * m.size;
  L.push({
    // on top of everything, except inside the thing it starts from and the switch. A low pop-up stays on top: whoever sent it is in front
    y: !flat && ((m.wait > 0 && here.pop === undefined) || (onShip() && y < -106)) ? y : 1e4,
    f() {
      if (!still) {
        g.globalCompositeOperation = 'lighter';
        for (let i = m.d ? 9 : 0; i; i--)
          C(g, ...along(m.path, Math.max(0, m.d - i * 15)), 22 - i * 1.6, `rgba(255,190,90,${0.2 - i * 0.018})`, 0);
        C(g, x, y, 44, '#ffce7a44', 0);
        g.globalCompositeOperation = 'source-over';
      }
      if (!m.n) return envelope(g, x, y, s, m.hue || '#fff6e0', m.mark);
      for (let i = still ? 0 : 2; i >= 0; i--)
        if (!i || m.d > i * 62) packet(g, ...(i ? along(m.path, m.d - i * 62) : [x, y]), s, m.n, '#fff6e0');
    },
  });
}
/* for a message that might not arrive: a tick or a cross where it ended up, until the next panel */
function mailMark() {
  const m = mail;
  if (!m?.done || m.stuck === undefined) return;
  const [x, y] = m.path[m.path.length - 1],
    q = still ? 0 : Math.min(1, (t - m.done) / 0.35) - 1,
    pop = 1 + 2.7 * q ** 3 + 1.7 * q ** 2;
  if (m.stuck) envelope(g, x, y - 8, m.size, m.hue || '#fff6e0', m.mark);
  g.save();
  g.translate(x + (m.stuck ? 16 : 0), y - (m.stuck ? 26 : m.lift));
  g.scale(pop, pop);
  C(g, 0, 0, 15, m.stuck ? '#e5482f' : '#2f8f4e', 4);
  P(g, m.stuck ? 'M-5 -5L5 5M5 -5L-5 5' : 'M-7 0L-2 6L7 -5', null, 4.5, '#fff');
  g.restore();
}
/* somebody says something out loud, as well as in the chat: one line of the bubble per sentence. While the player can walk
   about it goes away after a few seconds */
const SAY_FOR = 6;
let said = null;
function say(id, ...lines) {
  said = { id, lines, at: t };
  if (mode === 'watch') focus = { x: STUFF[id].x + chatPad() / 2 / sc, y: STUFF[id].y - 130 }; // clear of the chat window
  msg(id, lines.join(' '));
}
/* give the camera back to the player, with the message and the bubble gone */
function settle() {
  focus = said = mail = null;
}
/* over somebody's head, with its point at x, y. Or under their feet, in a small place (`under`): there the space over them
   is where everything else is */
function bubble(x, y, lines, under) {
  // slid into view beside somebody else it would look like theirs, so it waits for whoever is talking. The chat has it
  if (under && Math.abs(x - cam.x) > vw / 2 / sc) return;
  g.font = '600 22px "Chakra Petch","Trebuchet MS",sans-serif';
  const w = Math.max(...lines.map((s) => g.measureText(s).width)) + 36,
    h = lines.length * 28 + 18,
    k = under ? 0.82 / sc : Math.max(1, 0.85 / sc), // readable on a phone, and not huge in a small room
    side = vw / 2 / sc - (w / 2 + 10) * k, // how far from the middle it can be and still be seen whole
    dx = under ? (Math.max(cam.x - side, Math.min(cam.x + side, x)) - x) / k : 0,
    up = under ? -1 : 1;
  if (under) {
    // not off the bottom of a short screen, under the action button, or under the chat on a phone
    const low = vh - (vw <= 620 && !chat.hidden && !chat.classList.contains('shut') ? 318 : 104);
    y = Math.min(y, cam.y + (low - vh / 2) / sc - (h + 18) * k);
  }
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  g.translate(0, up * (-h / 2 - 14));
  P(g, `M-14 ${up * (h / 2 - 3)}L2 ${up * (h / 2 + 16)}L16 ${up * (h / 2 - 3)}z`, '#eef2e6', 4);
  R(g, dx - w / 2, -h / 2, w, h, 12, '#eef2e6', 4);
  R(g, -14, up > 0 ? h / 2 - 8 : 2 - h / 2, 30, 6, 0, '#eef2e6', 0);
  lines.forEach((s, i) => T(g, s, dx, -h / 2 + 24 + i * 28, 22, '#17130b'));
  g.restore();
}
