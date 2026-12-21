/* ---------- the shuttle, seen from outside, with its door shut against the dock. It is always there ---------- */
function shuttle(g) {
  g.save();
  g.translate(-1158, 265); // docked at the front end of the cargo bay
  shuttleHull(g);
  T(g, 'SHUTTLE', 2807, 1078, 25, '#39443f');
  g.restore();
}
/* where the dish on its roof is, for a message to or from the shuttle */
const PARKED = [1650, 1216];
/* the shuttle from outside, with its door at the left. Its name is left off, so that it can be drawn facing either way */
function shuttleHull(g) {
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
  // the dish on the roof
  R(g, 2776, 986, 44, 16, 4, '#4c5952');
  P(g, 'M2798 990V966', null, 10);
  P(g, 'M2798 990V966', null, 4, STEEL);
  P(g, 'M2766 944Q2784 990 2834 976Q2808 944 2766 944Z', STEEL, 5);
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
  for (let i = 0; i < 4; i++) R(g, 2766 + i * 23, 1100, 14, 12, 3, '#123a44', 3);
}
/* ---------- inside the shuttle. 35-shuttle-box.js has its box, its table and its cables. The cabin itself and its two computers are here ---------- */
const CABIN = { x: 2680, y: 900, w: 720, h: 350, f: '#66736b', wall: '#3f4b45' },
  DISH = [3152, 846],
  EARTH = [3251, 776];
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
function computer(g, t, id, side, art, o = {}) {
  const on = here.lit()[id],
    hue = here.hue[id];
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
  if (o.face) face(g, 0, -79, t, o.face);
  else if (on) art(g);
  else P(g, 'M-9 -88L9 -70M9 -88L-9 -70', null, 5, '#ff9c86');
  R(g, -34, -53, 68, 9, 3, '#a4b0a8', 3);
  socket(g, side * 25, -25, on || here.plugged(id) ? hue : null);
  lamp(g, side * 12, -25, on, t);
}
/* the helm: a console standing in the nose, facing the cockpit window, with the pilot computer's screen built into it, a throttle and
   a stick. Its socket is on the side facing the gateway */
