/* ---------- the cargo ship (place: 'cargo'), as in a home with two boxes: a modem, and a router that does the Wi-Fi too. No switch.
   Three rooms in a line: the airlock, with the shuttle docked outside it, the cargo bay and the cockpit. It is on the same map as the
   big ship, CX along, and the numbers after CX are those of the agreed picture (design 8). It has a canvas of its own ---------- */
const CX = 3400,
  CARGO_ROOMS = [
    { n: 'Airlock', x: CX + 388, y: 408, w: 130, h: 304, f: '#8a4b2d', wall: '#5d3320' },
    { n: 'Cargo bay', x: CX + 536, y: 330, w: 610, h: 460, f: '#5f6a64', wall: '#39443f' },
    { n: 'Cockpit', x: CX + 1164, y: 330, w: 400, h: 460, f: '#66736b', wall: '#3f4b45' },
  ],
  /* the router's four sockets, left to right, how far along each one is, and the colour of the cable in it */
  RSOCK = { cargo: -36, helm: -15, autopilot: 6, wan: 34 },
  RHUE = { cargo: '#d8a13a', helm: '#8fb35a', autopilot: '#e08fb0', wan: '#5cc8f2' },
  RLAN = { cargo: 'LAN 1', helm: 'LAN 2', autopilot: 'LAN 3', wan: 'WAN' },
  CDISH = [CX + 1386, 268],
  CEARTH = [CX + 1590, 96];
/* every cable, from the device to its socket on the router. They nest inside each other and never cross */
const CWIRE = {
    cargo: [
      [CX + 1015, 416],
      [CX + 1015, 484],
      [CX + 1204, 484],
      [CX + 1204, 397],
    ],
    helm: [
      [CX + 1532, 560],
      [CX + 1532, 508],
      [CX + 1225, 508],
      [CX + 1225, 397],
    ],
    autopilot: [
      [CX + 1512, 394],
      [CX + 1512, 486],
      [CX + 1246, 486],
      [CX + 1246, 397],
    ],
    wan: [
      [CX + 1352, 399],
      [CX + 1352, 464],
      [CX + 1274, 464],
      [CX + 1274, 397],
    ],
  },
  CLINE = [[CX + 1386, 346], CDISH], // from the top of the modem up through the roof to the dish
  CTHING = { cargo: 'cargo', helm: 'chelm', autopilot: 'autopilot' }; // which thing in STUFF is at the end of each cable

/* What works. Turned off, or not linked, is in S.off (crouter, cmodem, and a device that has lost its link), and pulled out of
   its socket is in S.pulled. Everything drawn, and where every message stops, is worked out from this */
function cargoLinks() {
  const off = S?.off || {},
    pulled = S?.pulled || {},
    router = !off.crouter,
    modem = !off.cmodem && S?.wan !== false,
    lit = { router, modem, line: modem, wan: router && modem && !pulled.wan };
  for (const k of ['cargo', 'helm', 'autopilot']) lit[k] = router && !off[CTHING[k]] && !pulled[k];
  return lit;
}
/* A message between 'cargo', 'helm', 'autopilot' and 'earth': the way it goes, as far as it gets, and whether it arrives.
   `from` can also be a list of points, such as the radio leg from the tablet to the router's aerials */
function cargoTrip(from, to) {
  const on = cargoLinks(),
    way = (k) => (k === 'earth' ? [CEARTH, ...rev(CLINE), ...CWIRE.wan] : CWIRE[k]), // from the device to the router
    a = Array.isArray(from) ? from : way(from),
    there = a[a.length - 1];
  if (!Array.isArray(from) && !on[from]) return { path: [a[0], [a[0][0], a[0][1] - 1]], ok: false }; // it cannot even leave
  if (!on.router) return { path: a, ok: false };
  if (to === 'earth') {
    const ok = on.wan;
    return { path: ok ? [...a, ...rev(way('earth'))] : [...a, [there[0], there[1] - 14]], ok };
  }
  return on[to] ? { path: [...a, ...rev(way(to))], ok: true } : { path: [...a, [there[0], there[1] - 14]], ok: false };
}
/* the radio in the router. It is small, and the ship is small, so it fades fast: four bars in the cockpit, one at the far end of
   the bay, none in the airlock */
