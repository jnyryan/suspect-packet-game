/* ---------- the shuttle, seen from outside, with its door shut against the dock. It is always there ---------- */
function shuttle(g) {
  g.save();
  g.translate(-1158, 265); // docked at the front end of the cargo bay
  for (const s of [-1, 1]) {
    g.save();
    g.translate(2850, 1085);
    g.scale(1, s);
    P(g, 'M-110 88L-150 176H-58L44 96Z', '#7d8f4e', 6); // wing
    P(g, 'M-140 152H-40L-58 172H-149Z', '#f5a92f', 4);
    R(g, -196, 60, 34, 34, 5, '#f08a2c', 4); // engine
    R(g, -176, 52, 150, 50, 16, '#59665f', 5);
    R(g, -164, 60, 96, 8, 4, '#ffffff22', 0);
    g.restore();
  }
  R(g, 2640, 1014, 34, 142, 4, '#2b3531', 5); // the rubber seal between the two doors
  P(g, 'M2650 1020V1150M2662 1020V1150', null, 3);
  P(
    g,
    'M2706 998H2900C2990 998 3054 1044 3068 1085C3054 1126 2990 1172 2900 1172H2706Q2668 1172 2668 1136V1034Q2668 998 2706 998Z',
    '#c9d3c4',
    6,
  );
  P(
    g,
    'M2706 1150H2900C2960 1150 3010 1130 3042 1110C3014 1148 2966 1172 2900 1172H2706Q2676 1172 2670 1148Z',
    '#0002',
    0,
  );
  P(g, 'M2880 1000H2908V1170H2880Z', '#f5a92f', 4);
  P(g, 'M2700 1014H2866', null, 5, '#ffffff66');
  hazard(g, 2672, 1030, 14, 110);
  R(g, 2688, 1030, 46, 110, 6, '#8b9a92', 5); // the door, shut
  R(g, 2700, 1046, 22, 26, 4, '#123a44', 4);
  P(g, 'M2711 1084V1126', null, 5);
  P(g, 'M2942 1030C2984 1038 3018 1060 3030 1085C3018 1110 2984 1132 2942 1140Z', '#123a44', 5); // cockpit glass
  P(g, 'M2956 1048C2982 1054 3002 1066 3010 1078', null, 5, '#6fe3ff88');
  P(g, 'M2984 1046V1124', null, 4);
  T(g, 'SHUTTLE', 2807, 1078, 25, '#39443f');
  for (let i = 0; i < 4; i++) R(g, 2766 + i * 23, 1100, 14, 12, 3, '#123a44', 3);
  g.restore();
}
/* ---------- inside the shuttle as it was, with two boxes, for Two Boxes (place: 'twoBoxes') until the cargo ship is built.
   35-shuttle-box.js has the shuttle with one box. The cabin itself is painted here, for both ---------- */
const CABIN = { x: 2680, y: 900, w: 480, h: 280, f: '#66736b', wall: '#3f4b45' },
  DISH = [3017, 846],
  EARTH = [3116, 776];
/* Each computer has its own cable to the router, and one more joins the router to the modem. They never cross */
const CORD = {
    pilot: [
      [2789, 975],
      [2789, 1024],
      [2846, 1024],
      [2846, 957],
    ],
    cargo: [
      [3067, 975],
      [3067, 1042],
      [2869, 1042],
      [2869, 957],
    ],
    out: [
      [2898, 957],
      [2898, 1024],
      [2966, 1024],
      [2966, 957],
    ],
  },
  CORD_HUE = { pilot: '#8fb35a', cargo: '#d8a13a', out: '#5cc8f2' },
  LINE = [[2992, 930], [2992, 908], [DISH[0], 908], DISH]; // from the modem, up through the roof
/* Which cables have something awake at both ends, and whether the line to Earth is up. Everything below is drawn from this,
   and trip() decides from it where a message stops, so the picture and the words cannot disagree */
