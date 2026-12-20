/* ---------- the shuttle with one box (place: 'shuttle'), as in most homes: two computers, a table for the laptop, and the box.
   33-shuttle.js paints the cabin, and the two computers. ---------- */
const BOX = { x: 2925, y: 1000 },
  PORT_Y = 954, // every socket on the box is this high
  PORTS = { lan1: 2865, lan2: 2887, lan3: 2909, lan4: 2931, wan: 2975 }, // and this far along
  LANS = ['lan1', 'lan2', 'lan3', 'lan4'],
  DESK = { x: 2898, y: 1112 },
  LEAD_HUE = { pilot: '#e08fb0', cargo: '#d8a13a', laptop: '#8fb35a', line: '#5cc8f2' };
/* S.ports says which socket each cable is in: pilot, cargo, laptop and line (the line from outside). One that is missing is loose.
   Everything drawn, and where every message stops, is worked out from it */
const ports = () => S?.ports || { pilot: 'lan1', cargo: 'lan4', line: 'wan' };
function boxLinks() {
  const p = ports(),
    at = {}, // what is in each socket
    lit = {}; // whose link light is on: a cable in a socket that suits it, with something awake at the far end
  for (const k in p) if (p[k]) at[p[k]] = k;
  for (const k in p)
    lit[k] =
      !!p[k] && (k === 'line' ? p[k] === 'wan' : p[k] !== 'wan') && (k !== 'laptop' || !S?.plugs || !!S.plugs.net);
  return { at, lit };
}
/* what is shown on the box and the floor. 0: nothing, 1: on the box, 2: on the floor too (LAN), or beside Earth (WAN).
   A mission may hold a word back with S.tags until the player has seen what it names */
const tagged = (k) => (S?.tags && k in S.tags ? S.tags[k] : taught(k) ? 2 : 0);
/* a cable from its device to its socket, as a line of points */
function lead(k, port = ports()[k]) {
  const x = PORTS[port];
  if (k === 'pilot')
    return [
      [2789, 975],
      [2789, 1024],
      [x, 1024],
      [x, PORT_Y],
    ];
  if (k === 'cargo')
    return [
      [3067, 975],
      [3067, 1024],
      [x, 1024],
      [x, PORT_Y],
    ];
  if (k === 'laptop')
    return [
      [DESK.x + 4, DESK.y - 52],
      [x, DESK.y - 74],
      [x, PORT_Y],
    ];
  // the line from outside comes down from the dish
  return port === 'wan' ? [DISH, [DISH[0], PORT_Y], [x, PORT_Y]] : [DISH, [DISH[0], 900], [x, 900], [x, PORT_Y]];
}
const LOOSE_LINE = [DISH, [DISH[0], 990], [3012, 1024], [3002, 1040]]; // the line from outside, fallen out: its plug on the floor
/* S.homes says which socket each cable belongs in, in a mission where every one of them can be pulled out and put back. A cable that
   is out then lies on the floor by its own computer. cablePanel() is the close-up for that */