function helm(g, t, o = {}) {
  const on = here.lit().pilot,
    sx = 30,
    sy = -92;
  R(g, -22, -36, 44, 36, 5, '#4c5952'); // its stand
  R(g, -16, -30, 32, 22, 3, '#3c4742', 3);
  P(g, 'M-48 -36H38L48 -62H-40Z', '#8b9a92', 4); // the desk, sloping up to the window
  for (let i = 0; i < 4; i++) R(g, -22 + i * 11, -54, 7, 7, 1, ['#f5a92f', '#8ff0a0', '#e08fb0', '#ffd257'][i], 2);
  P(g, 'M-36 -48V-70', null, 4);
  R(g, -42, -78, 12, 9, 3, '#ff5a3c', 3); // the throttle
  P(g, 'M4 -50L0 -70', null, 4);
  C(g, -1, -73, 6, '#2b3531', 3); // the stick
  R(g, sx - 26, sy - 30, 52, 60, 6, '#2b3531'); // the pilot computer's screen, set into the desk
  R(g, sx - 20, sy - 24, 40, 46, 3, on ? '#123a44' : '#1d2623', 0);
  g.save();
  g.translate(sx, sy);
  if (o.face) face(g, 0, 0, t, o.face);
  else if (on) {
    g.scale(0.62, 0.62);
    P(g, 'M-26 11L-10 -3L2 5L22 -11', null, 3.5, '#6fe3ff'); // the way home
    C(g, 22, -11, 4, '#f5a92f', 0);
    P(g, 'M-26 -9H-14M-26 -3H-18', null, 2.5, '#6fe3ff88');
  } else P(g, 'M-8 -8L8 8M8 -8L-8 8', null, 5, '#ff9c86');
  g.restore();
  socket(g, -22, -18, on || here.plugged('pilot') ? here.hue.pilot : null);
  lamp(g, -8, -18, on, t, 0.8);
}
Object.assign(GEAR, {
  pilot: helm,
  cargo(g, t, o) {
    computer(
      g,
      t,
      'cargo',
      here === PLACES.shuttle ? 1 : -1, // on the shuttle it stands left of the box, on the cargo ship right of its router
      (g) => {
        if (S?.inbox) envelope(g, 0, -79, 1.35, '#fff6e0');
        else
          for (const [x, y] of [
            [-20, -76],
            [-4, -76],
            [12, -76],
            [-4, -90],
          ])
            R(g, x - 4, y - 4, 13, 12, 1, '#d8a13a', 2.5);
      },
      o,
    );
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
/* the shuttle with nothing in it: its hull, wings, engines, cabin, door and dish. shuttleRoof() has the same outline, with the roof on */
const CABIN_HULL =
  'M2690 872H3360C3428 876 3478 966 3478 1075C3478 1184 3428 1274 3360 1278H2690Q2648 1278 2648 1236V914Q2648 872 2690 872Z';
function cabinShell(g) {
  for (const s of [-1, 1]) {
    g.save();
    g.translate(0, 1075); // the middle of the hull, from front wall to back
    g.scale(1, s);
    P(g, 'M2790 185L2754 267H2920L3090 185Z', '#7d8f4e', 6); // wing
    P(g, 'M2766 241H2940L2920 263H2756Z', '#f5a92f', 4);
    g.restore();
  }
  for (const y of [884, 1200]) R(g, 2622, y, 46, 66, 8, '#f08a2c', 5); // engines
  R(g, 2610, 1053, 60, 138, 4, '#1d2623', 5); // the way to the airlock, behind the door
  P(g, 'M2624 1059V1185M2638 1059V1185M2652 1059V1185', null, 4, '#39443f');
  P(g, CABIN_HULL, '#c9d3c4', 6);
  P(
    g,
    'M2664 1260H3350C3410 1250 3456 1180 3466 1101C3472 1185 3426 1274 3360 1278H2690Q2668 1278 2656 1262Z',
    '#0002',
    0,
  );
  P(g, 'M2700 884H3350', null, 5, '#ffffff77');
  P(g, 'M3414 940C3444 970 3460 1025 3460 1075C3460 1125 3444 1180 3414 1210Z', '#123a44', 5); // cockpit glass
  P(g, 'M3426 978C3440 1002 3447 1035 3448 1068', null, 5, '#6fe3ff88');
  P(g, 'M3416 1075H3458', null, 4);
  paintRoom(g, CABIN);
  hazard(g, 2683, 1059, 14, 126);
  R(g, 2664, 1065, 26, 114, 5, '#8b9a92', 5); // the door, shut
  P(g, 'M2677 1079V1165', null, 4);
  // the dish on the roof
  R(g, DISH[0] - 20, 862, 40, 16, 4, '#4c5952');
  P(g, `M${DISH[0]} 866V846`, null, 8);
  P(g, `M${DISH[0] - 24} 828Q${DISH[0] - 10} 868 ${DISH[0] + 28} 856Q${DISH[0] + 8} 828 ${DISH[0] - 24} 828Z`, STEEL);
}
let cabin = null; // the parts that never change, painted once
function paintCabin() {
  const k = Math.min(sc * dpr, 2.5),
    [x0, y0, x1, y1] = [2560, 800, 3500, 1360];
  cabin = cabin || document.createElement('canvas');
  cabin.width = (x1 - x0) * k;
  cabin.height = (y1 - y0) * k;
  cabin.box = [x0, y0, x1 - x0, y1 - y0];
  const g = cabin.getContext('2d'),
    q = CABIN;
  g.lineCap = g.lineJoin = 'round';
  g.scale(k, k);
  g.translate(-x0, -y0);
  cabinShell(g);
  T(g, 'SHUTTLE', 2772, 1228, 22, '#ffffff66'); // clear of the tech workstation
}
