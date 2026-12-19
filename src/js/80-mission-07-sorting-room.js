/* ---------- mission: The Sorting Room. Patch's first time on the Star Cruiser. Spool has put a small second switch on the rec deck
   for games night, and the three devices plugged into it go quiet together ---------- */
{
  /* S.c.fault: 'power' (its power lead is out) or 'link' (the cable between the two switches is out). S.c.loud: what Latch blames */
  const QUIET = ['tv', 'console', 'laptop'], // left to right on the small switch: laptop, wall screen, the cable from the main switch, console
    SOCK = { laptop: -30, tv: -15, trunk: 0, console: 15 },
    MINI = [500, 200],
    NAMES = { plates: 'main switch', mini: 'small switch' },
    broken = () => !S.fixed && !S.cured?.length,
    power = () => S.c.fault === 'power',
    name = (d) => DEV[d]?.name || NAMES[d],
    seen = () => QUIET.filter((d) => S.seen[d]).length;

  /* ---- the small switch: four sockets with a link light over each, and a power light. Its cables are in cables() ---- */
  GEAR.mini = (g, t, o) => {
    const on = !o.down && !(S?.mission === 'sorting' && S.off.mini),
      out = S?.mission === 'sorting' && S.off.trunk; // the cable from the main switch has come out
    P(g, 'M-38 -40V0M38 -40V0', null, 7); // a little stand
    R(g, -48, -46, 96, 10, 3, '#6a756c');
    R(g, -46, -84, 92, 40, 6, '#e8a33a');
    R(g, -46, -84, 92, 8, 4, '#ffc766', 0);
    R(g, -46, -84, 92, 40, 6, null);
    for (const [k, x] of Object.entries(SOCK)) {
      const lit = on && (k !== 'trunk' || !out); // a device that is plugged in and awake lights its socket, even if nothing gets past
      R(g, x - 5, -60, 10, 11, 1.5, '#1a1f1d', 1.5);
      C(g, x, -68, 2.8, lit ? '#8dffab' : '#26443a', 1.2);
    }
    C(g, 36, -66, 4, on ? '#8dffab' : '#3a2a22', 2); // power
    if (on || o.face)
      P(g, 'M46 -64C62 -64 60 -10 70 -2', null, 4, '#2b3531'); // the power lead, plugged in
    else {
      P(g, 'M46 -64C58 -64 56 -30 54 -16', null, 4, '#2b3531'); // hanging loose, and its plug on the floor
      R(g, 50, -18, 14, 12, 2, '#2b3531', 2.5);
      P(g, 'M53 -6v5M61 -6v5', null, 2.5, STEEL);
    }
    if (out && !o.face) {
      P(g, 'M0 -92C2 -100 -18 -104 -22 -94', null, 5, HUE.trunk); // its plug, pulled out and resting on top
      R(g, -30, -98, 12, 10, 2, '#dfe9dd', 2.5);
    }
    if (o.face) face(g, 0, -70, t, o.face);
  };
  GEAR.mini.fit = [120, 40];
  GEAR.helm.fit ??= [236, 40];

  /* ---- the cables for games night: each quiet device has its own cable into the small switch, and one cable joins the two
     switches. None of them cross ---- */
  const CABLES = {
    trunk: [
      [871, 205],
      [871, 72],
      [500, 72],
      [500, 176],
    ],
    laptop: [
      [470, 205],
      [470, 250],
      [380, 250],
      [380, 200],
    ],
    tv: [
      [485, 205],
      [485, 290],
      [230, 290],
      [230, 200],
    ],
    console: [
      [515, 205],
      [515, 250],
      [610, 250],
      [610, 200],
    ],
  };

  /* ---- Why a switch? Spool has the cargo ship's router on the bench, with three sockets for the ship's own devices ---- */
  const ARMFUL = ['tv', 'console', 'laptop', 'fridge', 'helm', 'scanner'],
    CALLED = {
      tv: 'Wall screen',
      console: 'Games console',
      laptop: 'Field laptop',
      fridge: 'Smart fridge',
      helm: 'Helm',
      scanner: 'Barracks desk',
    },
    TINT = { ...HUE, console: '#e8c547', scanner: '#6fc39a' };
  function why() {
    let n = 0, // cables in
      stage = 0; // 0: plugging in. 1: the router is full. 2: the switch
    const draw = () =>
      icon($('#why'), (g, w, h) => {
        const s = Math.min(w / 460, h / 230);
        g.translate(w / 2, h / 2 + (stage === 2 ? 26 : 20) * s);
        g.scale(s, s);
        const box = (x, y, bw, label, socks, hue = '#37433e') => {
          R(g, x - bw / 2, y - 64, bw, 84, 8, hue);
          T(g, label, x, y - 47, 17, hue === '#37433e' ? '#eef2e6' : '#1a1405');
          socks.forEach(([sx, tag, c]) => {
            R(g, x + sx - 11, y - 12, 22, 20, 2, '#1a1f1d', 2.5);
            if (tag) T(g, tag, x + sx, y - 23, 12, c); // over the socket, where no cable goes
          });
        };
        if (stage < 2) {
          const xs = [-60, -20, 20];
          box(
            0,
            0,
            200,
            'ROUTER',
            [
              [-60, 'LAN'],
              [-20, 'LAN'],
              [20, 'LAN'],
              [70, 'WAN', '#5cc8f2'],
            ].map(([x, l, c]) => [x, l, c || '#f5a92f']),
          );
          R(g, 59, -12, 22, 20, 2, '#1a1f1d', 2.5);
          P(g, 'M70 8V70', null, 6, '#5cc8f2'); // to the modem
          for (let i = 0; i < 3; i++) {
            const hue = TINT[ARMFUL[i]];
            if (i < n) {
              P(g, `M${xs[i]} 0V${50 + i * 8}`, null, 9);
              P(g, `M${xs[i]} 0V${50 + i * 8}`, null, 5, hue);
              C(g, xs[i] + 15, -2, 3, '#8dffab', 1.5);
            }
          }
          for (let i = n; i < ARMFUL.length; i++) {
            const x = -170 + (i - n) * 22;
            P(g, `M${x} 110Q${x + 10} 70 ${x - 4} 60`, null, 7);
            P(g, `M${x} 110Q${x + 10} 70 ${x - 4} 60`, null, 3.5, TINT[ARMFUL[i]]);
            R(g, x - 10, 50, 12, 12, 2, '#dfe9dd', 2);
          }
          if (stage === 1) {
            C(g, 150, 40, 26, '#e5482f', 3);
            T(g, '!', 150, 41, 30, '#fff');
          }
        } else {
          box(
            -40,
            -58,
            140,
            'ROUTER',
            [
              [-40, 'LAN'],
              [40, 'WAN', '#5cc8f2'],
            ].map(([x, l, c]) => [x, l, c || '#f5a92f']),
          );
          P(g, 'M-80 -50V48', null, 9);
          P(g, 'M-80 -50V48', null, 5, '#f5a92f');
          const socks = [-150, -110, -70, -30, 10, 50, 90, 130];
          box(
            -10,
            60,
            340,
            'SWITCH',
            socks.map((x) => [x, '', '']),
            '#f5a92f',
          );
          socks.forEach((x, i) => {
            if (i === 2) return; // the one from the router comes in here
            if (i < ARMFUL.length + 1) {
              const k = ARMFUL[i > 2 ? i - 1 : i];
              P(g, `M${x - 10} 60V112`, null, 9);
              P(g, `M${x - 10} 60V112`, null, 5, TINT[k]);
            }
            C(g, x + 5, 58, 3, '#8dffab', 1.5);
          });
          C(g, -65, 58, 3, '#8dffab', 1.5);
        }
      });
    const paint = () => {
      const left = ARMFUL.slice(n);
      show(
        `${head('Why a switch?')}<p class="tip" id="log" aria-live="polite">“${
          stage === 2
            ? both(
                'This is a <b>switch</b>. It has a socket for everybody, and one cable from it goes to the router.',
                'A <b>switch</b> has a socket for everybody. One cable from it goes to the router, so everything still gets in and out of the ship.',
              )
            : stage === 1
              ? both(
                  'No socket left! A router only has a few. So we use one of these.',
                  'Full. A router only has a few sockets for your own devices. So we use one of these.',
                )
              : n
                ? `${n} in. Keep going.`
                : both(
                    'This router came from the cargo ship. Plug these cables in for me.',
                    'This is the cargo ship’s router. It ran that whole ship. Plug in our cables, one each.',
                  )
        }”</p><canvas id="why" class="scene" style="height:min(230px,30vh)" role="img" aria-label="${stage === 2 ? 'A switch with a socket for every cable, and one cable to the router' : `A router with three sockets. ${n} cables in`}"></canvas><div class="row">${
          stage === 2
            ? btn('ok', 'Got it<kbd>E</kbd>', 1)
            : stage === 1
              ? btn('more', 'Show me', 1)
              : btn('plug', `Plug in the ${CALLED[left[0]].toLowerCase()}`, 1)
        }${READ()}</div>`,
        { wide: 1 },
      );
      botIcon($('#pic'), 'spool');
      draw();
      if ($('#plug'))
        $('#plug').onclick = () => {
          if (n < 3) {
            n++;
            sfx.key();
          } else {
            stage = 1;
            sfx.no();
          }
          paint();
          $('#plug, #more').focus({ preventScroll: true });
        };
      if ($('#more'))
        $('#more').onclick = () => {
          stage = 2;
          sfx.up();
          paint();
          $('#ok').focus({ preventScroll: true });
        };
      if ($('#ok'))
        $('#ok').onclick = () => {
          taskDone('why');
          shut();
        };
      keysFor();
    };
    paint();
  }

  /* ---- be the main switch: send each message down the one cable that leads to whoever it is for ---- */
  const PORTS = [
      ['fridge', 'Smart fridge', 'fridge'],
      ['helm', 'Helm', 'helm'],
      ['trunk', 'Small switch, rec deck', 'mini'],
      ['ap', 'Cargo bay', 'ap'],
    ],
    FOR = { tv: 'trunk', console: 'trunk', laptop: 'trunk', fridge: 'fridge', helm: 'helm', bot: 'ap', pip: 'ap' },
    WHO = { bot: 'a killbot', pip: 'Pip', helm: 'the helm' };
  function sorter() {
    const q = mix(['tv', 'fridge', 'bot', 'console', 'helm', 'laptop', 'pip', 'fridge']);
    let i = 0,
      run = 0,
      say_ = both(
        'You are the main switch. Send each message down the cable that leads to whoever it is for.',
        'You are the main switch. Read who each message is for, and send it down one cable only.',
      ),
      cls = '',
      hit = '';
    const paint = () => {
      const done = i >= q.length,
        k = q[i];
      show(
        `<h2 style="padding-right:54px">Main switch</h2><div class="pkt"><span>${done ? 'All sorted' : `Message ${i + 1} of ${q.length}, for`}</span><span class="num">${done ? `${q.length} of ${q.length}` : cap(WHO[k] || The(k))}</span></div><div class="cards four">${PORTS.map(([p, s]) => `<button data-port="${p}" class="${hit === p ? cls : ''}"><canvas></canvas>${s}</button>`).join('')}</div><p class="tip ${cls === 'hit' ? 'ok' : cls ? 'bad' : ''}" id="log" aria-live="polite">${say_}${run > 1 && !done ? ` Streak ${run}.` : ''}</p><div class="row">${done ? btn('ok', 'Done<kbd>E</kbd>', 1) : ''}${READ()}</div>`,
        { wide: 1 },
      );
      panel.querySelectorAll('[data-port]').forEach((b) => {
        devIcon(b.querySelector('canvas'), PORTS.find(([p]) => p === b.dataset.port)[2]);
        b.onclick = () => {
          if (i >= q.length) return;
          const p = b.dataset.port,
            want = FOR[q[i]];
          if (p === want) {
            run++;
            hit = p;
            if (p === 'trunk' && broken()) {
              cls = 'clash';
              tone(160, 0.25, 0, 'sine', 0.12);
              say_ = both(
                'Sent to the small switch. Nothing came back.',
                'Sent down the cable to the small switch. No answer came back.',
              );
            } else {
              cls = 'hit';
              tone(420 + run * 60, 0.09, 0, 'square', 0.05);
              say_ = p === 'ap' ? 'Delivered. The last bit goes by radio.' : 'Delivered.';
            }
            i++;
            if (i >= q.length) {
              taskDone('plates');
              say_ = `All sorted. ${clueText('plates')}`;
            }
          } else {
            run = 0;
            hit = '';
            cls = 'wrong';
            sfx.no();
            say_ = `That cable goes to the ${PORTS.find(([x]) => x === p)[1].toLowerCase()}. Not to ${WHO[q[i]] || The(q[i])}.`;
          }
          paint();
          const f = $('#ok') || panel.querySelector(`[data-port="${p}"]`);
          f.focus({ preventScroll: true });
        };
      });
      if ($('#ok')) $('#ok').onclick = shut;
      choices('[data-port], #ok');
    };
    paint();
  }

  /* ---- a quiet device, and what the three share ---- */
  function quiet(d) {
    const dead = !linked(d);
    learn('d:' + d);
    show(
      `${head(cap(name(d)))}<dl class="facts">${fact('Status', dead ? 'On, but nothing gets through' : 'Working')}${fact('Joined by', 'Cable, to the small switch')}${fact('Room', 'Rec deck')}</dl><p class="tip">${
        d === 'console'
          ? both(
              'It used the Wi-Fi until today. Spool gave it a cable for games night.',
              'It used the Wi-Fi until today. Spool gave it a cable for games night, because a cable is steadier for games.',
            )
          : d === 'laptop'
            ? 'Somebody borrowed it from the barracks for games night, with its cable.'
            : both('The big screen for games night.', 'The big screen for games night. It was showing the scores.')
      } ${dead ? both('Stand close, and its cable lights up. Where does it go?', 'Stand close, and its cable lights up. Follow it.') : ''}</p>${SAVED('d:' + d)}<div class="row">${seen() === 3 && !S.tasks.share ? btn('share', 'What do the three share?', 1) : ''}${btn('ok', 'Close<kbd>E</kbd>', !(seen() === 3 && !S.tasks.share))}${READ()}</div>`,
    );
    devIcon($('#pic'), d, undefined, dead);
    $('#ok').onclick = shut;
    if ($('#share')) $('#share').onclick = share;
  }
  const ANSWERS = [
    ['room', 'The same room'],
    ['switch', 'The same switch'],
    ['router', 'The same router'],
    ['cable', 'The same kind of cable'],
  ];
  function share() {
    sprung();
    show(
      `<h2 style="padding-right:54px">What do they share?</h2><p class="big">${both(
        'The wall screen, the games console and the field laptop went quiet together. What do all three have?',
        'The wall screen, the games console and the field laptop all went quiet at once. What do all three share, that nothing still working shares?',
      )}</p><div class="picks">${ANSWERS.map(([k, s]) => `<button data-a="${k}">${s}</button>`).join('')}</div><p class="tip" id="log" aria-live="polite">${both(
        'It has to be true of all three, and of nothing that still works.',
        'True of all three, and of nothing that still works.',
      )}</p><div class="row">${btn('ok', 'Close')}${READ()}</div>`,
    );
    $('#ok').onclick = shut;
    panel.querySelectorAll('[data-a]').forEach(
      (b) =>
        (b.onclick = () => {
          const a = b.dataset.a,
            log = $('#log');
          log.classList.toggle('bad', a !== 'switch');
          log.classList.toggle('ok', a === 'switch');
          if (a !== 'switch') sfx.no();
          log.textContent = {
            room: both(
              'Pip is in the rec deck too, on the Wi-Fi, and Pip is fine. So it is not the room.',
              'Pip is in the same room, on the Wi-Fi, and works perfectly. So does Latch. It is not the room.',
            ),
            router: both(
              'Everything uses the router. The smart fridge and the helm do too, and they work.',
              'Every device on the ship uses the router, and most of them still work. That rules the router out.',
            ),
            cable: both(
              'The smart fridge has the same kind of cable, and it works.',
              'Nearly every device here has the same kind of cable, and the rest still work.',
            ),
            switch: both(
              'Yes! All three plug into the small switch, and nothing else does.',
              'Yes. All three plug into the small switch, and nothing that works does.',
            ),
          }[a];
          if (a === 'switch') {
            taskDone('share');
            $('#ok').classList.add('go');
            $('#ok').focus({ preventScroll: true });
          }
        }),
    );
    keysFor();
    choices('[data-a], #ok');
  }
  /* the proof: what they share, and what the small switch looks like. Once both are known, Pip saves it as one */
  const proof = () => {
    if (S.tasks.share && S.seen.mini) learn('proof');
  };
  function mini() {
    learn('mini');
    proof();
    show(
      `${head('Small switch')}<dl class="facts">${fact('Power', power() && broken() ? 'Off' : 'On')}${fact('Cables in', 'Four: three devices, and one from the main switch')}${fact(
        'Link lights',
        !broken() ? 'All on' : power() ? 'None' : 'Off on the cable from the main switch',
      )}</dl><p class="tip">${
        broken()
          ? both(
              'Spool put this here for games night, so the rec deck would have more sockets.',
              'Spool put it here for games night, so the rec deck has more sockets. One cable joins it to the main switch.',
            ) + (S.tasks.share ? '' : ' What do the quiet devices have to do with it?')
          : 'All lights on. The rec deck is back.'
      }</p>${SAVED('mini')}${OK()}`,
    );
    gearPic('mini', 0.95, 30);
    $('#ok').onclick = shut;
  }

  /* ---- after the fix: Spool opens up the box from the shuttle ---- */
  function reveal() {
    sprung();
    show(
      `${head('You had one all along')}<p class="tip">“${both(
        'This is the shuttle’s gateway. It has a modem, a router and the Wi-Fi inside. See the sockets marked LAN? Behind them is a little <b>switch</b>.',
        'Inside the shuttle’s gateway: a modem, a router and the radio for the Wi-Fi, in one case. The row of LAN sockets is a small <b>switch</b>, built in. That is how two computers on the shuttle could swap messages. The Star Cruiser needs a bigger one, so it has a box of its own.',
      )}”</p><canvas id="open" class="scene" style="height:min(220px,28vh)" role="img" aria-label="The gateway from the shuttle, open at the back: a modem, a router, the Wi-Fi radio, and a switch behind the LAN sockets"></canvas><div class="row">${btn('ok', 'Got it<kbd>E</kbd>', 1)}${READ()}</div>`,
      { wide: 1, close: false },
    );
    botIcon($('#pic'), 'spool');
    icon($('#open'), (g, w, h) => {
      const s = Math.min(w / 480, h / 220);
      g.translate(w / 2, h / 2);
      g.scale(s, s);
      R(g, -220, -96, 440, 192, 14, '#2b3531'); // the case, with its back off
      R(g, -206, -84, 412, 112, 8, '#16211d', 3);
      const chip = (x, y, cw, label, hue, text = '#eef2e6') => {
        R(g, x - cw / 2, y - 22, cw, 44, 6, hue, 3);
        T(g, label, x, y + 1, 16, text);
      };
      chip(-140, -50, 100, 'Modem', '#2b3f4a');
      chip(-20, -50, 100, 'Router', '#37433e');
      chip(110, -50, 120, 'Wi-Fi radio', '#123a44');
      P(g, 'M110 -72V-110M96 -72L86 -104M124 -72L134 -104', null, 5);
      chip(60, 4, 180, 'Switch', '#f5a92f', '#1a1405');
      P(g, 'M-90 -50H-70M30 -50H50M-20 -28V4H-30', null, 4, '#8b9a92');
      // the sockets along the bottom: WAN, then four marked LAN, each joined to the switch
      R(g, -186, 50, 40, 32, 4, '#5cc8f2', 3);
      T(g, 'WAN', -166, 106, 15, '#5cc8f2');
      P(g, 'M-166 50V28L-140 -28', null, 4, '#5cc8f2');
      for (let i = 0; i < 4; i++) {
        const x = -20 + i * 54;
        R(g, x, 50, 40, 32, 4, '#f5a92f', 3);
        R(g, x + 10, 58, 20, 16, 2, '#1a1f1d', 2);
        P(g, `M${x + 20} 50V26`, null, 4, '#f5a92f');
      }
      T(g, 'LAN', 79, 106, 15, '#f5a92f');
      P(g, 'M-20 102H178', null, 3, '#f5a92f88');
    });
    $('#ok').onclick = () => {
      canClose = true;
      finish('mini');
    };
    keysFor('#ok');
  }

  MISSIONS.sorting = {
    name: 'The Sorting Room',
    level: 7,
    line: 'So many cables, so few sockets.',
    words: ['switch', 'hub'],
    remind: ['network', 'cable', 'light', 'router', 'wifi'],
    state() {
      const first = !record(me(), 'sorting').plays, // everybody starts with the same one
        fault = first ? 'power' : pick(['power', 'link']);
      return {
        x: 1150,
        y: 1400, // just through the door from the shuttle
        dir: -1,
        c: { ...healthy(), fault, loud: first ? 'console' : pick(['console', 'tv']), culprit: 'mini' },
        off: { ...Object.fromEntries(QUIET.map((d) => [d, 1])), [fault === 'power' ? 'mini' : 'trunk']: 1 },
        tasks: { why: false, plates: false, share: false },
      };
    },
    cables: () => CABLES,
    via: () => ({ tv: 'trunk', console: 'trunk', laptop: 'trunk' }),
    things: () => ({
      mini: { name: 'small switch', x: MINI[0], y: MINI[1], hw: 42, kind: 'spot', solid: true },
      laptop: { ...ORIGIN.laptop, x: 380, y: 200, room: 'rec deck', solid: true }, // borrowed for games night
    }),
    places: { latch: [660, 340], spool: [1100, 330] },
    open() {
      show(
        `${head(both('Welcome aboard', 'Welcome to the Star Cruiser'))}<p class="tip">“${both(
          `Welcome to the Star Cruiser, ${esc(me().name)}. It is games night, and the whole rec deck just went quiet. Every other room is fine.`,
          `Welcome aboard, ${esc(me().name)}. Games night, and the rec deck went quiet all at once: the wall screen, the games console, the laptop. Every other room is fine. Find out why.`,
        )}”</p><ul class="clues">${CONTROLS}<li><b>Solve it:</b> ${both(
          'help Spool first, then find out what the quiet things share. Bring me one piece of proof.',
          'start with Spool in the server bay. Then work out what the quiet things share, and bring me one piece of proof.',
        )}</li></ul>${START('Let’s go')}`,
        { play: 1 },
      );
      botIcon($('#pic'), 'juno');
      $('#ok').onclick = shut;
    },
    todo: () => [
      [S.tasks.why, 'Help Spool in the server bay'],
      [S.tasks.plates, 'Be the main switch in the server bay'],
      [seen() === 3, `Look at the quiet devices on the rec deck (${seen()} of 3)`],
      [S.tasks.share, 'Find out what the quiet devices share'],
      [!!S.seen.mini, 'Look at the small switch on the rec deck'],
      [S.fixed, 'Prove it to Juno at the ops table'],
    ],
    mark: (id) =>
      id === 'spool'
        ? !S.tasks.why
        : id === 'plates'
          ? !S.tasks.plates
          : QUIET.includes(id) || id === 'mini'
            ? !S.seen[id]
            : false,
    label: (id) => ({ plates: 'Main switch', mini: 'Small switch' })[id],
    action: (id) =>
      ({
        mini: 'Look at the small switch',
        plates: S.tasks.plates ? 'Use the main switch' : 'Be the main switch',
        spool: !S.tasks.why ? 'Help Spool' : undefined,
      })[id] || (QUIET.includes(id) ? 'Look at it' : undefined),
    use(id) {
      if (id === 'spool' && !S.tasks.why) why();
      else if (id === 'plates') {
        if (S.tasks.plates) swInfo(`<p>${clueText('plates')}</p>`);
        else sorter();
      } else if (QUIET.includes(id)) quiet(id);
      else if (id === 'mini') mini();
      else {
        if (id === 'latch') learn('loud');
        if (id === 'ledger' && pro()) learn('router');
        return false;
      }
      return true;
    },
    taskDone: (k) => k === 'share' && proof(),
    crew: () => {
      const n = me().name;
      return {
        juno: both(
          `Welcome aboard, ${n}. The rec deck went quiet. Find out why, then bring me one piece of proof.`,
          'You walked all the way here to say hello? Good. Now find out why the rec deck went quiet, and prove it.',
        ),
        ledger: both(
          `${n}. One new crew member. You are now officially on my list.`,
          'One new crew member, three quiet devices. And for the record: all three use the router.',
        ),
        latch: both(
          `New face. I have my eye on you. And on the ${name(S.c.loud)}. It was the loudest thing in here.`,
          `Four minutes aboard and already on my deck. Noted. The ${name(S.c.loud)} was the loudest thing in here, right up until it all went quiet.`,
        ),
        beacon: both(
          'You made it! Everything in the barracks still works.',
          'Nearly everything works. It is only the rec deck. My radio is fine, before you ask.',
        ),
        crumb: both(
          'I did not touch the rec deck. I was nowhere near it.',
          'If anything on the rec deck is broken, it was like that when I got here.',
        ),
        spool: both(
          'Every cable on this ship goes to the main switch. Well, nearly every one.',
          'I put a small switch on the rec deck for games night. More sockets. What could go wrong?',
        ),
        core: `Welcome aboard, ${n}. I am Vega, the ship’s AI. Ask me anything. Except about the airlock.`,
      };
    },
    about: (id) =>
      id === 'core'
        ? {
            status: broken()
              ? 'The rec deck has gone quiet: the wall screen, the games console and the field laptop. Every other room is healthy.'
              : 'All systems healthy. The rec deck is back.',
          }
        : {},
    clue(id) {
      const lights = power() ? 'and it has no lights' : 'and the cable from it to the main switch has no link light';
      return {
        plates:
          'Main switch: every message for the rec deck goes down one cable, to the small switch. Everything else gets through.',
        share: 'The three quiet devices all plug into the small switch, and nothing that works does.',
        mini: power()
          ? 'Small switch: no lights at all.'
          : 'Small switch: no link light on the cable from the main switch.',
        proof: `All three quiet devices plug into the small switch, ${lights}.`,
        loud: `Latch: the ${name(S.c.loud)} was the loudest thing on the rec deck.`,
        router: 'Ledger: all three quiet devices use the router.',
        'd:tv': 'Wall screen: on, but nothing gets through.',
        'd:console': 'Games console: on, but nothing gets through.',
        'd:laptop': 'Field laptop: on, but nothing gets through.',
      }[id];
    },
    hints: () =>
      S.tasks.share && !S.seen.mini
        ? ['Go and look at the small switch on the rec deck.', 'Look at its lights. Are any on?']
        : [
            'Three things went quiet at once. What do all three share?',
            'Stand close to each quiet device. Its cable lights up. Where does it go?',
          ],
    debrief: {
      clues: 1,
      ask: 'What silenced the rec deck?',
      names: NAMES,
      suspects: () => [S.c.loud, 'plates', 'mini'],
      need: () =>
        [
          !S.tasks.why && 'help Spool in the server bay',
          !S.tasks.plates && 'be the main switch in the server bay',
          !S.clues.includes('proof') && 'find out what the quiet devices share, and look at the small switch',
        ].filter(Boolean),
      problem: () => 'The wall screen, the games console and the field laptop all went quiet at once.',
      alibi: (d) =>
        d === 'plates'
          ? 'Look at my lights. The fridge, the helm and the cargo bay all get their messages through me.'
          : `I was loud, I admit it. But the ${d === 'tv' ? 'games console' : 'wall screen'} and the laptop went quiet too, and I never touched them.`,
      weak([id]) {
        if (id === 'proof') return '';
        if (id === 'share' || id === 'plates')
          return 'That is where their messages go. Is the small switch working? Go and look at it.';
        if (id === 'mini')
          return 'No lights. But is that why the rec deck went quiet? Find what the quiet devices share.';
        if (id === 'router') return 'So does everything that still works. That rules the router out, not in.';
        if (id === 'loud') return 'Loud is not the same as broken. Show me what the quiet devices share.';
        return 'That says it is quiet. It does not say why. Show me what the quiet devices share.';
      },
      solved: () =>
        power()
          ? both(
              'The small switch’s power lead came out. With no power it cannot pass anything on, so everything plugged into it went quiet.',
              'The small switch’s power lead came out. No power, no sorting: all three devices behind it were cut off together, and nothing else was.',
            )
          : both(
              'The cable between the two switches came out. The small switch was on, but nothing could get to it.',
              'The cable joining the small switch to the main switch came out. The small switch kept its three devices, but they could not reach the rest of the ship.',
            ),
      fix() {
        sprung();
        show(
          `${head('Fix it')}<p class="tip">${power() ? 'The power lead is lying on the floor.' : 'The cable from the main switch is lying on top of the small switch.'}</p><div class="row">${btn('plug', power() ? 'Plug the power lead back in' : 'Plug the cable back in', 1)}${READ()}</div>`,
          { close: false },
        );
        gearPic('mini', 0.95, 30);
        keysFor('#plug');
        $('#plug').onclick = () => {
          cured();
          bank();
          S.off = {};
          sfx.up();
          setTimeout(reveal, 600); // the lights come on first
          $('#plug').disabled = true;
          gearPic('mini', 0.95, 30);
          panel.querySelector('.tip').textContent = 'All four link lights are on.';
        };
      },
    },
    card: () => ({
      badge: 'Rec deck sorted',
      learned: both(
        'A <b>switch</b> sends each message down the one cable that leads to whoever it is for. An old <b>hub</b> copied every message to every cable. And when three things break at once, ask what they share.',
        'A <b>switch</b> reads who each message is for and sends it down one cable only. An old <b>hub</b> copied every message to every cable. When several things fail together, find what they share that nothing working does.',
      ),
      ownEasy: 'A real switch goes by a name each device is given in the factory, not the name we call it.',
      own: 'Our switch sorts by name. A real one uses a name each device is given in the factory, which comes in a later mission. You can also add a switch at home, when the box runs out of sockets.',
      home: 'With a parent, look at the sockets on the back of your internet box. How many are there for your own devices? How many are in use? Look, but do not unplug.',
      last: 'so that is what a switch does. good to know.',
      by: 'null',
    }),
  };
}