const LOOSE = {
  pilot: [
    [2789, 975],
    [2789, 1024],
    [2812, 1034],
    [2824, 1046],
  ],
  cargo: [
    [3067, 975],
    [3067, 1024],
    [3050, 1034],
    [3040, 1046],
  ],
  laptop: [
    [DESK.x + 4, DESK.y - 52],
    [2882, 1036],
    [2866, 1042],
  ],
};
/* a message from one of pilot, cargo, laptop or earth to another: the way it goes, as far as it gets, and whether it arrives */
function boxTrip(from, to) {
  const { lit } = boxLinks(),
    side = (k) => (k === 'earth' ? 'line' : k),
    way = (k) => (k === 'earth' ? [EARTH, ...lead('line')] : lead(k)), // from the device to the box
    a = way(from);
  if (!lit[side(from)]) return { path: [a[0], [a[0][0], a[0][1] - 1]], ok: false }; // it cannot even leave
  if (!lit[side(to)]) return { path: [...a, [BOX.x, PORT_Y - 14]], ok: false }; // the box has nowhere to send it
  return { path: [...a, ...rev(way(to))], ok: true };
}
/* the small metal door over the WAN end of the box: S.door is 'shut', 'open' (hanging down) or missing */
function wanDoor(g) {
  if (S?.door === 'shut') {
    R(g, 27, -86, 46, 50, 5, '#8b9a92', 4);
    P(g, 'M33 -76H67M33 -66H67M33 -56H67', null, 2.5, '#5d6b64');
    for (const [x, y] of [
      [32, -81],
      [68, -81],
      [32, -41],
      [68, -41],
    ])
      C(g, x, y, 2.2, '#4c5952', 0);
  } else if (S?.door === 'open') {
    P(g, 'M27 -36H73L79 -6H21Z', '#8b9a92', 4); // swung down on its hinge
    P(g, 'M30 -28H70M28 -18H72', null, 2.5, '#5d6b64');
  }
}
Object.assign(GEAR, {
  /* the one box: four LAN sockets, one WAN socket, a link light over each */
  box(g, t, o = {}) {
    const { at, lit } = boxLinks();
    cabinet(g, 132);
    P(g, 'M-56 -84V-118M56 -84V-118', null, 8); // aerials
    R(g, -74, -88, 148, 54, 10, '#e6ece2');
    P(g, 'M-64 -80H20', null, 3, '#fff');
    if (tagged('lan')) T(g, 'LAN', -27, -71, 13, '#a85d00');
    if (tagged('wan')) T(g, 'WAN', 50, -71, 13, '#0f5f86');
    P(g, 'M24 -82V-40', null, 2.5, '#0c121066');
    for (const k of [...LANS, 'wan']) {
      const x = PORTS[k] - BOX.x;
      socket(g, x, -46, at[k] ? LEAD_HUE[at[k]] : null);
      lamp(g, x, -59, !!lit[at[k]], t, 0.65);
    }
    wanDoor(g);
    if (o.face) face(g, 0, -62, t, o.face);
  },
  /* a little folding table, and the laptop on it unless the player is holding it */
  desk(g, t) {
    P(g, 'M-44 -42L40 0M44 -42L-40 0', null, 6);
    P(g, 'M-44 -42L40 0M44 -42L-40 0', null, 2.5, '#8b9a92');
    R(g, -58, -50, 116, 10, 4, '#a4b0a8', 4);
    if (S?.carry === 'laptop') return;
    const on = boxLinks().lit.laptop;
    if (S?.plugs && !S.plugs.power) {
      P(g, 'M-34 -50C-44 -30 -60 -32 -62 -14', null, 7);
      P(g, 'M-34 -50C-44 -30 -60 -32 -62 -14', null, 3, '#6a756c');
      R(g, -68, -16, 12, 14, 3, STEEL, 3);
    }
    if (S?.plugs && (!S.plugs.net || !ports().laptop)) {
      // the Ethernet cable lies loose: in the laptop at one end, or at neither
      const d = S.plugs.net ? 'M4 -52C16 -30 40 -34 44 -8' : 'M24 -44C30 -24 46 -26 48 -6';
      P(g, d, null, 7);
      P(g, d, null, 3, LEAD_HUE.laptop);
      R(g, 41, -12, 13, 13, 1, '#dfe9dd', 3);
    }
    g.save();
    g.translate(0, -4);
    g.scale(0.8, 0.8);
    laptop(g, t, { alone: !on });
    g.restore();
  },
});
GEAR.box.fit = [130, 62];
/* every cable on the wall, over the computers and under the player */
function leads(g) {
  const line = (c, col) => {
    for (const [w, k] of [
      [10, INK],
      [5, col],
    ]) {
      g.beginPath();
      c.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
      g.lineWidth = w;
      g.strokeStyle = k;
      g.stroke();
    }
  };
  const loose = (c, k) => {
    line(c, LEAD_HUE[k]); // and its plug, on the floor
    g.save();
    g.translate(...c[c.length - 1]);
    g.rotate(k === 'pilot' ? -0.5 : 0.5);
    R(g, -7, -2, 14, 18, 3, '#dfe9dd', 3);
    g.restore();
  };
  const p = ports();
  for (const k of ['pilot', 'cargo', 'laptop'])
    if (p[k] && (k !== 'laptop' || S?.carry !== 'laptop')) line(lead(k), LEAD_HUE[k]);
    else if (S?.homes) loose(LOOSE[k], k);
  if (p.line) line(lead('line'), LEAD_HUE.line);
  else loose(LOOSE_LINE, 'line');
}
/* where the two words stand, and what each one is short for */
const AREAS = {
  lan: {
    x: 3104,
    y: 1150,
    long: 'Local Area Network',
    means: 'The small one, on board.',
    sides: ['down', 'right', 'up'],
  },
  wan: {
    x: EARTH[0] + 76,
    y: EARTH[1] + 4,
    long: 'Wide Area Network',
    means: 'The big one, outside.',
    sides: ['up', 'under'],
  },
  /* the gateway itself: what is inside it, once Two Boxes has named the halves */
  gate: {
    x: BOX.x - 82,
    y: BOX.y - 62,
    w: 40,
    h: 30,
    title: 'Gateway',
    ask: 'Gateway: what is inside it?',
    means: () =>
      mission().free || record(me(), 'boxes').plays
        ? ['Modem: connects to the WAN.', 'Router: connects to the LAN.']
        : ['One box that joins the LAN on board to the WAN outside.'],
    when: () => tagged('lan') > 1 && tagged('wan') > 1,
    sides: ['right', 'up', 'down'],
  },
};
/* A small ? on each word opens it out. The word is painted, so a real button lies over it: a tap on it never reaches the floor,
   and the keyboard can find it. It shows with the word, never before. Point at it, or press it, to open; anything else closes it */
