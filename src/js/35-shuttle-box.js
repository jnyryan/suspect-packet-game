/* ---------- the shuttle with one box (place: 'shuttle'), as in most homes: two computers, a table for the laptop, and the box.
   33-shuttle.js paints the cabin, and the two computers. ---------- */
const BOX = { x: 3060, y: 1000 },
  PORT_Y = 954, // every socket on the box is this high
  PORTS = { lan1: 3000, lan2: 3022, lan3: 3044, lan4: 3066, wan: 3110 }, // and this far along
  LANS = ['lan1', 'lan2', 'lan3', 'lan4'],
  DESK = { x: 3033, y: 1228 }, // the tech workstation, against the front wall
  HELM = { x: 3328, y: 1131 }, // the helm, standing in the nose, with the pilot computer built in
  LEAD_HUE = { pilot: '#e08fb0', cargo: '#d8a13a', laptop: '#8fb35a', line: '#5cc8f2' };
/* S.ports says which socket each cable is in: pilot, cargo, laptop and line (the line from outside). One that is missing is loose.
   Everything drawn, and where every message stops, is worked out from it */
const ports = () => S?.ports || { pilot: 'lan4', cargo: 'lan1', line: 'wan' }; // the pilot's helm is on the right, so its cable never crosses the cargo computer's
function boxLinks() {
  const p = ports(),
    at = {}, // what is in each socket
    lit = {}; // whose link light is on: a cable in a socket that suits it, with something awake at the far end
  for (const k in p) if (p[k]) at[p[k]] = k;
  for (const k in p)
    lit[k] =
      !!p[k] &&
      (k === 'line' ? p[k] === 'wan' && !lineOff() : p[k] !== 'wan') &&
      (k !== 'laptop' || !S?.plugs || !!S.plugs.net);
  return { at, lit };
}
/* S.bb is 0 once the broadband cable has been pulled out at the post, and S.line is 'dish' once the gateway has been changed over
   to the dish on the roof, as in Unplugged. With the cable pulled out and no dish, nothing comes in from outside. The dish needs a clear
   view of the sky, so in the hangar it works only once the big door is open (S.hangar) and it has found the satellite (S.seek is gone).
   lineOff() is whether nothing is plugged in from outside: the outside light is off. With the dish chosen the light is on, even while the
   dish cannot see the sky (skyShut()): that stops a message at the dish, not at the gateway */
const lineOff = () => !!S && S.line !== 'dish' && S.bb === 0;
const skyShut = () => !!S && S.line === 'dish' && docked() && (!S.hangar || !!S.seek);
const SKY_STOP = 3722, // where the dish's waves stop: the shut hangar door
  SAT = [3940, 742]; // the satellite, in the sky past the open hangar door
/* which way the dish points: up at the satellite from the hangar, and back at Earth anywhere else */
const AIM = () => (docked() ? -0.6 : -2.65);
/* the two ends of the dashed link, at the dish and at Earth or the satellite. It is drawn between them, and messages go along it */
const BEAM = () => [DISH[0] + 36 * Math.cos(AIM()), DISH[1] + 36 * Math.sin(AIM())],
  BEAM_FAR = () => (docked() ? [SAT[0] - 6, SAT[1] + 20] : [EARTH[0] - 18, EARTH[1] + 16]);
/* In the three missions on Earth, and in Explore, the shuttle is parked in a hangar at the repair depot, and the line from outside is a
   broadband cable from a post on the hangar floor into the shuttle's roof, until Unplugged changes it over. Anywhere else the line comes by the dish */
const docked = () => !!S && (!!mission().dock || (!!mission().free && S.where === 'shuttle')); // in First Hello, No New Jobs, Unplugged and Explore
const WALLBOX = [LINE_X, 792]; // the post on the hangar floor where the broadband cable starts
/* the line from outside, as far as the foot of its drop into the cabin */
const drop = () =>
  !docked() || S?.line === 'dish'
    ? [
        [DISH[0] - 8, 866], // from the foot of the dish, along the roof
        [LINE_X, 866],
      ]
    : S?.bb === 0
      ? [
          [LINE_X + 70, 872],
          [LINE_X + 30, 866],
          [LINE_X, 884],
        ] // pulled out at the post: its end lies on the roof
      : [WALLBOX, [LINE_X, 858], [LINE_X, 884]];
/* what each socket is called. The one over the way out is shut away in First Hello */
const socketName = (k) =>
  k !== 'wan' ? 'Socket ' + k.slice(3) : S.door === 'shut' ? 'Closed socket' : 'Outside socket';