const CARGO_RADIO = { x: CX + 1240, y: 440, fade: 0.09, aerial: [CX + 1240, 330], on: () => cargoLinks().router };
/* every Wi-Fi that can be heard on board. Ours comes from the router. Null's is loud, from somewhere just outside the nose: four bars
   at the autopilot and beside Beacon, and none at the far end of the bay. Killbot 3's karaoke machine is quiet */
const CARGO_NETS = {
  ship: { name: 'Cargo Ship', lock: 1 },
  other: { name: 'not_null', from: { x: CX + 1700, y: 840, walls: 1, power: 140 } },
  karaoke: { name: 'K3 karaoke', lock: 1, from: { x: CX + 846, y: 762, power: 92 } },
};
/* a message from the tablet: by radio to the router's aerials, then by cable */
function cargoRadioTrip(to) {
  const air = [inHand(), CARGO_RADIO.aerial];
  if (!signal(S.x, S.y)) return { path: [air[0], [air[0][0], air[0][1] - 1]], radio: 1, ok: false }; // nothing can hear it
  return { ...cargoTrip([...air, [CX + 1240, 400]], to), radio: 1 };
}

/* ---- what is drawn ---- */
const lan = (k) => (k === 'wan' ? taught('wan') : taught('lan'));
Object.assign(GEAR, {
  /* the router: three LAN sockets and one WAN, with a link light over each, two aerials, and a sticker for the Wi-Fi's name */
  crouter(g, t, o = {}) {
    const on = cargoLinks();
    cabinet(g, 96);
    P(g, 'M-38 -78V-116M38 -78V-116', null, 8);
    if (taught('wifi') && on.router) for (const x of [-38, 38]) C(g, x, -118, 4, '#6fe3ff', 2.5);
    R(g, -52, -82, 104, 48, 9, '#e6ece2');
    R(g, 40, -76, 7, 7, 2, on.router ? '#f5a92f' : '#4a4f4b', 2); // is it on at all?
    if (lan('lan')) T(g, 'LAN', -15, -71, 10, '#a85d00');
    if (lan('wan')) T(g, 'WAN', 34, -71, 10, '#0f5f86');
    P(g, 'M20 -80V-38', null, 2, '#0c121055');
    for (const k in RSOCK) {
      socket(g, RSOCK[k], -45, S?.pulled?.[k] ? null : RHUE[k]);
      lamp(g, RSOCK[k], -59, k === 'wan' ? on.wan : on[k], t, 0.7);
    }
    R(g, -30, -26, 60, 15, 3, '#f1f4ee', 2); // the sticker on the front
    if (taught('wifi')) T(g, 'Cargo Ship', 0, -18, 9.5, '#1f2a26');
    if (o.face) {
      R(g, -36, -80, 72, 44, 8, '#e6ece2', 0);
      face(g, 0, -58, t, o.face);
    }
  },
  /* the modem: power, the line from outside, and the cable to the router */
  cmodem(g, t, o = {}) {
    const on = cargoLinks();
    cabinet(g, 74);
    R(g, -34, -96, 68, 62, 8, '#2b3f4a');
    R(g, -27, -89, 54, 17, 3, '#101a1f', 2.5);
    [on.modem, on.line, on.wan].forEach((v, i) => C(g, -16 + i * 16, -80.5, 4.5, v ? '#5cc8f2' : '#22343b', 2));
    P(g, 'M-6 -56Q1 -67 8 -56T22 -56', null, 4, on.line ? '#5cc8f2' : '#3b5560');
    socket(g, -14, -43, RHUE.wan);
    lamp(g, -24, -56, on.wan, t, 0.8);
    if (o.face) face(g, 0, -70, t, o.face);
  },
  /* the autopilot. It is asleep in these missions, so its screen is dark, but it has a link light like anything else */
  autopilot(g, t, o = {}) {
    const on = cargoLinks().autopilot;
    cabinet(g, 96);
    R(g, -48, -126, 96, 88, 10, '#37433e');
    R(g, -40, -118, 80, 56, 4, '#101a17', 3);
    if (o.face) face(g, 0, -90, t, o.face);
    else if (S && mission().screen)
      mission().screen(g, t); // what it is set to, once a mission shows it. The screen is 80 by 56, centred on 0, -90
    else T(g, 'z z z', 0, -90, 13, '#3d5a52');
    led(g, -20, -50, 22, 7, '#3d5a52');
    socket(g, 22, -48, RHUE.autopilot);
    lamp(g, 6, -48, on, t, 0.7);
  },
  /* the helm, side on, as on the bridge of the big ship */
  chelm(g, t, o = {}) {
    g.scale(0.86, 0.86);
    GEAR.helm(g, t, { down: o.down });
    if (o.face) face(g, 18, -150, t, o.face);
  },
  cchair(g) {
    GEAR.chair(g);
  },
  /* the five killbots in a row. K-1, the furthest from the router, can be moved: S.k1 is how far along it is */
  kbots(g, t, o = {}) {
    const k1 = S?.k1 ?? -168;
    kbotAt += still ? k1 - kbotAt : (k1 - kbotAt) * Math.min(1, frameDt * 2.4);
    BOTS.forEach((b, i) => {
      g.save();
      g.translate(i ? b : kbotAt, 0);
      g.scale(0.95, 0.95);
      killbot(g, t + i * 0.7, { ...o, n: i + 1 });
      g.restore();
    });
  },
  /* the switches by the airlock's outer door. A tick says the shuttle is sealed on */
  seal(g, t, o) {
    GEAR.dock(g, t, o);
  },
});
let kbotAt = -168;
GEAR.chelm.fit = [210, 86]; // how tall it is, and how far down its feet are from the middle, for a picture of it on its own
/* the engines on the sides. Weak cargo engines, but with a neon green plasma flare, which only grows once S.flying is set */
let thrust = 0.38, // how big the flares are: a faint glow, or full neon green once S.flying is set
  cruise = 0; // how far the Star Cruiser has come into view, from 0 to 1