const areaTips = Object.entries(AREAS).map(([k, a]) => {
  const word = k.toUpperCase(),
    title = a.title || `${word}: ${a.long}`,
    b = document.createElement('button'),
    note = document.createElement('div'),
    tip = { k, a, b, note, over: false, held: false };
  b.className = 'area';
  b.hidden = note.hidden = true;
  b.dataset.area = k;
  b.setAttribute('aria-label', a.ask || `${word}: what is it short for?`);
  b.setAttribute('aria-expanded', 'false');
  b.innerHTML = '<i aria-hidden="true">?</i>';
  note.className = 'areanote';
  note.setAttribute('role', 'status');
  tip.fill = () =>
    (note.innerHTML = `<b>${title}</b>${[]
      .concat(typeof a.means === 'function' ? a.means() : a.means)
      .map((m) => `<span>${m}</span>`)
      .join('')}`);
  b.onpointerenter = (e) => e.pointerType === 'mouse' && (tip.over = true);
  b.onpointerleave = () => (tip.over = false);
  b.onclick = () => (tip.held = !tip.held);
  document.getElementById('hud').append(b, note);
  return tip;
});
const shutTips = (but) => areaTips.forEach((t) => t.b !== but && (t.held = t.over = false));
addEventListener('pointerdown', (e) => shutTips(e.target.closest?.('.area')), true);
addEventListener('keydown', (e) => e.key === 'Escape' && shutTips());
/* called every frame: put each button over its word, or away */
function areaHelp() {
  for (const tip of areaTips) {
    const { k, a, b, note } = tip,
      on =
        !!S && (mode === 'play' || mode === 'watch') && here === PLACES.shuttle && (a.when ? a.when() : tagged(k) > 1);
    if (!on) tip.held = tip.over = false;
    if (b.hidden === on) b.hidden = !on;
    const open = on && (tip.held || tip.over);
    if (note.hidden === open) {
      if (open) tip.fill();
      note.hidden = !open;
      b.setAttribute('aria-expanded', String(open));
    }
    if (!on) continue;
    const [x, y] = toScreen(a.x, a.y),
      w = (a.w || 56) * sc,
      h = (a.h || 34) * sc;
    Object.assign(b.style, { left: `${x - w / 2}px`, top: `${y - h / 2}px`, width: `${w}px`, height: `${h}px` });
    if (!open) continue;
    // the first side, in the order for this word, where the note is on the screen and clear of the to-do list and the chat
    note.style.left = note.style.top = '0px';
    const nw = note.offsetWidth,
      nh = note.offsetHeight,
      mid = Math.max(8, Math.min(vw - nw - 8, x - nw / 2)),
      at = {
        up: [mid, y - h / 2 - nh - 8],
        down: [mid, y + h / 2 + 12],
        right: [x + w / 2 + 12, y - nh / 2],
        under: [Math.min(vw - nw - 8, x - w / 2), y + h / 2 + 12],
      },
      boxes = ['job', 'chat'].map((id) => document.getElementById(id).getBoundingClientRect()),
      fits = ([l, top]) =>
        l + nw <= vw - 4 &&
        top >= 4 &&
        top + nh <= vh - 4 &&
        !boxes.some((q) => q.width && l < q.right && l + nw > q.left && top < q.bottom && top + nh > q.top),
      [left, top] = at[a.sides.find((side) => fits(at[side])) || a.sides[0]];
    note.style.left = `${left}px`;
    note.style.top = `${top}px`;
  }
}

