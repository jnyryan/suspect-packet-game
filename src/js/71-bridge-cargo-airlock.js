/* ---------- bridge, cargo bay, airlock ---------- */
/* what you can ask Vega: question, answer, the word it needs if a mission has to teach that first, and what goes under Tell me more */
const ASK = [
  ['Status report', () => mission().about?.('core')?.status || 'All systems healthy.'],
  ['What is hardware?', () => 'The parts you can touch. I am not hardware. The box I live in is.', 'hardware'],
  [
    'What is a swap test?',
    () => 'You change one part for one you know works, and see if that fixes it. One part. Not two.',
    'swap',
  ],
  [
    'What is Wi-Fi?',
    () =>
      `Messages carried by radio. ${taught('ap') ? 'The access point' : 'A box on the wall'} in the ${STUFF.ap.x === ORIGIN.ap.x ? 'cargo bay' : 'mess'} listens for them.`,
    'wifi',
  ],
  [
    'What is a switch?',
    () =>
      'A box with a socket for every device. It reads who each message is for, and sends it down one cable only. Ours is in the server bay.',
    'plates',
  ],
  [
    'What is a hub?',
    () =>
      'An old box that copies every message to every cable plugged into it. Very busy. Very rude. We still have one, in engineering.',
    'hub',
  ],
  [
    'What is an access point?',
    () =>
      `A box whose only job is to join the Wi-Fi to the cables. ${STUFF.ap.x === ORIGIN.ap.x ? 'Ours is on the cargo bay wall, where the killbots are.' : 'Ours has been moved into the mess, for the film.'}`,
    'ap',
  ],
  [
    'What is interference?',
    () =>
      'Other things making a racket on the same radio as the Wi-Fi. The bars can look fine while messages go missing.',
    'noise',
  ],
  [
    'What is an IP address?',
    () =>
      'A number that tells the network where to find a device. Mine is 192.168.1.3. No two devices here should ever have the same one.',
    'address',
  ],
  [
    'What is a packet?',
    () =>
      'A small piece of a message with an address on the front. Everything I say travels as packets. The orange tags on the floor cables are packets moving.',
    'packet',
  ],
  [
    'What does ping do?',
    () => 'It calls an address and waits for a reply. A reply means something is there. The ms says how long it took.',
    'scanner',
  ],
  [
    'What is a server?',
    () => 'A computer whose job is answering others. I run on one. Try ping .3 and I will answer.',
    'server',
  ],
  [
    'What is a lease?',
    () => 'An address you borrow for a while, like a ticket. When the time is up, it goes back for somebody else.',
    'book',
  ],
  [
    'What is a MAC address?',
    () => 'The name a device is given in the factory. Its IP address can change. That name stays the same.',
    'mac',
  ],
  [
    'What is a default gateway?',
    () =>
      'The number of the way out. A device sends anything for outside to that number first. Ours is .1, the router.',
    'gate',
    () =>
      'A device never needs it to reach somebody on board. The router has two numbers because it is the door between two networks.',
  ],
  [
    'LAN or WAN?',
    () =>
      'LAN means Local Area Network. That is the small one, on board. WAN means Wide Area Network. That is the big one, outside.',
    'wan',
  ],
  [
    'What is a firewall?',
    () => 'A guard on the door between two networks. It lets in answers to us, and keeps strangers out.',
    'firewall',
    () =>
      'It can tell an answer from a stranger, because it remembers who we wrote to. Ours is inside the router, as it is in most homes.',
  ],
  [
    'What is a strong password?',
    () => 'One that is long, and that nobody would guess. Three random words are good. Your own name is not.',
    'guest',
    () =>
      'Long beats clever. Each extra letter gives a guesser many times more to try. Swapping an o for a 0 hardly helps.',
  ],
  [
    'What is guest Wi-Fi?',
    () => 'A second Wi-Fi, with a password of its own, for visitors. It reaches the internet, and nothing on board.',
    'guest',
  ],
  [
    'What is an internet provider?',
    () => 'The company at the other end of the line outside. If that line breaks, only they can mend it.',
    'provider',
  ],
  [
    'What is a hop?',
    () => 'One step on the way from here to there. If something does not arrive, test one hop at a time.',
    'provider',
    () => 'Earth is many hops away. Each one is a box that reads the address, and passes the packet on.',
  ],
  [
    'Who is Null?',
    () =>
      taught('virus')
        ? 'A hacker, far away. It sends out a virus: a program that copies itself from one computer to another. Who is it? Unknown.'
        : 'A hacker: it gets into computers that are not its own. Who is it? Unknown.',
    'null',
    () => taught('virus') && 'The virus crosses networks by itself, so its proper name is a <b>worm</b>.',
  ],
  [
    'What is an update?',
    () => 'A newer version of a program. It mends the weak spots that a virus gets in by.',
    'update',
  ],
  [
    'What is a virus scan?',
    () => 'It looks for a virus. It only finds what is on its list, so the list has to be new.',
    'scan',
  ],
  ['Can I keep a killbot?', () => 'No. You asked yesterday as well.', 'yesterday'],
  ['Should I press the airlock button?', () => 'I advise against it. I have calculated that you will do it anyway.'],
];
function vega(i) {
  const asks = [...ASK.filter((a) => !a[2] || taught(a[2])), ...(mission().asks || [])],
    line =
      i === undefined
        ? mission().crew?.().core ||
          `I am Vega, the ship’s AI. ${taught('server') ? 'I run on the server behind you, and ' : ''}I am on the network like everything else. What do you need?`
        : asks[i][1]();
  if (i !== undefined) {
    msg('you', asks[i][0]);
    msg('core', line);
  }
  show(
    `${head('Vega, the ship AI')}<p class="tip">“${esc(line)}”</p>${more(i !== undefined && asks[i][3]?.())}<div class="row">${asks.map((a, k) => `<button data-q="${k}">${a[0]}</button>`).join('')}</div>${OK()}`,
  );
  gearPic('core', 0.72, 60);
  $('#ok').onclick = shut;
  panel.querySelectorAll('[data-q]').forEach(
    (b) =>
      (b.onclick = () => {
        sfx.key();
        vega(+b.dataset.q);
      }),
  );
}
function info(id, title, html, s, dy) {
  show(`${head(title)}${html}${OK()}`);
  gearPic(id, s, dy);
  $('#ok').onclick = shut;
}
function extra(id) {
  if (id === 'core') vega();
  if (id === 'server')
    info(
      id,
      'AI server',
      `<dl class="facts">${fact('Runs', 'Vega, the ship AI')}${fact('IP address', ipH(3), 'address', 'num')}${fact('Status', 'Stable all day')}</dl>` +
        '<p class="tip">A server is a computer that answers requests from other devices. When you talk to Vega, your question goes by Wi-Fi to the access point, then down a cable to this rack. The answer comes back the same way.</p>',
      0.64,
      50,
    );
  const onHub = fact('Joined by', taught('hub') ? 'Cable, to the hub' : 'Cable', 'wifi');
  if (id === 'hub') {
    info(
      id,
      'Hub',
      `<p class="tip">An old box that joins cables. A <b>hub</b> copies every ${parcel(1)} to everything plugged into it. The big switch sends each one only where it is meant to go.</p>` +
        more(
          `So the engine core and the power computer get each other’s ${parcel()}, and throw away the ones that are not for them. Watch the two cables!`,
          'With two quiet machines, nobody minds. On a whole ship the cables would fill up, and anything on a hub can see what is meant for somebody else. So people use switches now.',
        ),
      1.3,
      36,
    );
  }
  if (id === 'power')
    info(
      id,
      'Power computer',
      `<dl class="facts">${fact('Status', 'Running')}${onHub}${fact('IP address', ipH(7), 'address', 'num')}</dl>` +
        '<p class="tip">This turns the lights and the power on and off. The breaker beside it does the same by hand.</p>',
      1.1,
      54,
    );
  if (id === 'engine')
    info(
      id,
      'Engine core',
      `<dl class="facts">${fact('Status', 'Running')}${onHub}${fact('IP address', ipH(8), 'address', 'num')}</dl>` +
        '<p class="tip">This makes the purple light that pushes the ship along. It is on the network too, so the bridge can ask how it is doing.</p>',
      0.5,
      54,
    );
  if (id === 'chair') {
    const n = (S.sat = (S.sat || 0) + 1);
    talk('juno', ['That is my chair.', 'Still my chair.', 'I am adding this to my report.'][Math.min(n, 3) - 1]);
  }
  if (id === 'ap')
    info(
      id,
      'Wi-Fi access point',
      `<dl class="facts">${fact('IP address', ipH(5), 'address', 'num')}${fact('By radio', ['5 killbots', 'Pip', 'the games console', 'Vega’s projector', S.joined && 'your tablet'].filter(Boolean).join(', '))}</dl>` +
        `<p class="tip">This box turns ${taught('packet') ? 'packets' : 'messages'} from the cable into radio waves, and back again. That is how the killbots and Pip stay on the network with no cables.</p>`,
      0.95,
      44,
    );
  if (id === 'bots') {
    show(
      `${head('Killbots')}<dl class="facts">${fact('Status', 'Standby, ready to deploy')}${fact('Connection', 'Wi-Fi only', 'wifi')}${fact('IP addresses', '192.168.1.101 to .105', 'address')}</dl><p class="tip">${pick(['Killbot 3 would like to know if it is lunchtime.', 'Killbot 1 has been practising looking scary. Please say something nice.', 'Killbot 5 is asleep. Do not wake killbot 5.'])}</p><div class="row">${btn('dep', 'Deploy killbots')}</div>${OK()}`,
    );
    icon($('#pic'), (g, w, h) => {
      g.translate(w / 2, h * 0.94);
      g.scale(w / 160, w / 160);
      killbot(g, 1, { n: 3, face: 1 });
    });
    $('#ok').onclick = shut;
    $('#dep').onclick = () => {
      sfx.no();
      msg('bots', 'Deploy request received. Reason: “because it would be cool”. Request denied.');
      panel.querySelector('.tip').textContent = 'Request denied. A commander has to sign that off, and Juno said no.';
      $('#dep').disabled = true;
    };
  }
  if (id === 'dock')
    info(
      id,
      'Shuttle dock',
      `<p>Sealed. The shuttle is docked right outside.</p><p class="tip">Its door and ours fit together with a tight rubber seal, so no air can get out. That is why this end is safe. The other airlock is not!</p>${more('The airlock at the other end of the cargo bay has nothing outside it but space.')}`,
      1.1,
      48,
    );
  if (id === 'airlock') {
    show(
      `${head('Airlock')}<p>There is a big red button. Under it, a sign says <b>do not press</b>.</p><p class="tip">No shuttle is docked at this end. Behind the outer door is empty space. The inner door shuts first, to keep the air in the ship.</p><div class="row">${btn('me', 'Press it')}${btn('pip', 'Send Pip first')}</div>${OK('Walk away')}`,
    );
    gearPic('airlock', 1.1, 48);
    $('#ok').onclick = shut;
    $('#me').onclick = () => eject('me');
    $('#pip').onclick = () => eject('pip');
  }
  if (id === 'helm') fly();
}
/* out of the airlock and back again; the mission carries on */
let F = null;
function eject(who) {
  canClose = true;
  shade.hidden = true;
  hush();
  mode = 'float';
  held = null;
  path_ = [];
  goal = null;
  near = null;
  useBtn();
  F = { who, a: 0, x: 130, y: 1350, r: 0 };
  cv.focus({ preventScroll: true });
  sfx.alarm();
  tone(900, 1.4, 0.5, 'sawtooth', 0.05, 60);
  for (let i = 0; i < 9; i++) tone(520 - i * 22, 0.3, 1.2 + i * 0.28, 'triangle', 0.05, 380 - i * 20);
}
function floatStep(dt) {
  F.a += dt;
  const p = Math.max(0, F.a - 0.6);
  F.x = 130 - Math.min(p, 0.5) * 260 - p * 62;
  F.y = 1350 + p * 18; // down, and clear of the engines
  F.r = still ? -0.4 : -p * 1.5;
  F.s = Math.max(0.35, 1 - p * 0.11);
  focus = { x: F.x, y: F.y };
  if (F.a > 6.2) floatEnd();
}
function floatEnd() {
  if (!F) return;
  const pipOut = F.who === 'pip',
    n = (S.floats = (S.floats || 0) + 1);
  F = null;
  focus = null;
  mode = 'play';
  S.x = 250;
  S.y = 1390;
  pet = { x: S.x - 44, y: S.y - 96 };
  sfx.up();
  cam.x = S.x;
  cam.y = S.y;
  if (pipOut) msg('pip', 'I was out there for six seconds. I saw everything. Never again.');
  else
    msg(
      'pip',
      [
        'Got you with the tow line. Please do not do that again.',
        'Again? The sign is right there.',
        'I have started keeping score. That is three.',
        'At this point I think you enjoy it.',
      ][Math.min(n, 4) - 1],
    );
  if (n === 1 && hacked()) msg('null', 'even i would not press that.');
  if (n === 1) whyOut(pipOut);
}
/* why that happened, the first time. Space does not pull: the air inside pushes */
function whyOut(pipOut) {
  const who = pipOut ? 'Pip' : 'you';
  show(
    `${head(pipOut ? 'Why did Pip fly out?' : 'Why did you fly out?')}<p>The ship is full of air. Space has none. Open the door, and all the air rushes out and takes ${who} with it.</p><p>It is like letting go of a balloon: the air inside wants to get out.</p><p class="tip">A real airlock has two doors, and never opens both at once. It lets the air out slowly before the outside door opens, so nobody goes flying. The shuttle dock is safe, because the shuttle is sealed against the door.</p>${more(`Space did not pull ${who} out. The air pushed. The air in here presses on everything, with about the weight of ten tonnes on every square metre. Outside there is no air to press back.`)}${OK()}`,
  );
  gearPic('airlock', 1.1, 48);
  $('#ok').onclick = shut;
  sprung();
}
function floatDraw() {
  if (F.a > 0.4) {
    R(g, 122, 1295, 30, 110, 5, '#05080a', 5); // the outer door, open
    g.globalAlpha = Math.max(0, 0.5 - (F.a - 0.4) * 0.4);
    for (let i = 0; i < 7; i++)
      C(g, 60 - i * 26 * (F.a * 0.8), 1350 + Math.sin(i * 2.3 + F.a * 3) * 26, 12 + i * 5, '#dfe9ea', 0);
    g.globalAlpha = 1;
  }
  g.save();
  g.translate(F.x, F.y - 40 * F.s);
  g.rotate(F.r);
  g.scale(F.s, F.s);
  const c = COLORS[me().color][1];
  if (F.who === 'me') {
    g.translate(0, bodyOf(me()).float);
    operator(g, { t: t * 2, ...looks(me()), dir: 1, move: 1 });
  } else {
    g.scale(1.6, 1.6);
    drone(g, { t, color: c, dir: 1 });
  }
  g.restore();
  if (F.a > 1) {
    const n = Math.min(16, Math.floor((F.a - 1) * 4)),
      w = F.who === 'me' ? 'WH' + 'Y'.repeat(n + 1) : 'B' + 'E'.repeat(n + 2) + 'P';
    g.save();
    g.translate(F.x - 10, F.y - 110 * F.s - 18);
    g.font = '700 26px "Chakra Petch",sans-serif';
    const z = g.measureText(w).width + 26;
    R(g, -z / 2, -21, z, 40, 12, '#eef2e6', 3);
    P(g, 'M-6 18L2 32L12 18z', '#eef2e6', 0);
    T(g, w, 0, 1, 26, '#17130b');
    g.restore();
  }
}
/* helm: fly through the rings, dodge the rocks */
function fly() {
  show(
    `<h2 style="padding-right:54px">Helm</h2><p>Steer with the arrow keys, or slide your finger. Fly through the rings and dodge the rocks.</p><canvas id="sky" class="scene" style="height:min(340px,44vh);touch-action:none"></canvas><div class="row" style="justify-content:space-between"><b id="sc">Rings 0</b><span id="hit">Shields 100%</span></div>${OK('Leave the helm')}`,
    { wide: 1 },
  );
  const c = $('#sky'),
    say = $('#sc'),
    hit = $('#hit');
  $('#ok').onclick = shut;
  let x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    k = {},
    n = 0,
    sh = 100,
    shake = 0,
    lt = 0,
    next = 0.5;
  const w = c.clientWidth,
    h = c.clientHeight,
    d = Math.min(devicePixelRatio || 1, 2);
  c.width = w * d;
  c.height = h * d;
  const q = c.getContext('2d');
  q.lineCap = q.lineJoin = 'round';
  const st = Array.from({ length: 120 }, () => ({
      x: (Math.random() - 0.5) * 8,
      y: (Math.random() - 0.5) * 5,
      z: Math.random() * 6 + 0.2,
    })),
    ob = [];
  const kd = (e) => {
      const v = K(e);
      if (v.startsWith('Arrow') || 'wasd'.includes(v)) {
        e.preventDefault();
        k[v] = 1;
      }
    },
    ku = (e) => delete k[K(e)];
  addEventListener('keydown', kd);
  addEventListener('keyup', ku);
  c.onpointermove = c.onpointerdown = (e) => {
    const b = c.getBoundingClientRect();
    tx = (((e.clientX - b.left) / b.width) * 2 - 1) * 1.3;
    ty = (((e.clientY - b.top) / b.height) * 2 - 1) * 0.8;
  };
  after = () => {
    removeEventListener('keydown', kd);
    removeEventListener('keyup', ku);
    if (n >= 8) msg('juno', `${n} rings. You can fly, ${me().name}. Do not let it go to your head.`);
    else if (sh < 60) msg('core', 'I have moved the rocks to my list of things you are bad at.');
  };
  const loop = (now) => {
    if (!c.isConnected || shade.hidden) {
      removeEventListener('keydown', kd);
      removeEventListener('keyup', ku);
      return;
    }
    const dt = Math.min(0.05, (now - lt) / 1000 || 0);
    lt = now;
    tx += ((k.ArrowRight || k.d ? 1 : 0) - (k.ArrowLeft || k.a ? 1 : 0)) * dt * 2;
    ty += ((k.ArrowDown || k.s ? 1 : 0) - (k.ArrowUp || k.w ? 1 : 0)) * dt * 1.6;
    tx = Math.max(-1.3, Math.min(1.3, tx));
    ty = Math.max(-0.8, Math.min(0.8, ty));
    x += (tx - x) * dt * 5;
    y += (ty - y) * dt * 5;
    shake = Math.max(0, shake - dt * 2);
    next -= dt;
    if (next < 0) {
      next = 0.75;
      ob.push({
        ring: ob.length % 2 === 0,
        x: (Math.random() - 0.5) * 2.4,
        y: (Math.random() - 0.5) * 1.5,
        z: 6,
        r: Math.random() * 6,
      });
    }
    q.setTransform(d, 0, 0, d, 0, 0);
    q.fillStyle = '#070c10';
    q.fillRect(0, 0, w, h);
    const f = h * 0.75,
      cx = w / 2 + (still ? 0 : Math.sin(now / 30) * shake * 10),
      cy = h / 2,
      pr = (a, b, z) => [cx + ((a - x) * f) / z, cy + ((b - y) * f) / z];
    for (const s of st) {
      s.z -= dt * 1.6;
      if (s.z < 0.15) {
        s.z = 6;
        s.x = x + (Math.random() - 0.5) * 8;
        s.y = y + (Math.random() - 0.5) * 5;
      }
      const [a, b] = pr(s.x, s.y, s.z),
        [a2, b2] = pr(s.x, s.y, s.z + 0.12);
      q.beginPath();
      q.moveTo(a, b);
      q.lineTo(a2, b2);
      q.lineWidth = Math.min(3, 1.6 / s.z);
      q.strokeStyle = '#cfe3e6';
      q.stroke();
    }
    for (const o of ob) o.z -= dt * 1.9;
    ob.sort((a, b) => b.z - a.z);
    for (const o of ob) {
      if (o.z < 0.35) {
        o.gone = 1;
        const l = Math.hypot(o.x - x, o.y - y);
        if (o.ring && l < 0.42) {
          n++;
          say.textContent = 'Rings ' + n;
          tone(500 + Math.min(n, 12) * 50, 0.12, 0, 'square', 0.05);
        } else if (!o.ring && l < 0.34) {
          sh = Math.max(5, sh - 15);
          hit.textContent = `Shields ${sh}%`;
          shake = 1;
          sfx.no();
        }
        continue;
      }
      const [a, b] = pr(o.x, o.y, o.z),
        z = f / o.z;
      q.globalAlpha = Math.min(1, (6 - o.z) * 1.2);
      if (o.ring) {
        C(q, a, b, 0.34 * z, null, 0.09 * z, '#f5a92f');
        C(q, a, b, 0.34 * z, null, 0.025 * z, '#ffe3ae');
      } else {
        q.save();
        q.translate(a, b);
        q.rotate(o.r + now / 1500);
        q.scale((0.28 * z) / 40, (0.28 * z) / 40);
        P(q, 'M-38 -10L-18 -36L14 -32L38 -12L34 20L8 38L-24 30Z', '#6e5a4a', 4);
        C(q, -8, -6, 9, '#54443a', 0);
        C(q, 14, 12, 6, '#54443a', 0);
        q.restore();
      }
      q.globalAlpha = 1;
    }
    for (let i = ob.length; i--; ) if (ob[i].gone) ob.splice(i, 1);
    P(q, `M0 ${h}V${h * 0.86}L${w * 0.24} ${h * 0.93}H${w * 0.76}L${w} ${h * 0.86}V${h}Z`, '#2b3531', 3);
    const rx = w / 2 + x * w * 0.12,
      ry = h / 2 + y * h * 0.12;
    C(q, rx, ry, 20, null, 2, '#6fe3ff');
    P(q, `M${rx - 30} ${ry}h14M${rx + 16} ${ry}h14M${rx} ${ry - 30}v14M${rx} ${ry + 16}v14`, null, 2, '#6fe3ff');
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