function sideEngine(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(1.05, 1.05);
  const big = thrust,
    f = still ? 0 : Math.sin(t * 11 + s) * 7 + Math.sin(t * 23 + s * 2) * 4,
    L = (128 + f) * big;
  const q = g.createRadialGradient(-112, 0, 4, -112, 0, 118 * big);
  q.addColorStop(0, `rgba(57,255,20,${0.47 * big})`);
  q.addColorStop(1, 'rgba(57,255,20,0)');
  C(g, -112, 0, 118 * big, q, 0);
  const jet = (h, l, c) =>
    P(g, `M-100 ${-h}Q${-100 - l * 0.55} ${-h * 0.95} ${-100 - l} 0Q${-100 - l * 0.55} ${h * 0.95} -100 ${h}Z`, c, 0);
  jet(30, L, '#39ff1466');
  jet(21, L * 0.78, '#39ff14');
  jet(10, L * 0.5, '#eaffd9');
  if (S?.flying)
    for (let i = 0; i < 3; i++) {
      const a = still ? i / 3 : (t * 0.9 + i / 3) % 1;
      C(g, -190 - a * 70, (i - 1) * 9, 5 * (1 - a) + 1, '#8dff6b', 0);
    }
  P(g, `M-44 ${-s * 26}L-58 ${-s * 62}H66L52 ${-s * 26}Z`, '#59665f', 6);
  P(g, 'M-72 -26L-104 -35V35L-72 26Z', '#39443f', 6);
  P(g, 'M-104 -29V29', null, 7, '#39ff14');
  P(g, 'M-76 -34H66Q116 -26 122 0Q116 26 66 34H-76Z', '#b5672c', 6);
  P(g, 'M-66 -25H62', null, 5, '#ffffff44');
  R(g, -52, -34, 20, 68, 0, '#f5a92f', 5);
  for (let i = 0; i < 3; i++) P(g, `M${-10 + i * 20} -12V14`, null, 5, '#0005');
  g.restore();
}
/* The two doors that slide: the airlock's inner one, and a sturdier one for the cockpit, which the ship is flown from.
   They open for somebody who walks up and shut behind them. Neither ever locks */