/* a cable from its device to its socket, as a line of points */
function lead(k, port = ports()[k]) {
  const x = PORTS[port];
  if (k === 'cargo')
    return [
      [2825, 975],
      [2825, 1024],
      [x, 1024],
      [x, PORT_Y],
    ];
  if (k === 'pilot')
    return [
      [HELM.x - 22, HELM.y - 18],
      [HELM.x - 64, HELM.y - 18],
      [HELM.x - 64, 1024],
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
  return port === 'wan'
    ? [...drop(), [LINE_X, PORT_Y], [x, PORT_Y]]
    : [...drop(), [LINE_X, 900], [x, 900], [x, PORT_Y]];
}
const looseLine = () => [...drop(), [LINE_X, 990], [LINE_X - 5, 1024], [LINE_X - 15, 1040]]; // fallen out: its plug on the floor
/* S.homes says which socket each cable belongs in, in a mission where every one of them can be pulled out and put back. A cable that
   is out then lies on the floor by its own computer. cablePanel() is the close-up for that */
const LOOSE = {
  cargo: [
    [2825, 975],
    [2825, 1024],
    [2848, 1034],
    [2860, 1046],
  ],
  pilot: [
    [HELM.x - 22, HELM.y - 18],
    [HELM.x - 42, HELM.y - 18],
    [HELM.x - 58, HELM.y - 6],
    [HELM.x - 68, HELM.y + 4],
  ],
  laptop: [
    [DESK.x + 4, DESK.y - 52],
    [DESK.x - 16, DESK.y - 40],
    [DESK.x - 32, DESK.y - 34],
  ],
};
/* a message from one of pilot, cargo, laptop or earth to another: the way it goes, as far as it gets, and whether it arrives */
function boxTrip(from, to) {
  const { lit } = boxLinks(),
    side = (k) => (k === 'earth' ? 'line' : k),
    way = (k) =>
      k !== 'earth'
        ? lead(k)
        : !docked()
          ? [BEAM_FAR(), BEAM(), ...lead('line')]
          : S?.line === 'dish'
            ? [BEAM_FAR(), BEAM(), ...lead('line')] // up from the dish to the satellite, and from there down to the depot
            : lead('line'), // from the device to the box
    a = way(from);
  if (!lit[side(from)]) return { path: [a[0], [a[0][0], a[0][1] - 1]], ok: false }; // it cannot even leave
  if (!lit[side(to)]) return { path: [...a, [BOX.x, PORT_Y - 14]], ok: false }; // the box has nowhere to send it
  if (skyShut() && (from === 'earth' || to === 'earth'))
    return { path: [...a, ...rev(lead('line')), BEAM(), [SKY_STOP, BEAM()[1]]], ok: false, tail: 1 }; // up to the dish, and out to the shut door
  return { path: [...a, ...rev(way(to))], ok: true };
}
/* WAN over its socket, at x. While the little door is shut it goes on a plate in the middle of the door */
function wanLabel(g, x, y, size) {
  if (S?.door === 'shut') R(g, x - size * 1.5, y - size * 0.75, size * 3, size * 1.5, size / 3, '#e6ece2', size / 6);
  T(g, 'WAN', x, y, size, '#0f5f86');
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
  bbpost() {}, // drawn with the hangar, by wallBox()
  /* the one box: four LAN sockets, one WAN socket, a link light over each */
  box(g, t, o = {}) {
    const { at, lit } = boxLinks();
    cabinet(g, 132);
    P(g, 'M-56 -84V-118M56 -84V-118', null, 8); // aerials
    R(g, -74, -88, 148, 54, 10, '#e6ece2');
    P(g, 'M-64 -80H-48M-6 -80H20', null, 3, '#fff');
    P(g, 'M24 -82V-40', null, 2.5, '#0c121066');
    for (const k of [...LANS, 'wan']) {
      const x = PORTS[k] - BOX.x;
      socket(g, x, -46, at[k] ? LEAD_HUE[at[k]] : null);
      lamp(g, x, -59, !!lit[at[k]], t, 0.65);
    }
    wanDoor(g);
    T(g, 'LAN', -27, -78, 12, '#a85d00'); // printed on it, as on a real one
    wanLabel(g, 50, -77, 12); // after the door, so that it can always be read
    if (o.face) face(g, 0, -62, t, o.face);
  },
  /* the tech workstation: a desk with drawers and a lamp, and the laptop on it unless the player is holding it */
  desk(g, t) {
    R(g, -54, -44, 30, 44, 3, '#4c5952', 4);
    for (const y of [-36, -20]) R(g, -48, y, 18, 10, 2, '#3c4742', 2.5);
    P(g, 'M46 -42V0', null, 6);
    P(g, 'M46 -42V0', null, 2.5, '#8b9a92');
    R(g, -62, -52, 124, 10, 4, '#a4b0a8', 4);
    P(g, 'M-58 -52V-74L-46 -86', null, 4);
    P(g, 'M-58 -52V-74L-46 -86', null, 2, '#8b9a92');
    P(g, 'M-52 -92L-36 -78L-32 -92Z', '#f5a92f', 3);
    R(g, 46, -64, 12, 12, 3, '#e08fb0', 3);
    if (S?.carry === 'laptop') return;
    const on = boxLinks().lit.laptop;
    if (S?.plugs && !S.plugs.power) {
      P(g, 'M-34 -50C-44 -30 -60 -32 -62 -14', null, 7);
      P(g, 'M-34 -50C-44 -30 -60 -32 -62 -14', null, 3, '#6a756c');
      R(g, -68, -16, 12, 14, 3, STEEL, 3);
    }
    if (S?.plugs && !S.plugs.net) {
      // the Ethernet cable lies loose, in neither yet. Once it is in the laptop, looseEnd() draws it, across the floor
      const d = 'M24 -44C30 -24 46 -26 48 -6';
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
/* in First Hello, the laptop's cable once it is in at the laptop and not at the gateway: it runs out across the floor, away from
   the desk so that the player standing there does not hide it, and its plug lies well short of the gateway, with a ring round it */
function looseEnd(g) {
  const { x, y } = DESK,
    end = x - 205, // far enough to the side that the prompt over the desk does not cover it on a phone
    d = `M${x - 24} ${y - 56}C${x - 110} ${y - 50} ${x - 100} 1128 ${x - 155} 1128S${end} 1122 ${end} 1094`;
  P(g, d, null, 10);
  P(g, d, null, 5, LEAD_HUE.laptop);
  const beat = still ? 0.8 : 0.55 + 0.35 * Math.sin(t * 4);
  C(g, end, 1080, 27, null, 4, `rgba(255,196,92,${beat})`);
  g.save();
  g.translate(end, 1094);
  R(g, -11, -26, 22, 28, 3, '#dfe9dd', 3.5);
  for (let i = 0; i < 4; i++) P(g, `M${-6 + i * 4} -23V-15`, null, 2, '#c98a1c');
  g.restore();
}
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
    else if (k === 'laptop' && S?.plugs?.net && S.carry !== 'laptop') looseEnd(g);
  if (p.line) line(lead('line'), LEAD_HUE.line);
  else loose(looseLine(), 'line');
}
/* ---------- the hangar: in First Hello, No New Jobs and Explore the shuttle is parked in a big hangar at the repair depot, with its door
   open. There is a workshop corner at the left, four racks along the back wall, and the big hangar door on the right. None of it is
   needed to finish a mission: it is for looking at, and for Spool to say something about. Nothing here may use a word that is taught
   later, except in the panel for the boxes rack, which names the boxes on purpose (the word checks skip it, by its first words) ---------- */
const RACKS = {
  rack1: {
    title: 'Boxes rack',
    lead: 'Spare gateways, spare modems, spare routers, a spare hub and a spare switch. Everything breaks one day, so we keep spares.',
    items: [
      ['Gateways', 'Four of them. We always need one more.'],
      ['Modems', 'Spare. Slightly grumpy.'],
      ['Routers', 'Spare. Lots of aerials.'],
      ['Hub', 'Very old. Spool is fond of it.'],
      ['Switch', 'Lots of sockets. Lots.'],
    ],
    more: 'You will meet each of those another day. For now, just know that a good fixer keeps spares.',
  },
  rack2: {
    title: 'Cables rack',
    lead: 'Cables of every length and colour. Tidy ones are easier to follow when something goes wrong.',
    items: [
      ['Ethernet cables', 'The ones that carry messages. Green, pink, orange.'],
      ['Power leads', 'Fat and black, with a yellow stripe.'],
      ['The long one', 'Much too long. Nobody remembers why we ordered it.'],
      ['A knot', 'Nobody is brave enough to undo it.'],
    ],
  },
  rack3: {
    title: 'Power rack',
    lead: 'Spare batteries, charging. Your laptop has one too, and it only lasts so long. That is why plugging in matters.',
    items: [
      ['Batteries', 'Fat ones, thin ones, and one that is warm.'],
      ['Chargers', 'A green light means full. Red means wait.'],
      ['Spare lamp', 'For when the lights go out. Which has happened.'],
    ],
  },
  rack4: {
    title: 'Odd things rack',
    lead: 'The things that do not go anywhere else. A shelf like this lives in every workshop.',
    more: 'Nobody remembers where the ark came from. I do not want a theory about the ark.',
    items: [
      ['Spare duck', 'The workbench duck has a backup.'],
      ['Ark of the Covenant', 'DO NOT OPEN. Small, golden and very heavy. Nobody has opened it.'],
      ['A trophy', 'It says “World’s Okayest Fixer”.'],
      ['A toy robot', 'Does a little dance when you wind it up.'],
      ['An old tablet', 'From before anybody here was built.'],
    ],
  },
};
const BAY = {
  things: () => ({
    // everything stands along the back wall, so the floor round the shuttle is clear
    reels: { name: 'cable reels', x: 2200, y: 664, hw: 40, kind: 'spot', flat: 1 },
    workbench: { name: 'workbench', x: 2305, y: 660, hw: 62, kind: 'spot', flat: 1 },
    pegboard: { name: 'tool board', x: 2425, y: 660, hw: 50, kind: 'spot', flat: 1 },
    bin: { name: 'parts bin', x: 2515, y: 660, hw: 34, kind: 'spot', flat: 1 },
    kettle: { name: 'kettle', x: 2585, y: 664, hw: 24, kind: 'spot', flat: 1 },
    rack1: { name: 'boxes rack', x: 2730, y: 650, hw: 110, kind: 'spot', flat: 1 },
    rack2: { name: 'cables rack', x: 2970, y: 650, hw: 110, kind: 'spot', flat: 1 },
    rack3: { name: 'power rack', x: 3210, y: 650, hw: 110, kind: 'spot', flat: 1 },
    rack4: { name: 'odd things rack', x: 3450, y: 650, hw: 110, kind: 'spot', flat: 1 },
    charger: { name: 'battery rack', x: 3605, y: 664, hw: 28, kind: 'spot', flat: 1 },
    lost: { name: 'lost and found', x: 3684, y: 664, hw: 36, kind: 'spot', flat: 1 },
    // behind the shuttle, by its engines: the refuelling rig, which nobody can walk through
    fuel: { name: 'refuelling rig', x: 2316, y: 1056, hw: 140, kind: 'spot', solid: true },
    hatch: { name: 'hangar door', x: 3712, y: 1095, hw: 24, kind: 'spot', flat: 1 }, // in place of the shuttle's own door
    doorbtn: { name: 'door button', x: 3650, y: 1000, hw: 42, kind: 'spot', flat: 1 },
  }),
  said: {
    workbench: [
      'My workbench. The duck listens while I think. When I am stuck I explain the problem to the duck.',
      'Real fixers do this. Saying a problem out loud makes you look at each step.',
    ],
    pegboard: [
      'Screwdrivers, a tiny hammer, and a spirit level that is never level.',
      'Every tool has its outline, so you can see at once which one is missing.',
    ],
    bin: ['Parts bin. Screws, one bolt, and a button. Nobody knows what the button is for.'],
    kettle: ['My kettle. Tea helps. Fixing things is thirsty work.'],
    reels: [
      'Cable on reels. Long ones, short ones, and one that is much too long.',
      'A tidy cable is easier to follow when something goes wrong.',
    ],
    lost: [
      'Lost and found. A water bottle with stickers, a tablet with a cracked screen, and a sign that says ‘Whose is this?’',
      'Nobody has ever claimed any of it. The bottle has been here so long it has stickers from three different planets.',
    ],
    charger: [
      'A battery on charge. Your laptop has one too, and it only lasts so long. That is why plugging in matters.',
    ],
    fuel: [
      'The refuelling rig. It fills the shuttle’s tanks before a long trip. The hose is on, but the tanks are already full.',
      'Do not touch the red valve. Nobody remembers what it does, and everybody is too scared to find out.',
    ],
    hatch: ['That is the big hangar door. We are not going out today.'],
    doorbtn: ['That big button opens the hangar door. We are not going out today.'],
  },
  act: (id) => ({ hatch: 'Look at the door' })[id] || ((BAY.said[id] || RACKS[id]) && 'Have a look'),
  use(id) {
    if (RACKS[id]) {
      const r = RACKS[id];
      show(
        `${head(r.title)}<p class="tip">“${r.lead}”</p><dl class="facts">${r.items.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>${more(r.more)}${OK()}`,
      );
      gearPic(id, 0.42, 52);
      $('#ok').onclick = shut;
      return true;
    }
    const [line, extra] = BAY.said[id] || [];
    if (!line) return false;
    if (id === 'hatch') return (talk('spool', line), true);
    show(`${head(cap(STUFF[id].name))}<p class="tip">“${line}”</p>${more(extra)}${OK()}`);
    gearPic(
      id,
      { workbench: 0.7, pegboard: 0.7, bin: 1, kettle: 1.1, fuel: 0.32, doorbtn: 0.55 }[id] || 0.9,
      { workbench: 50, pegboard: 60, bin: 40, kettle: 40, fuel: 66, doorbtn: 46 }[id] || 50,
    );
    $('#ok').onclick = shut;
    return true;
  },
};
Object.assign(GEAR, {
  /* a big red push button on a striped stand, under a sign with an arrow up. It sinks and turns green once the door is open. While
     a mission is waiting for it (S.press), rings go out from it */
  doorbtn(g, t) {
    const open = !!S?.hangar;
    if (S?.press && !open) {
      const q = still ? 0.5 : (t * 0.9) % 1;
      C(g, 0, -80, 46 + q * 30, null, 5, `rgba(255,196,92,${1 - q * 0.8})`);
    }
    R(g, -30, -58, 60, 58, 6, '#4c5952', 5);
    hazard(g, -26, -30, 52, 16);
    R(g, -40, -70, 80, 16, 6, '#f5a92f', 4);
    const up = open ? 6 : 26;
    P(g, `M-30 -70C-30 ${-70 - up * 1.5} 30 ${-70 - up * 1.5} 30 -70Z`, open ? '#5dff92' : '#e8432a', 5);
    if (open) P(g, 'M-10 -77L-3 -71L11 -85', null, 5);
    else P(g, 'M-16 -88Q-10 -96 0 -97', null, 4, '#fff9');
    R(g, -36, -150, 72, 36, 7, '#2b3531', 4);
    P(g, 'M-22 -124V-140M-30 -133L-22 -142L-14 -133', null, 4.5, '#ffd257');
    T(g, 'DOOR', 11, -132, 17, '#fff6e0');
  },
  workbench(g) {
    R(g, -58, -92, 116, 40, 3, '#3c4742', 4);
    P(g, 'M-44 -84V-62M-30 -84L-30 -66M-14 -84V-60M2 -84V-70', null, 4, '#a4b0a8');
    C(g, 34, -72, 9, null, 3.5, '#f5a92f');
    P(g, 'M-64 -52H64', '#9b7a52', 5);
    R(g, -64, -52, 128, 11, 3, '#9b7a52', 4);
    P(g, 'M-52 -41V0M52 -41V0', null, 6);
    R(g, -52, -30, 104, 5, 2, '#8b9a92', 3);
    R(g, 36, -66, 14, 14, 3, '#dfe6da', 3);
    P(g, 'M50 -62q9 3 0 9', null, 3);
    C(g, -32, -62, 11, '#ffd257', 3.5);
    C(g, -24, -73, 7, '#ffd257', 3.5);
    P(g, 'M-18 -73l7 2-7 2z', '#f08a2c', 2);
    C(g, -22, -75, 1.4, '#17211d', 0);
    R(g, -8, -58, 22, 6, 2, '#a4b0a8', 3);
  },
  reels(g) {
    for (const [x, hue] of [
      [-20, '#f5a92f'],
      [20, '#5cc8f2'],
    ]) {
      C(g, x, -22, 22, '#59665f', 4);
      C(g, x, -22, 14, hue, 3);
      C(g, x, -22, 5, '#17211d', 0);
    }
    P(g, 'M40 -8C54 -2 58 6 66 2', null, 6);
    P(g, 'M40 -8C54 -2 58 6 66 2', null, 3, '#5cc8f2');
  },
  lost(g) {
    R(g, -34, -34, 68, 34, 4, '#9b7a52', 4);
    P(g, 'M-34 -22H34', null, 3, '#0004');
    R(g, -28, -64, 16, 30, 6, '#5cc8f2', 3.5);
    R(g, -25, -70, 10, 7, 2, '#2b3531', 3);
    R(g, -28, -52, 16, 6, 0, '#f5a92f', 0);
    R(g, 12, -48, 20, 16, 3, '#2b3531', 3);
    R(g, 15, -45, 14, 10, 2, '#123a44', 0);
    P(g, 'M17 -42L26 -37', null, 2, '#6fe3ff');
  },
  charger(g, t) {
    R(g, -26, -92, 52, 92, 5, '#4c5952', 5);
    for (let i = 0; i < 3; i++) {
      R(g, -18, -82 + i * 28, 36, 20, 3, '#17211d', 3);
      R(g, -14, -78 + i * 28, 20 + i * 4, 12, 2, '#8ff0a0', 0);
      lamp(g, 12, -72 + i * 28, i < 2 || (!still && Math.sin(t * 3) > 0), t, 0.7);
    }
  },
});
/* the refuelling rig behind the shuttle: three tanks joined by pipes, a pump with blinking lights and a red valve, and a hose to the
   shuttle's upper engine */
GEAR.fuel = (g, t) => {
  P(g, 'M-130 -8H150', null, 12);
  P(g, 'M-130 -8H150', null, 6, '#d8962c');
  for (const [x, w, h, c] of [
    [-95, 64, 170, '#c9d3c4'],
    [-20, 74, 204, '#e6ece2'],
    [52, 54, 140, '#c9d3c4'],
  ]) {
    R(g, x - w / 2, -h - 14, w, h, w / 2.4, c, 5);
    R(g, x - w / 2, -h * 0.58 - 14, w, 14, 0, '#f5a92f', 3);
    C(g, x, -h * 0.3 - 14, 11, '#17211d', 3);
    P(g, `M${x} ${-h * 0.3 - 14}l6 -6`, null, 2.5, '#ff5a3c');
    P(g, `M${x} -14V-4`, null, 8);
  }
  T(g, 'FUEL', -20, -100, 16, '#2b3531');
  const pipe = 'M-95 -180V-234H-20V-218M-20 -234H52V-154';
  P(g, pipe, null, 14);
  P(g, pipe, null, 7, '#8b9a92');
  R(g, 92, -112, 64, 98, 6, '#4c5952', 5); // the pump
  R(g, 100, -104, 48, 22, 3, '#17211d', 3);
  for (let i = 0; i < 3; i++) lamp(g, 108 + i * 16, -93, still || (Math.floor(t * 2) + i) % 3 === 0, t, 0.6);
  C(g, 124, -46, 14, null, 4, '#ff5a3c'); // the red valve
  P(g, 'M110 -46H138M124 -60V-32', null, 3, '#ff5a3c');
  const hose = S?.leaving ? 'M156 -62C190 -50 200 -20 214 -6' : 'M156 -62C214 -40 236 -150 288 -138'; // taken off the engine for take-off
  P(g, hose, null, 14);
  P(g, hose, null, 7, '#2b3531');
  R(g, 282, -150, 18, 20, 3, '#8b9a92', 3);
};
/* a rack against the wall: four shelves, and what is on them. A few words about each shelf are in RACKS */
const rackFrame = (g) => {
  R(g, -108, -230, 216, 230, 5, '#2b3531', 5);
  for (const y of [-58, -116, -174]) P(g, `M-108 ${y}H108`, null, 5, '#8b9a92');
};
const leds = (g, x, y, n) => {
  for (let i = 0; i < n; i++) R(g, x + i * 8, y, 4, 4, 1, i % 2 ? '#ffd257' : '#8ff0a0', 0);
};
Object.assign(GEAR, {
  rack1(g) {
    rackFrame(g);
    for (const x of [-84, -30, 24, 70]) {
      R(g, x - 20, -42, 42, 38, 4, '#59665f', 4);
      leds(g, x - 14, -30, 4);
    }
    for (const x of [-60, 20]) {
      R(g, x - 30, -102, 66, 38, 5, '#e6ece2', 4);
      P(g, `M${x - 20} -102V-114M${x + 20} -102V-114`, null, 4);
      leds(g, x - 18, -84, 5);
    }
    R(g, -92, -158, 50, 30, 4, '#a4b0a8', 4);
    R(g, -30, -156, 38, 28, 4, '#59665f', 4);
    leds(g, -26, -140, 4);
    for (const x of [26, 64]) {
      P(g, `M${x} -128V-148`, null, 3, '#a4b0a8');
      P(g, `M${x + 6} -128V-148`, null, 3, '#a4b0a8');
    }
    R(g, 18, -156, 80, 24, 4, '#59665f', 4);
    R(g, -96, -214, 90, 24, 4, '#e6ece2', 4);
    for (let i = 0; i < 8; i++) R(g, -90 + i * 10, -206, 6, 8, 1, '#17211d', 0);
    R(g, 0, -216, 84, 26, 4, '#59665f', 4);
    for (let i = 0; i < 4; i++) R(g, 8 + i * 18, -206, 12, 10, 2, '#17211d', 0);
  },
  rack2(g) {
    rackFrame(g);
    const hue = ['#e08fb0', '#8fb35a', '#f5a92f', '#5cc8f2'];
    for (const [row, base] of [
      [0, -4],
      [1, -62],
      [2, -120],
    ]) {
      for (let i = 0; i < 4; i++) {
        C(g, -78 + i * 52, base - 24, 22, null, 6, hue[(i + row) % 4]);
        C(g, -78 + i * 52, base - 24, 9, '#17211d', 0);
      }
    }
    R(g, -86, -214, 86, 22, 8, '#17211d', 3);
    P(g, 'M-76 -203H-10', null, 6, '#f5a92f');
    P(g, 'M10 -190C30 -230 70 -230 86 -200C96 -184 60 -186 40 -196', null, 6);
    P(g, 'M10 -190C30 -230 70 -230 86 -200C96 -184 60 -186 40 -196', null, 3, '#8fb35a');
  },
  rack3(g, t) {
    rackFrame(g);
    for (const [i, x] of [-84, -52, -20, 12].entries()) {
      R(g, x - 12, -46, 24, 42, 4, '#17211d', 4);
      R(g, x - 8, -42, 16, 10 + i * 6, 2, '#8ff0a0', 0);
    }
    for (const x of [-60, 20]) {
      R(g, x - 30, -104, 60, 40, 4, '#59665f', 4);
      lamp(g, x - 14, -84, true, t || 0, 0.8);
      lamp(g, x + 14, -84, x < 0, t || 0, 0.8);
    }
    C(g, -50, -150, 18, '#ffd257', 4);
    R(g, -56, -132, 12, 16, 2, '#8b9a92', 3);
    R(g, 10, -162, 70, 40, 4, '#17211d', 4);
    R(g, 14, -158, 36, 32, 2, '#8ff0a0', 0);
    for (let i = 0; i < 3; i++) R(g, -90 + i * 20, -214, 14, 32, 3, '#59665f', 3);
  },
  rack4(g) {
    rackFrame(g);
    C(g, -70, -26, 14, '#ffd257', 3.5);
    C(g, -60, -40, 9, '#ffd257', 3.5);
    P(g, 'M-53 -41l8 2-8 2z', '#f08a2c', 2);
    R(g, 22, -10, 46, 6, 2, '#a4b0a8', 3); // the trophy
    P(g, 'M26 -44H64C64 -22 56 -14 45 -10C34 -14 26 -22 26 -44Z', '#e0b040', 4);
    // the Ark of the Covenant: small and golden, a winged figure at each end of the lid, and its DO NOT OPEN label
    R(g, -40, -84, 64, 26, 3, '#e0b040', 4);
    R(g, -40, -84, 64, 7, 2, '#f5d36b', 3);
    P(g, 'M-40 -84L-52 -96L-40 -92M24 -84L36 -96L24 -92', '#f5d36b', 3);
    R(g, -24, -96, 32, 12, 2, '#e0b040', 3);
    R(g, -22, -74, 28, 10, 1, '#f4f1e6', 2);
    P(g, 'M-18 -69H2', null, 2, '#c0392b');
    R(g, -88, -148, 28, 30, 4, '#8b9a92', 4); // the toy robot
    C(g, -74, -136, 4, '#6fe3ff', 0);
    R(g, 8, -154, 70, 36, 4, '#2b3531', 4); // the old tablet
    R(g, 14, -148, 58, 24, 2, '#123a44', 0);
    P(g, 'M22 -140L42 -130', null, 2, '#6fe3ff');
    R(g, -92, -210, 190, 20, 3, '#59665f', 4);
  },
  pegboard(g) {
    R(g, -52, -132, 104, 84, 3, '#3c4742', 4);
    for (let y = -120; y < -56; y += 14) P(g, `M-44 ${y}H44`, null, 1.5, '#ffffff14');
    P(g, 'M-38 -118V-84', null, 5, '#a4b0a8');
    R(g, -44, -84, 12, 12, 2, '#f5a92f', 3);
    P(g, 'M-14 -118V-80M-8 -118V-80', null, 4, '#a4b0a8');
    R(g, 8, -116, 34, 10, 2, '#a4b0a8', 3);
    R(g, 20, -106, 10, 24, 2, '#8b6f4a', 3);
    P(g, 'M-40 -66H44', null, 3, '#f5a92f');
  },
  bin(g) {
    R(g, -30, -50, 60, 50, 4, '#59665f', 4);
    R(g, -24, -42, 48, 38, 3, '#2b3531', 3);
    for (const [x, y] of [
      [-12, -22],
      [2, -14],
      [10, -28],
      [-4, -32],
      [16, -14],
    ])
      C(g, x, y, 3.5, '#a4b0a8', 0);
    C(g, 6, -22, 6, '#e0b040', 2.5);
  },
  kettle(g, t) {
    R(g, -26, -34, 52, 6, 2, '#8b9a92', 3);
    P(g, 'M-20 -28V0M20 -28V0', null, 5);
    P(g, 'M-18 -36H18L14 -64H-14Z', '#a4b0a8', 4);
    P(g, 'M18 -56C32 -56 32 -42 18 -42', null, 4);
    P(g, 'M-14 -60L-30 -66', null, 4);
    if (!still) {
      P(g, `M-30 -72q-6 -${6 + Math.sin(t * 3) * 3} 0 -12`, null, 3, '#ffffff66');
    }
  },
});
/* what has a ? on it, and what the ? says */
const AREAS = {
  /* the gateway itself: what is inside it, once Two Boxes has named the halves */
  gate: {
    x: BOX.x - 82,
    y: BOX.y - 62,
    w: 40,
    h: 30,
    title: 'Gateway',
    ask: 'Gateway: what is inside it?',
    means: ['Modem: connects to the outside.', 'Router: connects everything on board.'],
    when: () => mission().free || !!record(me(), 'boxes').plays,
    sides: ['right', 'up', 'down'],
  },
};
/* A small ? beside the gateway opens out what is inside it. A real button lies over it: a tap on it never reaches the floor, and the
   keyboard can find it. Point at it, or press it, to open; anything else closes it */
const areaTips = Object.entries(AREAS).map(([k, a]) => {
  const b = document.createElement('button'),
    note = document.createElement('div'),
    tip = { k, a, b, note, over: false, held: false };
  b.className = 'area';
  b.hidden = note.hidden = true;
  b.dataset.area = k;
  b.setAttribute('aria-label', a.ask);
  b.setAttribute('aria-expanded', 'false');
  b.innerHTML = '<i aria-hidden="true">?</i>';
  note.className = 'areanote';
  note.setAttribute('role', 'status');
  tip.fill = () => (note.innerHTML = `<b>${a.title}</b>${a.means.map((m) => `<span>${m}</span>`).join('')}`);
  b.onpointerenter = (e) => e.pointerType === 'mouse' && (tip.over = true);
  b.onpointerleave = () => (tip.over = false);
  b.onclick = () => (tip.held = !tip.held);
  document.getElementById('hud').append(b, note);
  return tip;
});
const shutTips = (but) => areaTips.forEach((t) => t.b !== but && (t.held = t.over = false));
addEventListener('pointerdown', (e) => shutTips(e.target.closest?.('.area')), true);
addEventListener('keydown', (e) => e.key === 'Escape' && shutTips());
/* called every frame: put each button where it goes, or away */
function areaHelp() {
  for (const tip of areaTips) {
    const { k, a, b, note } = tip,
      on = !!S && (mode === 'play' || mode === 'watch') && here === PLACES.shuttle && a.when();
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
    // the first side, in the order given, where the note is on the screen and clear of the to-do list and the chat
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

const HANGAR = [2150, 360, 3750, 1470]; // its walls
// what can be walked on outside the shuttle: the workshop at the left, the aisle along the racks, the right and the front
const HANGAR_FLOOR = [
  [2160, 674, 2600, 1454],
  [2160, 674, 3740, 800],
  [3490, 674, 3740, 1454],
  [2160, 1360, 3740, 1454],
];
let hangarUp = 0; // how far the big door is rolled up, from 0 to 1
function depotHall(g) {
  const [x0, y0, x1, y1] = HANGAR;
  R(g, 1000, -200, 4400, 2400, 0, '#0d1311', 0); // outside the walls
  // the back wall, with its strip lights
  R(g, x0, y0, x1 - x0, 300, 0, '#3f4b45', 0);
  for (let x = x0; x < x1; x += 140) P(g, `M${x} ${y0}V660`, null, 6, '#2b3531');
  P(g, `M${x0} 430H${x1}`, null, 4, '#ffffff14');
  for (let x = x0 + 40; x < x1; x += 280) R(g, x, y0 + 14, 120, 10, 4, '#dff1fa66', 0);
  // the floor
  R(g, x0, 660, x1 - x0, y1 - 660, 0, '#59665f', 0);
  for (let x = x0; x < x1; x += 150) P(g, `M${x} 660V${y1}`, null, 2, '#ffffff12');
  for (let y = 660; y < y1; y += 150) P(g, `M${x0} ${y}H${x1}`, null, 2, '#ffffff12');
  P(g, `M${x0} 660H${x1}`, null, 7, '#2b3531');
  // little blue lights set in the floor round the parking place, which light up one after another
  const spots = [];
  for (let x = 2570; x <= 3610; x += 80) spots.push([x, 806]);
  for (let y = 886; y <= 1286; y += 80) spots.push([3610, y]);
  for (let x = 3610; x >= 2570; x -= 80) spots.push([x, 1366]);
  for (let y = 1286; y >= 886; y -= 80) spots.push([2570, y]);
  spots.forEach(([x, y], i) => {
    const on = still ? 1 : 0.35 + 0.65 * Math.max(0, Math.cos((i / spots.length - t * 0.25) * Math.PI * 2)) ** 6;
    C(g, x, y, 13, `rgba(92,200,242,${0.18 * on})`, 0);
    R(
      g,
      x - 6,
      y - 4,
      12,
      8,
      3,
      `rgba(${Math.round(60 + 80 * on)},${Math.round(120 + 100 * on)},${Math.round(150 + 100 * on)},1)`,
      2,
      '#1d2623',
    );
  });
  R(g, 3488, 1296, 92, 44, 8, '#5cc8f21a', 3, '#5cc8f2aa'); // the bay's number, inside its lights
  T(g, 'BAY 4', 3534, 1319, 22, '#bfe9fa');
  T(g, 'REPAIR DEPOT', 2350, 1390, 30, '#ffffff44'); // painted on the floor
  hazard(g, x0, y1 - 18, x1 - x0, 18);
  R(g, x0 - 30, y0, 30, y1 - y0 + 4, 0, '#2b3531', 0);
  // the big hangar door: a tall roller door in the right-hand wall. It is shut, unless S.hangar says it has been rolled up
  hangarUp = still ? +!!S?.hangar : hangarUp + (+!!S?.hangar - hangarUp) * 0.04;
  if (hangarUp > 0.01) {
    R(g, x1, 740, 320, 670, 0, '#8fcdf0', 0); // the sky outside
    R(g, x1, 1250, 320, 160, 0, '#6e9a58', 0);
    C(g, x1 + 250, 800, 30, '#ffe9a8', 0);
    const [sx, sy] = SAT; // the satellite, high up
    R(g, sx - 34, sy - 8, 24, 16, 2, '#2f74b5', 3);
    R(g, sx + 10, sy - 8, 24, 16, 2, '#2f74b5', 3);
    R(g, sx - 10, sy - 11, 20, 22, 3, '#e6ece2', 3);
    P(g, `M${sx} ${sy + 11}l-6 9`, null, 2.5);
  }
  R(g, x1, y0, 40, 380, 0, '#2b3531', 0);
  R(g, x1, 1410, 40, y1 - 1406, 0, '#2b3531', 0);
  if (hangarUp < 0.01) R(g, x1, 740, 40, 670, 0, '#2b3531', 0);
  const down = 670 * (1 - hangarUp);
  R(g, x1 - 18, 724, 34, 16 + down, 3, '#8b9a92', 5);
  for (let y = 760; y < 724 + down; y += 22) P(g, `M${x1 - 14} ${y}H${x1 + 12}`, null, 2, '#59665f');
  hazard(g, x1 - 26, 740, 8, 670);
}
/* the shuttle's airlock, when it is parked: a short room outside the hull with a door at each end. Each door slides open as Patch
   comes near it and shuts once he is past, so going out the inner one opens first and the outer one after, and coming in the other
   way round. Like every door in the game, they never stop anybody */
const lockOpen = { 2606: 0, 2700: 0 };
function airlock(g) {
  for (const x in lockOpen) {
    const near = S && Math.abs(S.x - x) < 78 && S.y > 1035 && S.y < 1215;
    lockOpen[x] = still ? +near : lockOpen[x] + (+near - lockOpen[x]) * 0.14;
  }
  R(g, 2594, 1049, 86, 146, 8, '#4c5952', 5); // its walls, outside the hull
  R(g, 2604, 1067, 70, 110, 0, '#59665f', 0); // its floor
  for (let y = 1079; y < 1175; y += 14) P(g, `M2608 ${y}H2670`, null, 2, '#ffffff12');
  R(g, 2686, 1065, 50, 112, 0, CABIN.f, 0); // the cabin's own door is now the inner door
  const door = (x) => {
    const h = 55 * (1 - lockOpen[x]);
    if (h > 1) {
      R(g, x - 7, 1067, 14, h, 2, '#8b9a92', 3);
      R(g, x - 7, 1177 - h, 14, h, 2, '#8b9a92', 3);
      P(g, `M${x} ${1067 + h - 6}V${1067 + h}M${x} ${1177 - h}V${1177 - h + 6}`, null, 3, '#f5a92f');
    }
    R(g, x - 10, 1057, 20, 10, 3, '#2b3531', 3);
    R(g, x - 10, 1177, 20, 10, 3, '#2b3531', 3);
  };
  door(2606);
  door(2700);
  C(g, 2640, 1059, 5, lockOpen[2606] > 0.5 || lockOpen[2700] > 0.5 ? '#8ff0a0' : '#ff9c86', 2); // a light over it: green when a door is open
}
/* the dashed link between the dish and what it talks to */
function beam(g) {
  g.setLineDash([9, 10]);
  g.lineDashOffset = still || docked() ? 0 : -t * 40; // in the hangar it stands still: nothing is on it
  P(g, `M${BEAM()}L${BEAM_FAR()}`, null, 3.5, '#5cc8f2cc');
  g.setLineDash([]);
}
/* The dish on the roof: a bowl on a short mast, with its horn held out in front. While the line is the dish's and it cannot see the sky,
   it swings from side to side, looking. With the hangar door shut, its waves stop at the door, with a cross. With the door open, waves
   go up to find the satellite. Once found, the dashed link just stands there, ready: no message is on it until one is sent */
function shuttleDish(g) {
  const [x, y] = DISH,
    shut = skyShut() && !S.hangar, // the door is shut
    finding = skyShut() && !!S.hangar; // the door is open and the dish is finding the satellite
  if (shut) {
    const [bx, by] = BEAM();
    for (let q = bx + 24 + (still ? 20 : (t * 90) % 76); q < SKY_STOP - 20; q += 76)
      ripple(g, q, by, 0, 1.1, '#9bebff');
    cross(g, SKY_STOP, by, 24);
  } else if (finding) {
    const [bx, by] = BEAM(),
      [ex, ey] = BEAM_FAR();
    for (let i = 0; i < 4; i++) {
      const f = still ? (i + 0.5) / 4 : (((t * 0.5 + i / 4) % 1) + 1) % 1;
      ripple(g, bx + (ex - bx) * f, by + (ey - by) * f, Math.atan2(ey - by, ex - bx), 1.1 * (0.6 + f * 0.5), '#9bebff');
    }
  }
  R(g, x - 24, 862, 48, 16, 4, '#4c5952', 4); // its foot, bolted to the roof
  P(g, `M${x} 866V${y}`, null, 13);
  P(g, `M${x} 866V${y}`, null, 7, STEEL);
  g.save();
  g.translate(x, y);
  g.rotate(AIM() + (skyShut() && !still ? Math.sin(t * 1.7) * 0.4 : 0));
  P(g, 'M0 -44C-34 -34 -34 34 0 44Z', '#8b9a92', 5); // the back of the bowl
  g.beginPath();
  g.ellipse(0, 0, 14, 44, 0, 0, 7);
  g.fillStyle = '#e6ece2';
  g.fill();
  g.lineWidth = 5;
  g.strokeStyle = INK;
  g.stroke();
  P(g, 'M-3 -38L36 0L-3 38M-8 0H36', null, 4); // three arms, out to the horn
  C(g, 38, 0, 8, '#f5a92f', 4);
  g.restore();
  C(g, x, y, 5, '#4c5952', 3);
}
/* a cross in a ring: it did not get through */
function cross(g, x, y, r) {
  C(g, x, y, r, '#fff6e0', 4);
  const k = r * 0.45;
  P(g, `M${x - k} ${y - k}L${x + k} ${y + k}M${x + k} ${y - k}L${x - k} ${y + k}`, null, r * 0.3, '#d93f22');
}
function wallBox(g) {
  const [x, y] = WALLBOX;
  R(g, x - 16, y - 60, 32, 60, 5, '#e6ece2', 4);
  const live = S?.bb !== 0 && S?.line !== 'dish'; // the broadband cable is still in it
  C(g, x, y - 38, 7, live ? LEAD_HUE.line : '#2b3531', 3);
  lamp(g, x, y - 18, live && boxLinks().lit.line, t, 0.8);
  T(g, 'To the depot', x + 92, y - 40, 18, '#dff1fa');
}
Object.assign(PLACES, {
  shuttle: {
    mail: 200, // how fast a message travels here (px a second): slow enough to follow along each cable
    pop: 36, // how high a message pops up before it sets off: any higher and it seems to come out of the gateway, not the computer
    crew: ['spool'],
    floor: () => [[2712, 1022, 3374, 1236], ...(docked() ? [...HANGAR_FLOOR, [2600, 1069, 2716, 1175]] : [])], // and the hangar, when docked
    blocks: [
      [DESK.x - 64, DESK.y - 34, DESK.x + 64, DESK.y + 12],
      [HELM.x - 46, HELM.y - 26, HELM.x + 46, HELM.y + 10], // the helm
    ],
    bounds: () => (docked() ? [2150, 360, S?.hangar ? 4060 : 3790, 1470] : [2628, 742, 3490, 1286]), // the camera stays inside this
    under: true, // speech bubbles go under people’s feet
    things: {
      cargo: { name: 'cargo computer', x: 2800, y: 1000, hw: 46, kind: 'spot' },
      box: {
        name: 'gateway',
        x: BOX.x,
        y: BOX.y,
        hw: 74,
        kind: 'spot',
        // what is inside, once Two Boxes has named the two halves
        sub: () => (mission().free || record(me(), 'boxes').plays ? 'modem + router' : ''),
      },
      pilot: { name: 'pilot computer', x: HELM.x, y: HELM.y, hw: 48, kind: 'spot' }, // built into the helm, in the nose
      desk: { name: 'tech workstation', x: DESK.x, y: DESK.y, hw: 62, kind: 'spot', ay: -62 },
      hatch: { name: 'door', x: 2692, y: 1107, hw: 16, kind: 'spot', flat: 1 },
    },
    lit: () => boxLinks().lit, // for the two computers in 33-shuttle.js
    plugged: (id) => !!ports()[id],
    hue: LEAD_HUE,
    paint: paintCabin,
    behind(g) {
      if (docked()) depotHall(g);
      g.drawImage(cabin, ...cabin.box);
      if (docked()) {
        airlock(g);
        wallBox(g);
        if (S?.line === 'dish' && !skyShut()) beam(g);
        return shuttleDish(g);
      }
      const [x, y] = EARTH;
      if (boxLinks().lit.line) beam(g);
      shuttleDish(g);
      globe(g, x, y, 25);
      if (taught('earth')) T(g, 'Earth', x, y + 42, 19, '#dff1fa');
    },
    among: (L) => L.push({ y: 1001, f: () => leads(g) }),
  },
});

/* the box seen close: the white front, with a mark over the socket for the way outside */
function closeBox(g, w, s, y) {
  R(g, w * 0.03, y - 70 * s, w * 0.94, 118 * s, 18 * s, '#e6ece2', 4);
  P(g, `M${w * 0.07} ${y - 56 * s}H${w * 0.27}M${w * 0.43} ${y - 56 * s}H${w * 0.6}`, null, 4, '#fff');
  P(g, `M${w * 0.7} ${y - 62 * s}V${y + 40 * s}`, null, 3, '#0c121066');
}
/* LAN over the four sockets for on board, WAN over the one for outside, as they are printed on a real one. Drawn last, over the door */
function closeLabels(g, w, s, y) {
  T(g, 'LAN', portAt('lan1') * w + (portAt('lan4') - portAt('lan1')) * w * 0.5, y - 56 * s, 17 * s, '#a85d00');
  wanLabel(g, portAt('wan') * w, y - 54 * s, 17 * s);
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
   the end of it, o.refuse(port) any words for a socket it may not go in, o.most lists every one of those (the panel is as tall as the longest from the start; a said() that is wrong, `bad: true`, is listed as it is, and gets the cross like a refusal),, and o.done(row) fills the
   row of buttons under it once it is in the right place. A socket that is in use is refused */
function socketPanel(o) {
  const since = { lit: -9, moved: -9 };
  let words = o.ask,
    verdict = '', // '' for plain words, or the cross or tick that goes with them
    bad = null, // the socket that was wrong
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
        (k) => `<button data-port="${k}" style="left:${portAt(k) * 100 - 8}%"><span>${socketName(k)}</span></button>`,
      )
      .join(
        '',
      )}<button data-plug><span>The plug</span></button></div><div class="tip words"><div id="log" aria-live="polite"></div><div class="most" aria-hidden="true"><p>${o.ask}</p>${[...o.most, 'That one is in use. Find an empty one.'].map((s) => judged(false, s)).join('')}${judged(true, 'Click! The light is on.')}</div></div><div class="row" id="end" style="visibility:hidden">${o.done()}${READ()}</div>`,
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
      flag(b, k === bad ? false : done && mine ? true : undefined);
      b.setAttribute('aria-pressed', mine);
      b.disabled = done;
      b.querySelector('span').textContent = socketName(k) + (mine ? ', plugged in' : who[k] ? ', in use' : '');
    }
    log.innerHTML = verdict ? verdict : `<p>${words}</p>`;
  }
  function put(k) {
    if (done) return;
    const was = ports()[o.cable];
    if (was === k) return;
    const no = o.refuse?.(k);
    if (no || boxLinks().at[k]) {
      tone(95, 0.16, 0, 'sine', 0.3, 60); // a soft thud
      bad = k;
      verdict = judged(false, no || 'That one is in use. Find an empty one.');
      return paint();
    }
    bad = null;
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
    verdict = r.end ? judged(true, r.text) : r.bad ? ((bad = k), judged(false, r.text)) : '';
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
    verdict = '';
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
    closeLabels(g, w, s, y);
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
      .join('')}</div><div class="tip" id="log" aria-live="polite"></div><div class="row" id="end"></div>`,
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
    log.innerHTML = words || `<p>${o.words()}</p>`;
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
      for (const c of all) flag(at(c));
      const no = !ports()[k] && o.refuse?.(k);
      if (no) {
        tone(95, 0.16, 0, 'sine', 0.3, 60);
        flag(at(k), false);
        return paint(judged(false, no, 'Not yet.', false));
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
      closeLabels(g, w, s, y);
    });
    requestAnimationFrame(animate);
  })();
}