/* the network on the floor: a dashed orange line round everything on board, and the word for it */
function floorTags(g) {
  const tag = (s, x, y, c) => {
    g.font = '600 18px "Chakra Petch","Trebuchet MS",sans-serif';
    const w = g.measureText(s).width + 22;
    R(g, x - w / 2, y - 17, w, 34, 6, '#111715ee', 2.5, '#566459');
    T(g, s, x, y + 1, 18, c);
  };
  if (tagged('lan') > 1) {
    g.setLineDash([12, 9]);
    R(g, 2716, 880, 428, 270, 14, null, 4, '#f5a92f');
    g.setLineDash([]);
    tag('LAN', AREAS.lan.x, AREAS.lan.y, '#ffc766');
  }
  if (tagged('wan') > 1) tag('WAN', AREAS.wan.x, AREAS.wan.y, '#8fdcff');
}
Object.assign(PLACES, {
  shuttle: {
    crew: ['spool'],
    floor: [[2712, 1022, 3134, 1166]],
    blocks: [[DESK.x - 60, DESK.y - 34, DESK.x + 60, DESK.y + 4]],
    bounds: [2628, 742, 3250, 1216], // the camera stays inside this
    under: true, // speech bubbles go under people’s feet
    things: {
      pilot: { name: 'pilot computer', x: 2764, y: 1000, hw: 46, kind: 'spot' },
      box: {
        name: 'gateway',
        x: BOX.x,
        y: BOX.y,
        hw: 74,
        kind: 'spot',
        // what is inside, once mission 3 has named the two halves
        sub: () => (mission().free || record(me(), 'boxes').plays ? 'modem + router' : ''),
      },
      cargo: { name: 'cargo computer', x: 3092, y: 1000, hw: 46, kind: 'spot' },
      desk: { name: 'table', x: DESK.x, y: DESK.y, hw: 58, kind: 'spot', ay: 38 },
      hatch: { name: 'door', x: 2692, y: 1072, hw: 16, kind: 'spot', flat: 1 },
    },
    lit: () => boxLinks().lit, // for the two computers in 33-shuttle.js
    plugged: (id) => !!ports()[id],
    hue: LEAD_HUE,
    paint: paintCabin,
    behind(g) {
      g.drawImage(cabin, ...cabin.box);
      const [x, y] = EARTH;
      if (boxLinks().lit.line) {
        g.setLineDash([9, 10]);
        g.lineDashOffset = still ? 0 : -t * 40;
        P(g, `M${DISH[0] + 8} ${DISH[1] - 8}L${x - 18} ${y + 16}`, null, 3.5, '#5cc8f2cc');
        g.setLineDash([]);
      }
      globe(g, x, y, 25);
      if (taught('earth')) T(g, 'Earth', x, y + 42, 19, '#dff1fa');
      floorTags(g);
    },
    among: (L) => L.push({ y: 1001, f: () => leads(g) }),
  },
});

/* the box seen close: the white front with the two words over its two ends, and one empty socket */
function closeBox(g, w, s, y) {
  R(g, w * 0.03, y - 70 * s, w * 0.94, 118 * s, 18 * s, '#e6ece2', 4);
  P(g, `M${w * 0.07} ${y - 56 * s}H${w * 0.6}`, null, 4, '#fff');
  if (tagged('lan'))
    T(g, 'LAN', (portAt('lan1') + portAt('lan4')) * 0.5 * w, y - 44 * s, 20 * Math.min(s, 1.3), '#a85d00');
  if (tagged('wan')) T(g, 'WAN', portAt('wan') * w, y - 55 * s, 20 * Math.min(s, 1.3), '#0f5f86');
  P(g, `M${w * 0.7} ${y - 62 * s}V${y + 40 * s}`, null, 3, '#0c121066');
}
function closeSocket(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  R(g, -17, -14, 34, 30, 4, '#dfe6da', 3.5);
  R(g, -11, -8, 22, 18, 2, '#0b1110', 0);
  g.restore();
}
/* ---------- a close-up of the box, to plug one cable in ----------
   Drag the plug to a socket, or tap a socket, or move between them with the arrow keys and press Enter. o.cable says whose cable it
   is (S.ports gets its socket), o.title and o.ask go at the top, o.said(port) gives the words for where it went and whether that is
   the end of it, o.refuse(port) any words for a socket it may not go in, o.most lists every one of those (the panel is as tall as the longest from the start), and o.done(row) fills the
   row of buttons under it once it is in the right place. A socket that is in use is refused */