function links() {
  const r = linked('srouter'),
    m = linked('smodem');
  return { router: r, modem: m, pilot: r && linked('pilot'), cargo: r && linked('cargo'), out: r && m, line: m };
}
/* a message from the pilot computer to 'cargo' or 'earth': the way it goes, as far as it gets, and whether it arrives */
function trip(to) {
  const on = links(),
    [x, y] = CORD.pilot[0];
  if (!on.pilot) return { path: [CORD.pilot[0], [x, y - 1]], ok: false }; // it cannot even leave
  if (to === 'cargo')
    return on.cargo ? { path: [...CORD.pilot, ...rev(CORD.cargo)], ok: true } : { path: CORD.pilot, ok: false };
  return on.out && on.line
    ? { path: [...CORD.pilot, ...CORD.out, ...LINE, EARTH], ok: true }
    : { path: CORD.pilot, ok: false };
}
/* a link light: it shines when it is on, so it does not rely on colour */
function lamp(g, x, y, on, t, s = 1) {
  if (on) {
    C(g, x, y, 15 * s, '#78ffa02e', 0);
    C(g, x, y, (9 + (still ? 1 : Math.sin(t * 4 + x) * 1.2)) * s, '#78ffa04d', 0);
  }
  R(g, x - 4.5 * s, y - 4.5 * s, 9 * s, 9 * s, 2 * s, on ? '#5dff92' : '#17211d', 2.2 * s);
  if (on) R(g, x - 2.5 * s, y - 3 * s, 3 * s, 3 * s, 1, '#fff', 0);
}
const socket = (g, x, y, col) => {
  R(g, x - 8, y - 7, 16, 13, 2, '#dfe6da', 2.5);
  R(g, x - 4.5, y - 4, 9, 7, 1, col || '#0b1110', 0);
};
const cabinet = (g, w) => {
  R(g, -w / 2, -34, w, 34, 4, '#4c5952');
  R(g, -w / 2 + 7, -24, w - 14, 18, 3, '#3c4742', 3);
  R(g, -w / 2 - 5, -38, w + 10, 9, 3, '#8b9a92');
};
/* one of the two computers. `side` is the side of its socket, and `art` is what its screen shows when it is connected */
function computer(g, t, id, side, art) {
  const on = (here.lit || links)()[id],
    hue = (here.hue || CORD_HUE)[id];
  R(g, -46, -46, 92, 46, 5, '#4c5952');
  R(g, -40, -40, 80, 34, 3, '#3c4742', 3);
  P(
    g,
    'M-30 -30H2M-30 -22H2M-30 -14H2'.replace(/-30/g, side > 0 ? '-32' : '0').replace(/H2/g, side > 0 ? 'H0' : 'H32'),
    null,
    3,
    '#232c28',
  );
  R(g, -11, -56, 22, 12, 2, '#2b3531');
  R(g, -39, -106, 78, 54, 7, '#2b3531');
  R(g, -32, -99, 64, 40, 3, on ? '#123a44' : '#1d2623', 0);
  if (on) art(g);
  else P(g, 'M-9 -88L9 -70M9 -88L-9 -70', null, 5, '#ff9c86');
  R(g, -34, -53, 68, 9, 3, '#a4b0a8', 3);
  socket(g, side * 25, -25, on || (here.lit ? ports()[id] : linked(id)) ? hue : null);
  lamp(g, side * 12, -25, on, t);
}
Object.assign(GEAR, {
  pilot(g, t) {
    computer(g, t, 'pilot', 1, (g) => {
      P(g, 'M-24 -68L-8 -82L4 -74L24 -92', null, 3.5, '#6fe3ff'); // the way home
      C(g, 24, -92, 4, '#f5a92f', 0);
      P(g, 'M-24 -90H-12M-24 -84H-16', null, 2.5, '#6fe3ff88');
    });
  },
  cargo(g, t) {
    computer(g, t, 'cargo', -1, (g) => {
      if (S?.inbox) envelope(g, 0, -79, 1.35, '#fff6e0');
      else
        for (const [x, y] of [
          [-20, -76],
          [-4, -76],
          [12, -76],
          [-4, -90],
        ])
          R(g, x - 4, y - 4, 13, 12, 1, '#d8a13a', 2.5);
    });
  },
  srouter(g, t) {
    const on = links();
    cabinet(g, 84);
    R(g, -46, -78, 92, 44, 9, '#e6ece2');
    P(g, 'M-38 -70H8', null, 3, '#fff');
    R(g, 16, -72, 22, 8, 3, on.router ? '#f5a92f' : '#4a4f4b', 2.5); // is it on at all?
    [
      [-22, 'pilot'],
      [1, 'cargo'],
      [30, 'out'],
    ].forEach(([x, k]) => {
      socket(g, x, -43, CORD_HUE[k]);
      lamp(g, x, -57, on[k], t, 0.8);
    });
    P(g, 'M15 -60V-38', null, 2.5, '#0c121055');
  },
  smodem(g, t) {
    const on = links();
    cabinet(g, 68);
    R(g, -34, -96, 68, 62, 8, '#2b3f4a');
    R(g, -27, -89, 54, 17, 3, '#101a1f', 2.5);
    [on.modem, on.line, on.out].forEach((v, i) => C(g, -16 + i * 16, -80.5, 4.5, v ? '#5cc8f2' : '#22343b', 2));
    P(g, 'M-6 -56Q1 -67 8 -56T22 -56', null, 4, on.line ? '#5cc8f2' : '#3b5560');
    socket(g, -12, -43, CORD_HUE.out);
    lamp(g, -24, -56, on.out, t, 0.8);
  },
  hatch() {},
});
const globe = (g, x, y, r) => {
  g.save();
  g.translate(x, y);
  g.scale(r / 25, r / 25);
  C(g, 0, 0, 33, '#5cc8f222', 0);
  C(g, 0, 0, 25, '#2f74b5', 3);
  P(
    g,
    'M-16 -13q10 -8 18 -2q-2 8 -8 8q-2 8 -8 4q-6 -4 -2 -10zM4 2q10 -4 14 2q-2 10 -10 12q-6 -6 -4 -14z',
    '#6fae5a',
    0,
  );
  g.restore();
};
/* a cable with a plug at each end, on its own */
const patchCable = (g) => {
  for (const [w, c] of [
    [13, INK],
    [7, CORD_HUE.cargo],
  ])
    P(g, 'M-30 -16C0 -52 34 -30 6 0S0 52 30 16', null, w, c);
  for (const [x, y, a] of [
    [-34, -12, 2.4],
    [34, 12, -0.75],
  ]) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    R(g, -6, -9, 24, 18, 2, '#dfe9dd', 3.5);
    R(g, 3, -5, 9, 10, 2, '#b9c6b6', 2);
    g.restore();
  }
};
function cords(g) {
  const line = (c, w, col) => {
    g.beginPath();
    c.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
    g.lineWidth = w;
    g.strokeStyle = col;
    g.stroke();
  };
  for (const k in CORD) {
    const loose = !linked(k) && k !== 'out', // pulled out of the computer, so it ends on the floor
      c = loose ? [[3036, 1034], [3024, 1042], ...CORD[k].slice(2)] : CORD[k];
    line(c, 10, INK);
    line(c, 5, CORD_HUE[k]);
    if (loose) {
      g.save();
      g.translate(3040, 1031);
      g.rotate(-0.6);
      R(g, -3, -7, 18, 14, 2, '#dfe9dd', 3);
      g.restore();
    }
  }
  line(LINE, 10, INK);
  line(LINE, 5, '#5cc8f2');
}
/* the wall with everything on it, for a panel to show a piece of */
function cabinWall(g, t) {
  for (const id of ['pilot', 'srouter', 'smodem', 'cargo']) {
    g.save();
    g.translate(STUFF[id].x, STUFF[id].y);
    C(g, 0, 2, STUFF[id].hw + 8, '#0005', 0, INK, 10);
    GEAR[id](g, t);
    g.restore();
  }
  cords(g);
}
/* a striped curtain, from x0 to x1. open goes from 0 to 1 */
function curtain(g, x0, x1, y0, y1, open) {
  const w = ((x1 - x0) / 2) * (1 - open * 0.9);
  for (const s of [1, -1]) {
    const a = s > 0 ? x0 : x1,
      n = 7;
    for (let i = 0; i < n; i++) {
      const p = a + (s * w * i) / n,
        q = (s * w) / n;
      P(
        g,
        `M${p.toFixed(1)} ${y0}h${q.toFixed(1)}V${y1 - 4}q${(-q / 2).toFixed(1)} 9 ${(-q).toFixed(1)} 0z`,
        i % 2 ? '#93493b' : '#7c3b30',
        3,
      );
    }
  }
  R(g, x0 - 8, y0 - 8, x1 - x0 + 16, 11, 5, STEEL, 3.5);
}
let cabin = null; // the parts that never change, painted once
function paintCabin() {
  const k = Math.min(sc * dpr, 2.5),
    [x0, y0, x1, y1] = [2560, 800, 3260, 1290];
  cabin = cabin || document.createElement('canvas');
  cabin.width = (x1 - x0) * k;
  cabin.height = (y1 - y0) * k;
  cabin.box = [x0, y0, x1 - x0, y1 - y0];
  const g = cabin.getContext('2d'),
    q = CABIN;
  g.lineCap = g.lineJoin = 'round';
  g.scale(k, k);
  g.translate(-x0, -y0);
  for (const s of [-1, 1]) {
    g.save();
    g.translate(0, 1040);
    g.scale(1, s);
    P(g, 'M2740 150L2704 232H2806L2930 150Z', '#7d8f4e', 6); // wing
    P(g, 'M2716 206H2826L2806 228H2706Z', '#f5a92f', 4);
    g.restore();
  }
  for (const y of [884, 1130]) R(g, 2622, y, 46, 66, 8, '#f08a2c', 5); // engines
  R(g, 2610, 1018, 60, 138, 4, '#1d2623', 5); // the way to the airlock, behind the door
  P(g, 'M2624 1024V1150M2638 1024V1150M2652 1024V1150', null, 4, '#39443f');
  P(
    g,
    'M2690 872H3120C3188 876 3238 960 3238 1040C3238 1120 3188 1204 3120 1208H2690Q2648 1208 2648 1166V914Q2648 872 2690 872Z',
    '#c9d3c4',
    6,
  );
  P(
    g,
    'M2664 1190H3110C3170 1180 3216 1120 3226 1066C3232 1130 3186 1204 3120 1208H2690Q2668 1208 2656 1192Z',
    '#0002',
    0,
  );
  P(g, 'M2700 884H3110', null, 5, '#ffffff77');
  P(g, 'M3174 932C3204 958 3220 1002 3220 1040C3220 1078 3204 1122 3174 1148Z', '#123a44', 5); // cockpit glass
  P(g, 'M3186 966C3200 986 3207 1012 3208 1034', null, 5, '#6fe3ff88');
  P(g, 'M3176 1040H3218', null, 4);
  paintRoom(g, q);
  T(g, 'SHUTTLE', 2910, 1158, 25, '#ffffff66');
  hazard(g, 2683, 1024, 14, 126);
  R(g, 2664, 1030, 26, 114, 5, '#8b9a92', 5); // the door, shut
  P(g, 'M2677 1044V1130', null, 4);
  // the dish on the roof
  R(g, DISH[0] - 20, 862, 40, 16, 4, '#4c5952');
  P(g, `M${DISH[0]} 866V846`, null, 8);
  P(g, `M${DISH[0] - 24} 828Q${DISH[0] - 10} 868 ${DISH[0] + 28} 856Q${DISH[0] + 8} 828 ${DISH[0] - 24} 828Z`, STEEL);
}
Object.assign(PLACES, {
  twoBoxes: {
    floor: [[2712, 1022, 3134, 1166]],
    blocks: [],
    view: [2628, 742, 3250, 1216], // the camera shows all of this at once and stays put
    things: {
      pilot: { name: 'pilot computer', x: 2764, y: 1000, hw: 46, kind: 'spot' },
      srouter: { name: 'router', x: 2868, y: 1000, hw: 42, kind: 'spot' },
      smodem: { name: 'modem', x: 2978, y: 1000, hw: 34, kind: 'spot' },
      cargo: { name: 'cargo computer', x: 3092, y: 1000, hw: 46, kind: 'spot' },
      hatch: { name: 'door', x: 2692, y: 1072, hw: 16, kind: 'spot', flat: 1 },
    },
    paint: paintCabin,
    behind(g) {
      g.drawImage(cabin, ...cabin.box);
      const [x, y] = EARTH;
      if (links().line) {
        g.setLineDash([9, 10]);
        g.lineDashOffset = still ? 0 : -t * 40;
        P(g, `M${DISH[0] + 8} ${DISH[1] - 8}L${x - 18} ${y + 16}`, null, 3.5, '#5cc8f2cc');
        g.setLineDash([]);
      }
      globe(g, x, y, 25);
      T(g, 'Earth', x, y + 42, 19, '#dff1fa');
    },
    among: (L) => L.push({ y: 1001, f: () => cords(g) }), // over the cabinets and under the player
  },
});
