/* ---------- radio: how strong the Wi-Fi is, the meter that shows it, the waves in the air, and the tablet ---------- */
/* steel walls between each room and the cargo bay, which is where the access point is. Move it and this has to change too.
   Out through its roof and into the room above is two. Any room beyond that has a wall of its own as well. No Strings can count up to three */
const WALLS = {
    'Cargo bay': 0,
    'Shuttle dock': 1,
    Airlock: 1,
    'Passage down': 1,
    Mess: 2,
    'Main deck': 2,
    'Passage up': 2,
    'Bunk room': 3,
    'Operations bay': 3,
    'Rec deck': 3,
    Engineering: 3,
    Bridge: 3,
    'Server bay': 3,
  },
  STRENGTH = [
    [75, 4, 'Strong'],
    [50, 3, 'Good'],
    [30, 2, 'Weak'],
    [8, 1, 'Very weak'],
    [0, 0, 'None'],
  ];
/* the room somebody is in, on the big ship or in the place they are. In a doorway it is the nearer of the two */
const roomAt = (x, y) => {
  const off = (q) => Math.hypot(Math.max(q.x - x, 0, x - q.x - q.w), Math.max(q.y - y, 0, y - q.y - q.h));
  return (here.rooms || ROOMS).reduce((a, b) => (off(b) <= off(a) ? b : a)).n; // a tie goes to the later one: the airlock is inside the cargo bay's box
};
/* Where the Wi-Fi comes from: the access point on the big ship, or the place's own radio, such as the cargo ship's router.
   `fade` is how much it loses for each step away, and `walls` (in the place, or WALLS) how many walls each room is behind */
const SHIP_RADIO = {
    get x() {
      return STUFF.ap.x;
    },
    get y() {
      return STUFF.ap.y;
    },
    fade: 0.024,
    get aerial() {
      return [STUFF.ap.x, STUFF.ap.y - 62];
    },
    on: () => linked('ap'),
  },
  radio = () => here.radio || SHIP_RADIO,
  wallsAt = (x, y, map) => (map || here.walls || (S && onShip() && mission().walls?.()) || WALLS)[roomAt(x, y)]; // a mission can move the access point
/* How well a spot on the floor can hear a radio, from 0 to 100. This is the only place that works it out: the meter, the waves,
   the tablet and what Pip says all ask here. `from` is another radio: where it is, how loud, any extra wall in the way, and a `map`
   of how many walls each room is from it, if it is not where the Wi-Fi comes from */
function signal(x, y, from) {
  if (!from && (!radio().on() || out())) return 0;
  const r = from || radio(),
    s = (r.power || 100) - radio().fade * Math.hypot(x - r.x, y - r.y) - 17 * (wallsAt(x, y, r.map) + (r.walls || 0));
  return Math.max(0, Math.round(s));
}
const bars = (s) => STRENGTH.find(([least]) => s >= least)[1],
  strong = (s) => STRENGTH.find(([least]) => s >= least)[2],
  COUNT = ['No bars', 'One bar', 'Two bars', 'Three bars', 'Four bars'],
  NOISE = [
    [50, 'Loud'],
    [15, 'Some'],
    [0, 'Quiet'],
  ];
/* four bars, solid if they are lit and hollow if not, so nobody has to go by colour */
const barsPic = (n) =>
  `<svg class="bars" viewBox="0 0 47 30" role="img" aria-label="${COUNT[n]}">${[0, 1, 2, 3].map((i) => `<rect x="${2 + i * 12}" y="${20 - i * 6}" width="8" height="${8 + i * 6}" rx="1.5" fill="${i < n ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"/>`).join('')}</svg>`;

/* ---- the meter, under the to-do list for as long as the player carries the tablet. mission().tablet() is what it opens,
   and mission().calls() is true while that is the next thing to do. mission().tracks() is another radio that it listens for instead of
   the Wi-Fi, in the shape signal() takes, or nothing ---- */
const holding = () => S?.carry === 'tablet' && !!mission().tablet,
  tracked = () => (onShip() && mission().tracks?.()) || undefined;
let metered = '';
function meter() {
  const b = $('#meter'),
    on = holding();
  if (b.hidden === on) b.hidden = !on;
  if (!on) return;
  const other = tracked(),
    s = signal(S.x, S.y, other),
    n = mission().noise?.(S.x, S.y), // the second needle, in a mission with something noisy on board
    now = `${barsPic(bars(s))}<span>${other ? `Stranger: ${strong(s).toLowerCase()}` : strong(s)}</span>${n === undefined ? '' : `<span class="noise">Noise: ${NOISE.find(([least]) => n >= least)[1]}</span>`}<kbd>T</kbd>`;
  b.classList.toggle('call', mode === 'play' && !!mission().calls?.());
  if (now === metered) return;
  b.innerHTML = metered = now;
  b.setAttribute(
    'aria-label',
    `${other ? 'The stranger' : 'Signal'}: ${strong(s)}. ${COUNT[bars(s)]}.${n === undefined ? '' : ` Noise: ${NOISE.find(([least]) => n >= least)[1]}.`} Open the tablet`,
  );
}
function openTablet() {
  if (mode !== 'play' || !holding()) return;
  sfx.tap();
  tapped = performance.now();
  mission().tablet();
}