function socketPanel(o) {
  const since = { lit: -9, moved: -9 };
  let words = o.ask,
    done = false,
    drag = null, // { id, x, y, moved }
    dropped = -Infinity;
  sprung();
  show(
    `<h2 style="padding-right:54px">${o.title}</h2><div class="ports"><canvas aria-hidden="true"></canvas>${[
      ...LANS,
      'wan',
    ]
      .map(
        (k) =>
          `<button data-port="${k}" style="left:${portAt(k) * 100 - 8}%"><span>${tagged(k === 'wan' ? 'wan' : 'lan') ? (k === 'wan' ? 'WAN socket' : 'LAN socket ' + k.slice(3)) : 'Socket ' + (k === 'wan' ? 5 : k.slice(3))}</span></button>`,
      )
      .join(
        '',
      )}<button data-plug><span>The plug</span></button></div><div class="tip words"><div id="log" aria-live="polite"></div><div class="most" aria-hidden="true">${[o.ask, ...o.most].map((s) => `<p>${s}</p>`).join('')}</div></div><div class="row" id="end" style="visibility:hidden">${o.done()}${READ()}</div>`,
    { wide: 1 },
  );
  const box = panel.querySelector('.ports'),
    cv2 = box.querySelector('canvas'),
    log = $('#log'),
    at = (k) => panel.querySelector(`[data-port="${k}"]`);
  function paint() {
    const { at: who } = boxLinks();
    for (const k of [...LANS, 'wan']) {
      const b = at(k),
        mine = ports()[o.cable] === k;
      b.className = mine ? 'in' : who[k] ? 'used' : '';
      b.setAttribute('aria-pressed', mine);
      b.disabled = done;
      b.querySelector('span').textContent =
        `${tagged(k === 'wan' ? 'wan' : 'lan') ? (k === 'wan' ? 'WAN socket' : 'LAN socket ' + k.slice(3)) : 'Socket ' + (k === 'wan' ? 5 : k.slice(3))}${mine ? ', plugged in' : who[k] ? ', in use' : ''}`;
    }
    log.innerHTML = `<p>${words}</p>`;
  }
  function put(k) {
    if (done) return;
    const was = ports()[o.cable];
    if (was === k) return;
    const no = o.refuse?.(k);
    if (no) {
      tone(95, 0.16, 0, 'sine', 0.3, 60);
      words = no;
      return paint();
    }
    if (boxLinks().at[k]) {
      tone(95, 0.16, 0, 'sine', 0.3, 60); // a soft thud
      words = 'That one is in use. Find an empty one.';
      return paint();
    }
    S.ports[o.cable] = k;
    since.moved = t;
    tone(1900, 0.03, 0, 'square', 0.07);
    tone(950, 0.05, 0.045, 'square', 0.08);
    const r = o.said(k);
    if (boxLinks().lit[o.cable]) {
      since.lit = t;
      [880, 1319].forEach((f, i) => tone(f, 0.6, 0.2 + i * 0.12, 'triangle', 0.13));
    }
    words = r.text;
    if (r.end) {
      done = true;
      const row = $('#end');
      row.innerHTML = o.done() + READ(); // in place of the same buttons, held invisible so that the panel does not grow
      row.style.visibility = '';
      const r2 = row.querySelector('[data-read]');
      if (r2) r2.onclick = read;
      o.wire?.();
      row.querySelector('button')?.focus({ preventScroll: true });
    }
    list();
    paint();
  }
  for (const k of [...LANS, 'wan']) at(k).onclick = () => performance.now() - dropped > 150 && put(k);
  const plug = panel.querySelector('[data-plug]'),
    spot = (e) => {
      const r = box.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
    },
    over = (p) => {
      if (!p || p.y > 0.75) return null;
      return [...LANS, 'wan'].reduce((a, k) => (Math.abs(portAt(k) - p.x) < Math.abs(portAt(a) - p.x) ? k : a));
    };
  plug.onclick = () => {
    if (performance.now() - dropped < 150 || done) return;
    words = o.ask + ' Then tap the socket.';
    sfx.key();
    paint();
  };
  plug.onpointerdown = (e) => {
    if (done || drag || e.button) return;
    drag = { id: e.pointerId, lead: e.pointerType === 'mouse' ? 0 : 0.09, from: spot(e), ...spot(e) }; // a finger must not cover the plug
    try {
      plug.setPointerCapture(e.pointerId);
    } catch (_) {}
  };
  plug.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return;
    Object.assign(drag, spot(e));
    if (!drag.moved && Math.hypot(drag.x - drag.from.x, (drag.y - drag.from.y) * 0.5) > 0.02) {
      drag.moved = 1;
      sfx.key();
    }
  };
  plug.onpointerup = (e) => {
    if (drag?.id !== e.pointerId) return;
    const d = drag;
    drag = null;
    if (!d.moved) return;
    dropped = performance.now();
    const k = over({ x: d.x, y: d.y - d.lead });
    if (k) put(k);
  };
  plug.onpointercancel = () => (drag = null);
  paint();
  keysFor();
  choices('[data-port]');
  const pos = {};
  function scene(g, w, h) {
    const s = Math.min(w * 0.0031, (h / 250) * 1.1), // big, but with room between the sockets
      y = h * 0.42, // the sockets
      ease = (from, secs) => (still ? 1 : Math.max(0, Math.min(1, (t - from) / secs))),
      { at: who, lit } = boxLinks(),
      mine = ports()[o.cable];
    closeBox(g, w, s, y);
    for (const k of [...LANS, 'wan']) {
      const x = portAt(k) * w;
      closeSocket(g, x, y, s);
      const on = who[k] && lit[who[k]] ? (who[k] === o.cable ? ease(since.lit, 0.3) : 1) : 0;
      g.save();
      g.translate(x, y - 34 * s);
      g.scale(s * 0.55, s * 0.55);
      linkLight(g, 0, 0, on, t);
      g.restore();
      if (who[k] && who[k] !== o.cable) {
        // somebody else's cable, coming in from below
        g.save();
        g.translate(x, y);
        g.scale(s, s);
        P(g, 'M0 14V140', null, 15);
        P(g, 'M0 14V140', null, 8, LEAD_HUE[who[k]]);
        R(g, -14, 4, 28, 30, 3, '#dfe9dd', 3.5);
        g.restore();
      }
    }
    if (S.door === 'shut' || S.door === 'open') {
      g.save();
      g.translate(portAt('wan') * w, y);
      g.scale(s * 2.1, s * 2.1);
      g.translate(-50, 46);
      wanDoor(g);
      g.restore();
    }
    // the plug: in its socket, held, or waiting at the bottom
    const rest = { x: 0.5 * w, y: h - 30 * s },
      to = mine
        ? { x: portAt(mine) * w, y: y + 10 * s }
        : drag?.moved
          ? { x: drag.x * w, y: Math.max(y, (drag.y - drag.lead) * h) }
          : rest,
      q = (pos.q ??= { ...to }),
      e = still ? 1 : drag ? 0.6 : 0.25;
    q.x += (to.x - q.x) * e;
    q.y += (to.y - q.y) * e;
    const bob = !mine && !drag && !still ? Math.sin(t * 4) * 4 : 0;
    g.save();
    g.translate(q.x, q.y + bob);
    g.scale(s, s);
    P(
      g,
      `M0 16C0 60 ${(rest.x - q.x) / s} ${(h - q.y) / s - 40} ${(rest.x - q.x) / s} ${(h - q.y) / s + 30}`,
      null,
      15,
    );
    P(
      g,
      `M0 16C0 60 ${(rest.x - q.x) / s} ${(h - q.y) / s - 40} ${(rest.x - q.x) / s} ${(h - q.y) / s + 30}`,
      null,
      8,
      LEAD_HUE[o.cable],
    );
    R(g, -14, -12, 28, 32, 3, '#dfe9dd', 3.5);
    for (let i = 0; i < 5; i++) P(g, `M${-8 + i * 4} -10V-2`, null, 2, '#c98a1c');
    if (!mine) {
      const a = still ? 0.8 : 0.5 + 0.3 * Math.sin(t * 5);
      R(g, -22, -20, 44, 48, 8, null, 3, `rgba(255,196,92,${a})`);
    }
    g.restore();
    plug.style.left = (q.x / w) * 100 - 9 + '%';
    plug.style.top = (q.y / h) * 100 - 14 + '%';
  }
  (function animate() {
    if (!log.isConnected || shade.hidden) return;
    redraw(cv2, scene);
    requestAnimationFrame(animate);
  })();
}
/* how far across the close-up each socket is, from 0 to 1 */
const portAt = (k) => ({ lan1: 0.14, lan2: 0.28, lan3: 0.42, lan4: 0.56, wan: 0.84 })[k];