const CDOORS = [
    { x: CX + 527, y: 590, h: 110 },
    { x: CX + 1155, y: 590, h: 130, strong: true },
  ],
  cajar = [0, 0];
function cargoDoors(g, dt) {
  CDOORS.forEach(({ x, y, h, strong }, i) => {
    const want = S && mode !== 'title' && Math.abs(S.x - x) < 85 && S.y > y - 25 && S.y < y + h + 45 ? 1 : 0;
    cajar[i] += (want - cajar[i]) * (still ? 1 : 1 - Math.exp(-dt * 11));
    const half = (h / 2) * (1 - 0.86 * cajar[i]),
      w = strong ? 40 : 30;
    for (const top of [y, y + h - half]) {
      R(g, x - w / 2, top, w, half, 4, strong ? '#4c5952' : '#8b9a92', 4.5);
      if (strong && half > 24) hazard(g, x - w / 2 + 5, top === y ? top + half - 16 : top + 7, w - 10, 9);
    }
    if (!strong && half > 34) P(g, `M${x} ${y + 14}V${y + half - 9}M${x} ${y + h - half + 9}V${y + h - 14}`, null, 4);
    if (strong) {
      // a heavy frame and a lamp over it: red shut, green open
      P(g, `M${x - 24} ${y - 2}H${x + 24}M${x - 24} ${y + h + 2}H${x + 24}`, null, 9);
      R(g, x - 9, y - 30, 18, 14, 4, '#1a1f1d', 3);
      C(g, x, y - 23, 4.5, cajar[i] > 0.5 ? '#8ff0a0' : '#e5482f', 0);
    } else for (const k of [y - 6, y + h + 6]) C(g, x, k, 3.4, cajar[i] > 0.5 ? '#8ff0a0' : '#e5482f', 2);
  });
}
/* a doorway between two rooms, at x, from y down h */
function cargoDoor(g, x, y, h, f) {
  R(g, x - 14, y, 28, h, 0, f, 0);
  P(g, `M${x - 14} ${y}H${x + 14}M${x - 14} ${y + h}H${x + 14}`, null, 6);
  hazard(g, x - 14, y - 9, 28, 9);
  hazard(g, x - 14, y + h, 28, 9);
}
function cargoCrate(g, x, y, w, h, c) {
  R(g, x, y, w, h, 5, c, 4.5);
  R(g, x + 5, y + 5, w - 10, 9, 2, '#ffffff33', 0);
  P(g, `M${x + 10} ${y + 26}H${x + w - 10}M${x + 10} ${y + h - 14}H${x + w - 10}`, null, 3.5, '#0004');
}
let holdArt = null; // the parts of the cargo ship that never change, painted once
const HOLD = [CX, 30, CX + 1760, 1000];
function paintHold() {
  const [x0, y0, x1, y1] = HOLD,
    k = Math.min(sc * dpr, 2.5, Math.sqrt(6e6 / ((x1 - x0) * (y1 - y0))));
  holdArt = holdArt || document.createElement('canvas');
  holdArt.width = (x1 - x0) * k;
  holdArt.height = (y1 - y0) * k;
  holdArt.box = [x0, y0, x1 - x0, y1 - y0];
  const g = holdArt.getContext('2d');
  g.lineCap = g.lineJoin = 'round';
  g.scale(k, k);
  g.translate(-x0, -y0);
  g.translate(CX, 0);
  P(g, 'M372 392H520V312H1580Q1682 400 1690 560Q1682 720 1580 808H520V728H372Z', '#b5672c', 7); // the hull
  P(g, 'M520 790H1590L1580 808H520Z', '#0003', 0);
  g.translate(-CX, 0);
  for (const q of CARGO_ROOMS) paintRoom(g, q);
  g.translate(CX, 0);
  P(g, 'M1574 352Q1656 430 1662 560Q1656 690 1574 768Z', '#123a44', 6); // the window
  P(g, 'M1598 410Q1634 470 1638 530', null, 6, '#6fe3ff88');
  hazard(g, 374, 500, 16, 126); // the outer door, with the shuttle sealed on behind it
  cargoDoor(g, 527, 590, 110, '#8a4b2d');
  cargoDoor(g, 1155, 590, 130, '#66736b');
  for (const [s, x, y] of [
    ['AIRLOCK', 453, 690],
    ['CARGO BAY', 1050, 598],
    ['COCKPIT', 1260, 764],
  ])
    T(g, s, x, y, 26, '#ffffff66');
  // a shallow cradle against the near wall for each killbot, as it is being delivered
  for (const b of BOTS) {
    const x = 846 + b;
    R(g, x - 38, 700, 76, 82, 8, '#00000033', 0);
    P(g, `M${x - 38} 708V782H${x + 38}V708`, null, 9);
    P(g, `M${x - 38} 708V782H${x + 38}V708`, null, 4, '#8b9a92');
    R(g, x - 30, 768, 60, 10, 3, '#f5a92f', 3);
  }
  cargoCrate(g, 560, 420, 92, 84, '#7d8f4e');
  cargoCrate(g, 664, 436, 74, 68, '#f5a92f');
  cargoCrate(g, 750, 420, 92, 84, '#4f7f8c');
  // the dish on the roof, over the modem
  R(g, 1366, 300, 40, 16, 4, '#4c5952');
  P(g, 'M1386 300V234', null, 10);
  P(g, 'M1386 300V234', null, 4, STEEL);
  P(g, 'M1346 196Q1368 252 1430 234Q1400 194 1346 196Z', STEEL, 5);
  // the shuttle, docked outside the airlock, its door against the outer door, with its name the right way round
  g.save();
  g.translate(372, 562);
  g.scale(-0.82, 0.82);
  g.translate(-2640, -1085);
  shuttleHull(g);
  g.restore();
  T(g, 'SHUTTLE', 250, 546, 19, '#39443f');
}
Object.assign(PLACES, {
  cargo: {
    rooms: CARGO_ROOMS,
    walls: { Cockpit: 0, 'Cargo bay': 1, Airlock: 2 }, // steel walls between each room and the router
    radio: CARGO_RADIO,
    radioTrip: cargoRadioTrip,
    crew: ['beacon', 'spool', 'crumb'], // who can be on board. Each mission's places says who is
    /* the camera stays inside this. While the ship flies there is room ahead of it for the Star Cruiser */
    get bounds() {
      return S?.flying ? [HOLD[0], HOLD[1], CX + 2400, HOLD[3]] : HOLD;
    },
    /* On a tablet or a laptop the whole ship fits on the screen, and the camera stays still. On a phone it would be tiny, so the
       camera follows the player. While it flies nobody walks, so it can be smaller, with the Star Cruiser ahead */
    get view() {
      const v = S?.flying ? FLY_VIEW : CARGO_VIEW,
        [x0, y0, x1, y1] = v;
      return vw > 620 && Math.min(vw / (x1 - x0), (vh - 52) / (y1 - y0)) >= (S?.flying ? 0.38 : 0.5) ? v : null;
    },
    least: 0.4,
    floor: [
      [CX + 410, 532, CX + 498, 696], // the airlock
      [CX + 480, 600, CX + 580, 690],
      [CX + 560, 425, CX + 1122, 774], // the cargo bay
      [CX + 1100, 605, CX + 1215, 705],
      [CX + 1188, 425, CX + 1540, 774], // the cockpit
    ],
    blocks: [
      [CX + 552, 400, CX + 850, 512], // crates
      [CX + 720, 734, CX + 1052, 774], // the killbots, all but K-1
      [CX + 1500, 670, CX + 1580, 745], // the helm
      [CX + 1408, 650, CX + 1474, 700], // the captain's chair
    ],
    things: {
      cargo: { name: 'cargo computer', x: CX + 1040, y: 440, hw: 46, kind: 'spot' },
      crouter: { name: 'router', x: CX + 1240, y: 440, hw: 52, kind: 'spot' },
      cmodem: { name: 'modem', x: CX + 1366, y: 440, hw: 36, kind: 'spot' },
      autopilot: { name: 'autopilot', x: CX + 1490, y: 440, hw: 48, kind: 'spot' },
      chelm: { name: 'helm', x: CX + 1530, y: 730, hw: 40, kind: 'spot', ay: 40, wide: 20 },
      cchair: { name: 'captain’s chair', x: CX + 1440, y: 690, hw: 30, kind: 'spot' },
      kbots: { name: 'killbots', x: CX + 846, y: 762, hw: 196, kind: 'spot', ay: -82, wide: 120, aired: 1 },
      seal: { name: 'airlock', x: CX + 453, y: 520, hw: 30, kind: 'spot' },
    },
    lit: cargoLinks, // for the cargo computer, which 33-shuttle.js draws
    hue: RHUE,
    plugged: (id) => !S?.pulled?.[id],
    paint: paintHold,
    behind(g) {
      const e = still ? 1 : 1 - Math.exp(-frameDt * 0.9);
      thrust += ((S?.flying ? 1 : 0.38) - thrust) * e;
      cruise = S?.flying ? cruise + (1 - cruise) * (still ? 1 : 1 - Math.exp(-frameDt * 0.5)) : 0;
      if (S?.flying && !still) drift += frameDt * 300 * thrust; // the stars stream past
      if (cruise > 0.01) starCruiser(g, CX + 2090 + 700 * (1 - cruise) ** 2, 560, 0.24 + 0.16 * cruise);
      for (const s of [-1, 1]) sideEngine(g, CX + 740, s < 0 ? 246 : 874, s);
      g.drawImage(holdArt, ...holdArt.box);
      cargoDoors(g, frameDt);
      const on = cargoLinks(),
        [x, y] = CEARTH;
      if (taught('wifi') && on.router && !mail) {
        // the router's radio, all round it
        for (let i = 0; i < 3; i++) {
          const a = still ? i / 3 : (t * 0.35 + i / 3) % 1;
          C(g, ...CARGO_RADIO.aerial, 60 + a * 330, null, 4, `rgba(111,227,255,${((1 - a) * 0.3).toFixed(2)})`);
        }
      }
      if (on.line) {
        g.setLineDash([9, 10]);
        g.lineDashOffset = still ? 0 : -t * 40;
        P(g, `M${CDISH[0] + 18} ${CDISH[1] - 64}L${x - 38} ${y + 16}`, null, 4, '#5cc8f2cc');
        g.setLineDash([]);
      }
      globe(g, x, y, 40);
      if (taught('earth')) T(g, 'Earth', x, y + 62, 22, '#dff1fa');
    },
    among: (L) => L.push({ y: 441, f: () => cargoWires(g) }), // over the things on the back wall, and under everybody
    use: cargoUse,
    action: (id) =>
      ({
        seal: 'Check the door',
        cchair: 'Sit down',
        cargo: 'Check the computer',
        chelm: 'Check the helm',
        kbots: 'Look at the killbots',
        crouter: 'Check the router',
        cmodem: 'Check the modem',
      })[id],
  },
});
const CARGO_VIEW = [CX + 170, 110, CX + 1700, 900],
  FLY_VIEW = [CX + 300, 110, CX + 2380, 900];