/* ---- the tablet ---- */
/* standing up, with its middle on 0, 0. `bars` is how many it shows, or nothing if it has not joined yet */
function tablet(g, o = {}) {
  R(g, -33, -23, 66, 46, 7, '#2b3531');
  R(g, -26, -17, 52, 34, 2, o.asleep ? '#101a17' : '#123a44', 0);
  C(g, -29.5, 0, 1.6, '#6a756c', 0);
  if (o.asleep) {
    P(g, 'M3 -12L-8 2H-1L-3 12L8 -3H1Z', '#8ff0a0', 2.5); // on charge
    return;
  }
  if (o.bars === undefined) for (const x of [-12, 0, 12]) C(g, x, 0, 3, '#6fe3ff', 0);
  else
    for (let i = 0; i < 4; i++)
      R(g, -18 + i * 10, 4 - i * 6, 6, 6 + i * 6, 1, i < o.bars ? '#6fe3ff' : null, i < o.bars ? 0 : 1.5, '#6fe3ff88');
}
CARRY.tablet = (g, t, o) => {
  if (o.dir < 0) g.scale(-1, 1); // the player is drawn the other way round, but their screen is not
  g.translate(o.dir < 0 ? -2 : 2, 0);
  tablet(g, { bars: S?.joined ? bars(signal(S.x, S.y, tracked())) : undefined });
};

/* ---- waves ---- */
const aerial = () => radio().aerial,
  inHand = () => [S.x + 7 * dir, S.y - 34 + bodyOf(me()).hold * SMALL];
/* one wave, on its way in the direction a. s is how strong it is, from 0 to 1 */
function ripple(g, x, y, a, s, hue = '#6fe3ff') {
  const r = 34;
  g.beginPath();
  g.arc(x - Math.cos(a) * r, y - Math.sin(a) * r, r, a - 0.85, a + 0.85);
  g.lineWidth = 1 + 6 * s;
  g.strokeStyle = hue;
  g.stroke();
}
/* between the access point and the tablet. Each wave is as thick as the signal is strong at the spot it has got to, so you can
   see the walls take a bite out of it */
function waves(g) {
  if (!holding() || !S.joined || tracked() || out() || mail || mode === 'float') return; // a message makes waves of its own
  const [x0, y0] = aerial(),
    [x1, y1] = inHand(),
    far = Math.hypot(x1 - x0, y1 - y0),
    a = Math.atan2(y1 - y0, x1 - x0),
    gap = 76;
  for (let d = 34 + (still ? 0 : (t * 120) % gap); d < far - 30; d += gap) {
    const k = d / far,
      r = radio(),
      s = signal(r.x + (S.x - r.x) * k, r.y + (S.y - r.y) * k) / 100;
    g.globalAlpha = Math.min(1, 0.2 + s * 0.6, (far - d) / 60, d / 60);
    ripple(g, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, a, s);
  }
  g.globalAlpha = 1;
}

/* A message from the tablet to a device on board, to 'earth', or to the 'shuttle', from dish to dish: by radio to the access point,
   then by cable. This is the way it goes, as far as it gets, and whether it arrives. `radio` is for follow(): how many legs of it have no cable, and `tail` how many at
   the far end. An answer comes back the same way, so its path is rev() of this one */
function radioTrip(to) {
  if (here.radioTrip) return here.radioTrip(to);
  const box = (c) => [c[0], -145], // in at one socket of the switch in the server bay, and out of another
    way = [inHand(), aerial(), ...rev(run('ap')), box(run('ap')[0])];
  if (!signal(S.x, S.y)) return { path: [way[0], [way[0][0], way[0][1] - 1]], radio: 1, ok: false }; // nothing can hear it
  if (to !== 'earth' && to !== 'shuttle') {
    const ok = linked(to);
    return { path: ok ? [...way, box(run(wire(to))[0]), ...run(wire(to))] : way, radio: 1, ok };
  }
  const up = [...way, box(UP[UP.length - 1]), ...rev(UP)], // as far as the router
    ok = S.wan !== false;
  if (to === 'shuttle')
    return { path: ok ? [...up, ...rev([SKY[1], ...WAN, ...MR]), PARKED] : up, radio: 1, tail: ok ? 1 : 0, ok };
  return { path: ok ? [...up, ...rev([...SKY, ...WAN, ...MR])] : up, radio: 1, ok };
}
/* A message from the shuttle to a device on the big ship, through the router, which is the door. With `ok` false it stops there */
function fromShuttle(to, ok) {
  const door = [PARKED, SKY[1], ...WAN, ...MR],
    way = run(wire(to)),
    air = wireless(to);
  if (!ok) return { path: door, radio: 1, tail: 0 };
  return {
    path: [
      ...door,
      ...UP,
      [UP[3][0], -145],
      [way[0][0], -145],
      ...way,
      ...(air ? [[STUFF[to].x, STUFF[to].y - 60]] : []),
    ],
    radio: 1,
    tail: air ? 1 : 0,
  };
}