/* ---------- the same close-up, to pull any cable out and put it back ----------
   Every cable has a button over its own socket (S.homes), so there is nothing to aim: press it to pull, and again to put back.
   o.title goes at the top, o.words() says how things stand, o.refuse(cable) gives any words for one that may not go back yet, and
   o.moved(cable) runs after each one. o.row() is the buttons at the bottom, and o.wire() makes them work: both again after each move */
function cablePanel(o) {
  const all = Object.keys(S.homes).sort((a, b) => portAt(S.homes[a]) - portAt(S.homes[b])),
    short = { pilot: 'Pilot', cargo: 'Cargo', laptop: 'Laptop', line: 'Outside' },
    long = { pilot: 'pilot computer', cargo: 'cargo computer', laptop: 'laptop', line: 'outside line' },
    pull = Object.fromEntries(all.map((k) => [k, ports()[k] ? 0 : 1])); // how far out each one is, from 0 to 1
  sprung();
  show(
    `<h2 style="padding-right:54px">${o.title}</h2><div class="ports pulls"><canvas aria-hidden="true"></canvas>${all
      .map(
        (k) =>
          `<button data-lead="${k}" style="left:${portAt(S.homes[k]) * 100 - 8}%"><b>${short[k]}</b><i></i></button>`,
      )
      .join('')}</div><p class="tip" id="log" aria-live="polite"></p><div class="row" id="end"></div>`,
    { wide: 1 },
  );
  const log = $('#log'),
    at = (k) => panel.querySelector(`[data-lead="${k}"]`);
  function paint(words) {
    for (const k of all) {
      at(k).setAttribute('aria-pressed', !!ports()[k]);
      at(k).setAttribute(
        'aria-label',
        `${cap(long[k])}: ${ports()[k] ? 'plugged in. Pull it out' : 'out. Plug it in'}`,
      );
      at(k).querySelector('i').textContent = ports()[k] ? 'in' : 'out';
    }
    log.innerHTML = words || o.words();
    const row = $('#end'),
      was = document.activeElement?.id;
    row.innerHTML = o.row() + READ();
    const r = row.querySelector('[data-read]');
    if (r) r.onclick = read;
    o.wire();
    if (was && row.querySelector('#' + was)) row.querySelector('#' + was).focus({ preventScroll: true });
  }
  for (const k of all)
    at(k).onclick = () => {
      const no = !ports()[k] && o.refuse?.(k);
      if (no) {
        tone(95, 0.16, 0, 'sine', 0.3, 60);
        return paint(no);
      }
      S.ports[k] = ports()[k] ? null : S.homes[k];
      tone(ports()[k] ? 1900 : 700, 0.03, 0, 'square', 0.07);
      tone(ports()[k] ? 950 : 350, 0.05, 0.045, 'square', 0.08);
      o.moved?.(k);
      list();
      paint();
    };
  paint();
  choices('[data-lead], #end button');
  keysFor();
  (function animate() {
    if (!log.isConnected || shade.hidden) return;
    redraw(panel.querySelector('.ports canvas'), (g, w, h) => {
      const s = Math.min(w * 0.0031, (h / 250) * 1.1),
        y = h * 0.4,
        { lit } = boxLinks();
      closeBox(g, w, s, y);
      for (const p of [...LANS, 'wan']) {
        const x = portAt(p) * w,
          k = all.find((c) => S.homes[c] === p);
        closeSocket(g, x, y, s);
        g.save();
        g.translate(x, y - 34 * s);
        g.scale(s * 0.55, s * 0.55);
        linkLight(g, 0, 0, k && lit[k] ? 1 : 0, t);
        g.restore();
        if (!k) continue;
        pull[k] += ((ports()[k] ? 0 : 1) - pull[k]) * (still ? 1 : 0.25);
        g.save();
        g.translate(x, y);
        g.scale(s, s);
        const d = pull[k] * 46; // its plug drops down out of the socket
        P(g, `M0 ${14 + d}V200`, null, 15);
        P(g, `M0 ${14 + d}V200`, null, 8, LEAD_HUE[k]);
        R(g, -14, 4 + d, 28, 30, 3, '#dfe9dd', 3.5);
        g.restore();
      }
    });
    requestAnimationFrame(animate);
  })();
}
