/* ---------- mission: Stowaway. There is one radio too many on the Wi-Fi. An old machine on the outside of the hull guessed the easy
   password, with Null's virus inside it. Find its name, how it got in and where it is, then choose a better password and give visitors a Wi-Fi
   of their own ---------- */
{
  /* S.c.more: the devices with an address that are not the ship's own: the inspector's tablet, the player's, and the stranger (stray).
     S.c.old: which old machine it is. S.c.weak: the password since film night, and S.pass: the one in use now. S.tries: how many wrong
     ones the stranger tried before the right one. S.sorted: who has joined again with the new password, and which Wi-Fi they are on */
  const OLD = {
      camera: ['old docking camera', 'It used to watch shuttles come in. Nobody has used it for years.'],
      lamp: ['old signal lamp', 'It used to flash at passing ships. Nobody has used it for years.'],
      sensor: ['old dust sensor', 'It used to count space dust. Nobody has used it for years.'],
    },
    old = () => OLD[S.c.old][0],
    ALIAS = ['definitely-a-toaster', 'totally-a-kettle', 'just-a-normal-lamp', 'not-a-stowaway'],
    /* the weak password, and the same one with clever letters in it */
    WEAK = {
      popcorn1: 'P0pc0rn!',
      filmnight: 'F1lmN!ght',
      starship1: 'St@rsh1p!',
      password1: 'P@ssw0rd!',
    },
    WORDS_3 = [
      ['turnip', 'walrus', 'saddle', 'pickle'],
      ['ladder', 'trumpet', 'mitten', 'bucket'],
      ['moonbeam', 'gravity', 'pancake', 'volcano'],
    ],
    /* what each device calls itself in the lease log */
    LOGGED = {
      tv: 'wall-screen',
      console: 'games-console',
      laptop: 'field-laptop',
      fridge: 'smart-fridge',
      itab: 'inspector-tablet',
      mine: 'your-tablet',
    },
    stray = () => S.c.more.stray,
    out_ = () => S.pass !== S.c.weak, // the password has been changed, so the stranger is off
    HULL = [116, 1392], // where it sits: on the hull, just outside the back airlock
    /* how many walls each room is from there */
    WALLS_OUT = {
      Airlock: 1,
      'Cargo bay': 2,
      'Shuttle dock': 3,
      'Passage down': 3,
      'Bunk room': 3,
      Mess: 4,
      'Main deck': 4,
      Engineering: 4,
      'Passage up': 5,
      'Rec deck': 5,
      'Operations bay': 5,
      Bridge: 5,
      'Server bay': 6,
    },
    /* every radio that is meant to be on the Wi-Fi, and which of the two it belongs on */
    JOINS = [
      ['bots', 'The killbots', 'ship', 'They need to hear from Vega and Juno. Guest Wi-Fi only reaches Earth.'],
      [
        'itab',
        'The inspector’s tablet',
        'guest',
        'A visitor only needs Earth. Visitors should not be in with the killbots.',
      ],
      ['pip', 'Pip', 'ship', 'Pip talks to everything on board. Guest Wi-Fi only reaches Earth.'],
      [
        'phones',
        'Film night visitors’ phones',
        'guest',
        'You do not know what is on a visitor’s phone. Keep them off the ship’s own Wi-Fi.',
      ],
      ['mine', 'Your own tablet', 'ship', 'You need it to check on the ship. Guest Wi-Fi only reaches Earth.'],
    ],
    waiting = () => JOINS.find(([k]) => !S.sorted[k]);

  /* ---- drawings ---- */
  /* the stranger: one of three old machines, standing on 0, 0. Each has an aerial, and one little light that is on */
  function relic(g, t, kind) {
    R(g, -26, -14, 52, 14, 3, '#4a534e');
    P(g, 'M0 -14V-34', null, 12);
    P(g, 'M0 -14V-34', null, 6, '#8b9a92');
    if (kind === 'camera') {
      R(g, -36, -72, 62, 38, 6, '#8b8f76');
      C(g, 30, -53, 14, '#37433e');
      C(g, 30, -53, 7, '#6fa9b8', 2);
      P(g, 'M-30 -62l12 5m-12 6l8 3', null, 2, '#5f634e');
    } else if (kind === 'lamp') {
      P(g, 'M-22 -36H22L32 -74H-32Z', '#8b8f76');
      R(g, -32, -84, 64, 12, 4, '#c9c39a');
      P(g, 'M-12 -46l6 -18M6 -44l4 -12', null, 2, '#5f634e');
    } else {
      C(g, 0, -56, 24, '#8b8f76');
      for (const x of [-12, 0, 12]) R(g, x - 3, -68, 6, 24, 2, '#37433e', 2);
      P(g, 'M-34 -56H-24M24 -56H34', null, 4);
    }
    P(g, 'M-20 -74V-104', null, 4);
    C(g, -20, -106, 3.5, '#6fe3ff', 2);
    C(g, -18, -44, 4, still || t % 1.4 < 0.9 ? '#ff5a3c' : '#5a2a22', 2);
  }
  /* as a suspect. Nobody can be accused before it has been seen, so there is nothing to hide */
  GEAR.stray = (g, t, o) => {
    relic(g, t, S?.c?.old || 'camera');
    if (o.face) face(g, 0, -54, t, o.face);
  };
  GEAR.stray.fit = [130, 40];
  /* the password, as a suspect: a padlock with the letters showing */
  GEAR.pass = (g, t, o) => {
    P(g, 'M-24 -66V-88a24 24 0 0 1 48 0V-66', null, 16);
    P(g, 'M-24 -66V-88a24 24 0 0 1 48 0V-66', null, 8, '#b9c6b6');
    R(g, -44, -70, 88, 66, 8, '#f5a92f');
    R(g, -36, -24, 72, 14, 3, '#1a1405', 0);
    for (let i = 0; i < 6; i++) C(g, -25 + i * 10, -17, 3, '#ffe3ae', 0);
    if (o.face) face(g, 0, -46, t, o.face);
  };
  GEAR.pass.fit = [140, 52];
  /* killbot 3, with headphones on */
  GEAR.kb3 = (g, t, o) => {
    killbot(g, t, { n: 3, face: o.face ? 1 : 0 });
    P(g, 'M-29 -104Q-28 -136 0 -136Q28 -136 29 -104', null, 5, '#ff6fa0');
    for (const x of [-29, 29]) R(g, x - 6, -112, 12, 20, 5, '#ff6fa0', 3);
  };
  GEAR.kb3.fit = [160, 60];

  /* ---- the access point: how many radios, its own log, and the password ---- */
  function accessPoint() {
    if (!S.tasks.log) taskDone('log');
    found();
    const n = out_() ? 10 : 11;
    show(
      `${head('Wi-Fi access point')}<dl class="facts"><dt>Radios allowed</dt><dd>10</dd><dt>Radios joined</dt><dd${n > 10 ? ' class="bad"' : ''}>${n}</dd><dt>Password</dt><dd>${S.pass}${out_() ? '' : ', since film night'}</dd></dl><p class="tip"><b>Last night’s log</b><br>02:14 Wrong password, ${S.c.tries} times<br>02:15 Right password. One radio joined</p><p>${
        S.tasks.list
          ? `That was ${esc(stray().name)}.`
          : 'Who was that? The log does not say. Everybody who joins gets a number, though.'
      }</p>${SAVED('log')}${more('The access point sees radios and their MAC addresses. The names are in the lease log, because a device gives its name when it asks for a number.', `The one that joined at 02:15 has the MAC address <span class="num">${stray().mac}</span>.`)}${OK()}`,
    );
    gearPic('ap', 0.95, 44);
    $('#ok').onclick = shut;
  }

  /* ---- the lease log beside the crew list: one name is not on it ---- */
  function log(note, bad, on) {
    const rows = Object.entries({
        ...S.c.addr,
        ...Object.fromEntries(Object.entries(S.c.more).map(([k, m]) => [k, m.n])),
      })
        .filter(([k]) => !(k === 'stray' && out_()))
        .sort((a, b) => a[1] - b[1]),
      called = (k) => (k === 'stray' ? stray().name : LOGGED[k]);
    show(
      `<h2 style="padding-right:54px">Lease log</h2><p class="tip${bad ? ' bad' : ''}" id="log" aria-live="polite">${
        note ||
        (S.tasks.list
          ? `${esc(stray().name)} is not on the crew list. It took .${stray().n} at 02:15 last night.`
          : 'These are the names the devices gave. Press the one that is not on the crew list.')
      }</p><p><b>Latch’s crew list:</b> wall screen, games console, field laptop, smart fridge, inspector’s tablet, your tablet.</p><div class="tix${S.arp ? ' three' : ''}">${rows
        .map(
          ([k, n]) =>
            `<button data-who="${k}"${S.tasks.list && k === 'stray' ? ' class="odd"' : ''}><span class="num">.${n}</span><span>${called(k)}</span>${S.arp ? `<span class="yes">✓ answered</span>` : ''}</button>`,
        )
        .join(
          '',
        )}</div>${SAVED('list')}${more('The killbots, Pip, Vega and the ship’s own machines have numbers kept aside, so they are not in here.', S.tasks.list && 'A device can give any name it likes. So a name is never proof of what something is.')}${OK()}`,
      { wide: 1 },
    );
    $('#ok').onclick = shut;
    choices('[data-who], #ok');
    keysFor(on ? `[data-who="${on}"]` : S.tasks.list ? '#ok' : undefined);
    if (note) $('#log').scrollIntoView({ block: 'nearest' });
    panel.querySelectorAll('[data-who]').forEach(
      (b) =>
        (b.onclick = () => {
          const k = b.dataset.who;
          if (S.tasks.list && k !== 'stray') return;
          if (k !== 'stray') {
            sfx.no();
            return log(
              k === 'itab'
                ? 'It is new, but it is allowed. Commander Juno put it on the list.'
                : 'That one is on the crew list. Look for a name that is not.',
              true,
              k,
            );
          }
          if (!S.tasks.list) {
            taskDone('list');
            sfx.alarm();
            found();
          }
          sprung();
          log('', false, k);
        }),
    );
  }

  /* a stranger, and how it got in: Null has something to say */
  function found() {
    if (S.told || !S.tasks.list || !S.tasks.log) return;
    S.told = 1;
    after = () => taunt(`${S.c.tries} tries. i had all night.`);
  }

  /* ---- the tablet: how loud the stranger is here ---- */
  const radio_ = () => ({ x: HULL[0], y: HULL[1], power: 100, map: WALLS_OUT }),
    loud = () => signal(S.x, S.y, radio_());
  function tab() {
    const mine = signal(S.x, S.y),
      s = loud(),
      row = (v) => `${barsPic(bars(v))} ${strong(v)}`;
    show(
      `${head('Tablet')}<dl class="facts"><dt>Our Wi-Fi here</dt><dd>${row(mine)}</dd>${S.tasks.list && !out_() ? `<dt>The stranger here</dt><dd>${row(s)}</dd>` : ''}</dl><p class="tip">${
        out_()
          ? 'The stranger is off the Wi-Fi.'
          : !S.tasks.list
            ? 'It can listen for one device at a time. Which one? Find its name first.'
            : S.tasks.where
              ? `That is the ${old()}, outside the back airlock.`
              : s >= 75
                ? 'Very loud! It must be close. But there is nothing in here. What is outside the window?'
                : 'Listening for the stranger. More bars means closer. Walk about, and watch the meter. Where is it loudest?'
      }</p>${more(S.tasks.list && 'Every radio gets weaker with distance and with walls. So if you walk towards the loud side, you get there in the end.')}${OK()}`,
    );
    icon($('#pic'), (g, w, h) => {
      g.translate(w / 2, h / 2);
      g.scale(w / 80, w / 80);
      tablet(g, { bars: bars(S.tasks.list && !out_() ? s : mine) });
    });
    $('#ok').onclick = shut;
  }

  /* ---- the window in the back airlock ---- */
  function porthole() {
    if (!S.tasks.where) taskDone('where');
    show(
      `${head('Look outside')}<canvas class="scene" style="height:min(230px,34vh)" role="img" aria-label="Through the round window: a small machine on the outside of the hull, with one red light on"></canvas><p class="tip">${cap(
        `an ${old()}`,
      )}, on the outside of the ship. ${OLD[S.c.old][1]} So why is its light on?</p>${SAVED('where')}${more(
        'It has a small computer and a radio inside, like a lot of things do. That is all Null’s virus needs.',
        'It is nobody’s fault. Everybody forgot it was there, so it was on nobody’s list.',
      )}<div class="row">${btn('ok', 'Close<kbd>E</kbd>', 1)}${btn('red', 'The red button')}${READ()}</div>`,
    );
    gearPic('airlock', 1.1, 48);
    icon(panel.querySelector('.scene'), (g, w, h) => {
      const s = h / 200;
      R(g, 0, 0, w, h, 0, '#4d3824', 0);
      g.translate(w / 2, h / 2);
      g.scale(s, s);
      C(g, 0, 0, 94, '#8b9a92', 5);
      g.save();
      g.beginPath();
      g.arc(0, 0, 78, 0, 7);
      g.clip();
      R(g, -90, -90, 180, 180, 0, '#070c10', 0);
      for (let i = 0; i < 26; i++) C(g, ((i * 67) % 160) - 80, ((i * 41) % 130) - 80, i % 5 ? 1.2 : 2.2, '#cfe3e6', 0);
      P(g, 'M-90 44Q0 26 90 44V90H-90Z', '#59625d', 4);
      P(g, 'M-40 37V90M36 36V90', null, 2.5);
      g.translate(0, 42);
      g.scale(1.02, 1.02);
      relic(g, 0.3, S.c.old);
      g.restore();
      C(g, 0, 0, 78, null, 5);
      for (let i = 0; i < 8; i++) C(g, 86 * Math.cos(i * 0.785), 86 * Math.sin(i * 0.785), 3, '#37433e', 1.5);
    });
    $('#ok').onclick = shut;
    $('#red').onclick = () => {
      sprung();
      extra('airlock');
    };
    keysFor('#ok');
  }

  /* ---- once it is proved: a better password, and then everybody joins again ---- */
  function fix() {
    sprung();
    out_() ? sort() : choose();
  }
  function choose() {
    const strong_ = S.c.words.join('-'),
      opts = {
        [S.c.weak]: 'That is the one it guessed!',
        [WEAK[S.c.weak]]: 'Still short, and the guessing lists know that trick. 0 for o is an old one.',
        commanderjuno: 'Long, but it is the name of somebody on board. That is the first thing a stranger tries.',
        [strong_]: '',
      };
    show(
      `${head('Choose a new password')}<p class="tip" id="log" aria-live="polite">Which would be hardest for a stranger to guess?</p><div class="picks spots">${S.c.order.map((i) => `<button class="num" data-pass="${i}">${esc(Object.keys(opts)[i])}</button>`).join('')}</div>${READ() ? `<div class="row">${READ()}</div>` : ''}`,
      { close: false },
    );
    gearPic('pass', 0.85, 50);
    choices('[data-pass]');
    keysFor();
    panel.querySelectorAll('[data-pass]').forEach(
      (b) =>
        (b.onclick = () => {
          const p = Object.keys(opts)[b.dataset.pass],
            l = $('#log');
          if (p !== strong_) {
            sfx.no();
            l.className = 'tip bad';
            l.textContent = opts[p];
            return;
          }
          S.pass = p;
          sfx.down(); // and everybody falls off the Wi-Fi
          sprung();
          sort('Long, and nobody would guess it. Now everybody is off the Wi-Fi, so let them join again.');
        }),
    );
  }
  function sort(news, bad, on) {
    const [id, who, right, why] = waiting(),
      n = JOINS.filter(([k]) => S.sorted[k]).length;
    show(
      `<h2>Two Wi-Fis</h2><p class="tip${bad ? ' bad' : ''}" id="log" aria-live="polite">${news || 'Everybody has to join again. Which Wi-Fi is for whom?'}</p><div class="twonets"><p><b>Ship Wi-Fi</b>Reaches everything on board, and Earth.</p><p><b>Guest Wi-Fi</b>Reaches Earth, and nothing on board.</p></div><p class="joiner"><span>${n + 1} of ${JOINS.length}</span> <b>${who}</b></p><div class="picks spots"><button data-net="ship">Ship Wi-Fi</button><button data-net="guest">Guest Wi-Fi</button></div>${more('This is what a guest Wi-Fi is for. Visitors can have an easy way in, and the ship stays locked.')}${READ() ? `<div class="row">${READ()}</div>` : ''}`,
      { close: false },
    );
    choices('[data-net]');
    keysFor(on ? `[data-net="${on}"]` : undefined);
    if (news) $('#log').scrollIntoView({ block: 'nearest' });
    panel.querySelectorAll('[data-net]').forEach(
      (b) =>
        (b.onclick = () => {
          const net = b.dataset.net;
          if (net !== right) {
            sfx.no();
            return sort(why, true, net);
          }
          S.sorted[id] = net;
          sfx.up();
          if (waiting()) {
            sprung(); // the same two buttons are about somebody else now
            return sort(`${who}: joined. Next!`, false, net);
          }
          cured();
          bank(); // nothing is left to do, only to watch
          canClose = true;
          shut();
          knock();
        }),
    );
  }
  /* the stranger tries its old password once more, and does not get in */
  function knock() {
    follow(
      [
        [HULL[0] - 20, HULL[1] - 90],
        [aerial()[0], aerial()[1]],
      ],
      () => {
        settle();
        msg('core', `${stray().name} tried the old password. It did not work.`);
        finish('ap');
      },
      { radio: 1, stuck: true, speed: 420, hue: '#b9b3c9', mark: '?' },
    );
  }

  const ASKS = [
    [
      'Why did the firewall not stop it?',
      () =>
        'The firewall guards the line to the outside. Wi-Fi is another way in, with a lock of its own. The lock is the password.',
    ],
    [
      'Is Null’s virus not on board already?',
      () => 'It is. This is a second way in, for when somebody throws it out. Null likes to have a spare.',
      '',
      () => 'It came from the shuttle, by radio. The machine outside never had a password of its own.',
    ],
  ];

  MISSIONS.stowaway = {
    name: 'Stowaway',
    line: 'One radio too many.',
    words: ['strong password', 'guest Wi-Fi'],
    remind: ['ap', 'signal', 'lease', 'mac', 'firewall'],
    get hacked() {
      return !!S?.told; // nobody knows it was Null until the stranger and the log are side by side
    },
    state() {
      const first = !record(me(), 'stowaway').plays, // everybody starts with the same one
        n = first ? [12, 20, 17, 23, 14, 26, 29] : mix(Array.from({ length: 20 }, (_, i) => i + 10)).slice(0, 7),
        weak = first ? 'popcorn1' : pick(Object.keys(WEAK));
      return {
        x: 900,
        y: 1440, // in the cargo bay, by the access point
        dir: 1,
        carry: 'tablet',
        joined: true,
        c: {
          addr: Object.fromEntries(IDS.map((d, i) => [d, n[i]])),
          street: n.slice().sort((a, b) => a - b),
          more: {
            itab: { name: 'inspector’s tablet', n: n[4], mac: '02:49:54:00:00:97' },
            mine: { name: 'your tablet', n: n[5], mac: '02:59:54:00:00:26' },
            stray: { name: first ? ALIAS[0] : pick(ALIAS), n: n[6], mac: '02:3f:3f:00:00:99' },
          },
          old: first ? 'camera' : pick(Object.keys(OLD)),
          weak,
          tries: first ? 40 : 20 + rnd(60),
          words: WORDS_3.map((w) => (first ? w[0] : pick(w))),
          order: first ? [0, 3, 1, 2] : mix([0, 1, 2, 3]),
          culprit: 'pass',
        },
        pass: weak,
        sorted: {},
        tasks: { list: false, log: false, where: false },
      };
    },
    things: () => ({
      itab: { name: 'inspector’s tablet', x: 700, y: 1345, hw: 30, kind: 'spot' },
    }),
    places: { latch: [395, 1385], beacon: [1140, 1440] },
    tracks: () => (S.tasks.list && !out_() ? radio_() : null), // what the meter listens for, once there is a name
    calls: () => S.tasks.list && !S.tasks.where && loud() >= 75,
    tablet: tab,
    grounded: () => out_() && !S.sorted.pip,
    step() {
      if (out_() && !S.sorted.bots) down.bots = t + 0.3; // off the Wi-Fi until they have the new password
      if (S.won && !S.fixed) knock(); // the page was loaded again while the last message was on its way
    },
    among(L) {
      L.push({
        y: HULL[1],
        f() {
          g.save();
          g.translate(...HULL);
          g.rotate(-0.16);
          g.scale(0.62, 0.62);
          relic(g, t, S.c.old);
          g.restore();
        },
      });
    },
    open() {
      show(
        `${head('One too many')}<p class="tip">“The Wi-Fi is slow tonight. And the access point says there are 11 radios on it. I count 10! Somebody is on my ship. Find them!”</p><ul class="clues">${CONTROLS}<li><b>The tablet:</b> press T or tap the meter.</li><li><b>Solve it:</b> bring Juno two pieces of proof.</li></ul>${START('Let’s go')}`,
        { play: 1 },
      );
      botIcon($('#pic'), 'latch');
      $('#ok').onclick = shut;
    },
    todo: () => [
      [S.tasks.list, 'Find out who is on the Wi-Fi, and should not be'],
      [S.tasks.log, 'Find out how they got in'],
      [S.tasks.where, S.tasks.list ? 'Find out where they are, with the tablet' : 'Find out where they are'],
      [S.fixed, 'Prove it to Juno'],
    ],
    mark: (id) => (id === 'ap' ? !S.seen.ap : false),
    label: (id) => ({ itab: 'Inspector’s tablet' })[id],
    action: (id) => ({ itab: 'Look at the tablet', airlock: S.tasks.list ? 'Look out of the window' : undefined })[id],
    use(id) {
      if (id === 'ap') accessPoint();
      else if (id === 'book') log();
      else if (id === 'airlock' && S.tasks.list) porthole();
      else if (id === 'itab') {
        learn('itab');
        show(
          `${head('Inspector’s tablet')}<dl class="facts"><dt>Joined by</dt><dd>Wi-Fi</dd><dt>IP address</dt><dd class="num">${ipH(S.c.more.itab.n)}</dd><dt>On the crew list</dt><dd>Yes, since this week</dd></dl><p class="tip">It is new, but it is allowed. It is sending the inspector’s report to Earth. The report is mostly about popcorn.</p>${SAVED('itab')}${OK()}`,
        );
        gearPic('itab', 1.05, 46);
        $('#ok').onclick = shut;
      } else if (id === 'bots') {
        learn('kb3');
        show(
          `${head('Killbots')}<dl class="facts"><dt>Joined by</dt><dd>Wi-Fi</dd><dt>IP addresses</dt><dd>192.168.1.101 to .105</dd><dt>On the crew list</dt><dd>Yes, all five</dd></dl><p class="tip">Killbot 3 is streaming karaoke. All of it. That does make the Wi-Fi slower, but there is no rule against it.</p>${SAVED('kb3')}${OK()}`,
        );
        icon($('#pic'), (g, w, h) => {
          g.translate(w / 2, h * 0.94);
          g.scale(w / 160, w / 160);
          GEAR.kb3(g, 1, {});
        });
        $('#ok').onclick = shut;
      } else {
        if (id === 'fridge') learn('fridge');
        if (id === 'spool' && S.again) learn('spool');
        return false;
      }
      return true;
    },
    pinged: (n) => (n === stray().n && !out_() ? ['', 'Something is there. A ping cannot tell you what.'] : undefined),
    scanned() {
      if (out_()) return;
      if (S.tasks.log) learn('scan');
      return S.tasks.log
        ? ['g', `.${stray().n} has the MAC address from the access point’s log. Who has that number?`]
        : ['', 'Who is on this list, and should not be? The lease log has their names.'];
    },
    crew: () => ({
      juno: 'Find our stowaway. Who it is, how it got in, and where it is. Then bring me two pieces of proof.',
      latch: S.told
        ? 'I have been guarding the front door. There was a window!'
        : 'Nobody gets past me. I have checked every door. Twice! My crew list is beside the lease log.',
      ledger: 'Everybody who joins has to give me a name. I write down what they say. I do not check if it is true.',
      beacon: 'I made the Wi-Fi password easy for film night, so that visitors could join.',
      spool: S.again
        ? 'I fitted a new aerial to the access point yesterday. It is louder now. Did I let somebody in?'
        : 'Nobody plugged anything in. I would have seen a new cable.',
      crumb: 'It is not me. I am not on the Wi-Fi. I am not allowed on the Wi-Fi.',
      core: out_()
        ? 'It is quieter already. Thank you.'
        : 'The Wi-Fi is busy tonight. Somebody keeps knocking on everything on board, one number after another.',
    }),
    get asks() {
      return S.told ? ASKS : []; // nobody has said it is Null before that
    },
    about(id) {
      if (id === 'core') return { status: 'The Wi-Fi is slow, and one radio is not on any list.' };
      if (id === 'fridge')
        return {
          status: 'Downloading pictures of cheese',
          tip: 'So far it has 412. It is joined by cable, and it is on the crew list.',
        };
      if (id === 'scanner')
        return {
          tip: S.tasks.list
            ? 'You know who it is. A scan cannot tell you where it is.'
            : 'arp-scan lists everybody who is awake. Is there one too many?',
        };
      return {};
    },
    clue: (id) =>
      ({
        list: `Lease log: a ticket for ${stray().name}, which is not on the crew list.`,
        log: `Access point log: ${S.c.tries} wrong passwords, then the right one.`,
        where: `Loudest by the back airlock. Outside the window: an ${old()}, with its light on.`,
        scan: `arp-scan: .${stray().n} has the MAC address from the access point’s log.`,
        itab: 'Inspector’s tablet: new this week, and on the crew list.',
        kb3: 'Killbot 3: streaming karaoke, and on the crew list.',
        fridge: 'Smart fridge: downloading cheese, and on the crew list.',
        spool: 'Spool: fitted a louder aerial to the access point yesterday.',
      })[id],
    hints: () =>
      S.told && S.tasks.where
        ? ['Show Juno who should not be here, and how they got in. What let them in?']
        : !S.tasks.list
          ? ['Everybody who joins is in the lease log. One of those names is not on the crew list.']
          : !S.tasks.log
            ? ['The access point writes down who tried to join.']
            : ['Watch the meter as you walk. Try the far left end of the cargo bay.'],
    debrief: {
      ask: 'How did a stranger get on our Wi-Fi?',
      get names() {
        return { stray: old(), pass: 'Wi-Fi password', kb3: 'karaoke killbot', ap: 'access point' };
      },
      suspects: ['stray', 'itab', 'pass', 'kb3', 'fridge', 'ap'],
      need: () =>
        [
          !S.tasks.list && 'find out who should not be here',
          !S.tasks.log && 'find out how they got in',
          !S.tasks.where && 'find out where they are',
        ].filter(Boolean),
      problem: () => `The stranger is an ${old()}, outside. Somebody or something let it in.`,
      alibi: (d) =>
        ({
          stray: 'I was asleep for years. Then Null’s virus got into me. But a good lock would have kept us both out.',
          itab: 'Commander Juno put me on the list. I joined once, with the password I was given.',
          kb3: 'I was singing all night. Five killbots heard me. Do you have any requests?',
          fridge: 'I am on a cable. I have never used a password. Would you like to see some cheese?',
          ap: 'I let in anybody who knows the password. That is my job. I did not choose it.',
        })[d],
      weak(p) {
        const who = p.some((x) => x === 'list' || x === 'scan' || x === 'where');
        if (who && p.includes('log')) return '';
        if (p.includes('log')) return 'So somebody guessed it. Who? Show me somebody who should not be here.';
        if (who) return 'So there is a stranger. How did it get in?';
        return 'That does not tell me how a stranger got in. Try another pair.';
      },
      solved: () =>
        `The password was “${S.c.weak}”, and that is easy to guess. Null’s virus was inside the ${old()}, and it got in after ${S.c.tries} wrong tries. We made it easy because visitors needed it. Next time, we make the right thing easy.`,
      more: () =>
        'Nobody is to blame. A guesser starts with a list of easy passwords, so one short common word does not last long.',
      fix,
    },
    card: () => ({
      badge: 'Door keeper',
      learned:
        'A <b>strong password</b> is long and hard to guess. Three random words work well. <b>Guest Wi-Fi</b> lets visitors reach the internet, and nothing on the ship.',
      own: 'Some real viruses do guess Wi-Fi passwords, from a list of easy ones. But an ordinary tablet cannot listen for one device like ours did.',
      more: [
        'There is a quicker way to guess. Record one device joining, then try millions of passwords on another computer. The access point never knows. That is why long beats clever.',
        'Names and MAC addresses can be made up. So a list of who is allowed helps, but the password does the real work.',
        `Spool will bring the ${old()} in and clean it.`,
      ],
      home: 'With a parent, check your home Wi-Fi password. Is it long? Could it be three random words? Does your box have a guest Wi-Fi?',
      last: `fine. ${S.c.weak} was a terrible password anyway.`,
    }),
  };
}