/* the Star Cruiser from outside, nose to the left, facing the cargo ship, or to the right with face = 1. 1,300 wide at s = 1.
   From the agreed picture */
function starCruiser(g, x, y, s, face = -1) {
  g.save();
  g.translate(x, y);
  g.scale(face * s, s);
  for (const y of [-120, 0, 120]) {
    const L = 130 + (still ? 0 : Math.sin(t * 9 + y) * 9);
    P(
      g,
      `M-566 ${y - 31}Q${-566 - L * 0.6} ${y - 25} ${-566 - L} ${y}Q${-566 - L * 0.6} ${y + 25} -566 ${y + 31}Z`,
      '#a77bff88',
      0,
    );
    P(
      g,
      `M-566 ${y - 15}Q${-566 - L * 0.4} ${y - 12} ${-566 - L * 0.6} ${y}Q${-566 - L * 0.4} ${y + 12} -566 ${y + 15}Z`,
      '#efe4ff',
      0,
    );
    P(g, `M-500 ${y - 30}L-572 ${y - 48}V${y + 48}L-500 ${y + 30}Z`, '#4c5952', 6);
    R(g, -580, y - 48, 16, 96, 6, '#a77bff', 4);
  }
  for (const k of [-1, 1]) {
    g.save();
    g.scale(1, k);
    P(g, 'M-330 190H250V236H-330Z', '#59665f', 6);
    P(g, 'M-400 230H300L350 262V330L300 362H-400L-440 330V262Z', k < 0 ? '#aab8ac' : '#8b9a92', 6);
    P(g, 'M-392 244H292', null, 5, '#ffffff55');
    for (let i = 0; i < 7; i++) R(g, -370 + i * 92, 280, 58, 34, 6, '#123a44', 4);
    g.restore();
  }
  R(g, -510, -206, 830, 412, 28, '#c9d3c4', 7);
  for (const [c, x, y] of [
    ['#7c5a4b', -470, -172],
    ['#4b7078', -70, -172],
    ['#68764b', -470, 62],
    ['#8a7a52', -70, 62],
  ]) {
    R(g, x, y, 370, 110, 8, c, 5);
    R(g, x + 6, y + 6, 358, 14, 4, '#ffffff22', 0);
  }
  R(g, -470, -42, 770, 84, 8, '#66736b', 5);
  g.save();
  g.scale(face, 1); // its name the right way round
  T(g, 'STAR CRUISER', -85 * face, 2, 44, '#ffffffbb');
  g.restore();
  R(g, 318, -60, 60, 120, 4, '#8b9a92', 6);
  P(g, 'M374 -210L600 -104V104L374 210Z', '#c9d3c4', 7);
  P(g, 'M420 -158L578 -84V84L420 158Z', '#66736b', 5);
  P(g, 'M530 -112Q640 0 530 112L596 92Q668 0 596 -92Z', '#123a44', 6);
  hazard(g, 322, -56, 14, 112);
  g.restore();
}
/* every cable, over the things on the wall and under the player. A cable pulled out of the router hangs down from its device */
function cargoWires(g) {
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
  for (const k in CWIRE) {
    if (!S?.pulled?.[k]) {
      line(CWIRE[k], RHUE[k]);
      continue;
    }
    const [a, b] = CWIRE[k],
      end = [b[0] + (k === 'cargo' ? 60 : -60), b[1] + 26];
    line([a, b, end], RHUE[k]);
    g.save();
    g.translate(...end);
    g.rotate(k === 'cargo' ? 0.6 : -0.6);
    R(g, -3, -7, 18, 14, 2, '#dfe9dd', 3);
    g.restore();
  }
  line(CLINE, RHUE.wan);
}
/* ---- what the things on board say, if the mission says nothing ---- */
function cargoUse(id) {
  const on = cargoLinks(),
    lamp = (v) => `<i class="lamp${v ? ' on' : ''}" role="img" aria-label="Link light ${v ? 'on' : 'off'}"></i>`;
  if (id === 'seal') {
    show(`${head('Airlock')}<p class="tip">Sealed. The shuttle is right outside.</p>${OK()}`);
    gearPic('seal', 0.95, 44);
  } else if (id === 'autopilot') {
    if (taught('null')) return false; // a mission about it says what it is set to
    show(`${head('Autopilot')}<p class="tip">Asleep. That is a job for another day.</p>${OK()}`);
    gearPic('autopilot', 0.8, 48);
  } else if (id === 'cchair') {
    const n = (S.sat = (S.sat || 0) + 1);
    talk(
      'beacon',
      ['That is my chair.', 'It is still my chair.', 'I can see you there, you know.'][Math.min(n, 3) - 1],
    );
    return true;
  } else if (id === 'crouter') {
    show(
      `${head('Router')}<dl class="facts">${Object.keys(CTHING)
        .map((k) => `<dt>${RLAN[k]}</dt><dd>${lamp(on[k])}${cap(STUFF[CTHING[k]].name)}</dd>`)
        .join(
          '',
        )}<dt>WAN</dt><dd>${lamp(on.wan)}Modem</dd>${fact('Wi-Fi', 'Cargo Ship', 'wifi')}</dl><p class="tip">${both(
        'The <b>router</b> joins everything on board, and passes messages in and out.',
        'The <b>router</b>: three LAN sockets for the ship’s own devices, and one WAN socket for the way out.',
      )}${taught('wifi') ? ' ' + both('It does the Wi-Fi as well.', 'Its two aerials make the Wi-Fi too.') : ''}</p>${OK()}`,
    );
    gearPic('crouter', 1.02, 44);
  } else if (id === 'cmodem') {
    show(
      `${head('Modem')}<dl class="facts"><dt>Power</dt><dd>${on.modem ? 'On' : 'Off'}</dd><dt>Line to Earth</dt><dd>${on.line ? 'On' : 'Off'}</dd></dl><p class="tip">${both(
        'The <b>modem</b> joins the ship to Earth. The line comes in from the dish on the roof.',
        'The <b>modem</b> translates between the line from the dish and the cable to the router.',
      )}</p>${OK()}`,
    );
    gearPic('cmodem', 0.95, 46);
  } else if (id === 'cargo' || id === 'chelm') {
    const k = id === 'cargo' ? 'cargo' : 'helm';
    show(
      `${head(cap(STUFF[id].name))}<dl class="facts"><dt>Network</dt><dd>${on[k] ? 'Connected' : 'Not connected'}</dd><dt>Link light</dt><dd>${lamp(on[k])}${on[k] ? 'On' : 'Off'}</dd></dl><p class="tip">${
        id === 'cargo' ? 'It knows what is in every crate.' : 'Beacon steers from here.'
      }</p>${OK()}`,
    );
    gearPic(id, id === 'cargo' ? 0.8 : 0.5, id === 'cargo' ? 46 : 60);
  } else if (id === 'kbots') {
    show(
      `${head('Killbots')}<dl class="facts"><dt>Status</dt><dd>Waiting to be delivered</dd>${fact('Connection', 'Wi-Fi only', 'wifi')}</dl><p class="tip">${pick(['K-1 is at the back. K-1 is always at the back.', 'K-3 would like to know if it is lunchtime.', 'K-5 is asleep. Do not wake K-5.'])}</p>${OK()}`,
    );
    icon($('#pic'), (g, w, h) => {
      g.translate(w / 2, h * 0.94);
      g.scale(w / 160, w / 160);
      killbot(g, 1, { n: 1 });
    });
  } else return false;
  $('#ok').onclick = shut;
  return true;
}
