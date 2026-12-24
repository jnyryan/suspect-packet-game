/* ---------- mission: The Sorting Room. Patch's first time on the Star Cruiser. It is games night, and the wall screen on the rec deck has gone
   blank. One idea: a switch sends each message down the one cable meant for it, so one loose cable silences one device ---------- */
{
  /* S.c.loud: what Latch blames, the games console (or, when it is played again, the smart fridge). The culprit is always the wall
     screen, whose cable has come out of the main switch. The console is on the Wi-Fi, as it is everywhere else on the ship */
  const NAMES = { plates: 'main switch' },
    broken = () => !S.fixed && !S.cured?.length,
    name = (d) => DEV[d]?.name || NAMES[d];

  /* ---- Why a switch? Spool has the cargo ship's router on the bench, with three sockets for the ship's own devices ---- */
  const ARMFUL = ['tv', 'console', 'laptop', 'fridge', 'helm', 'scanner'],
    CALLED = {
      tv: 'Wall screen',
      console: 'Games console',
      laptop: 'Field laptop',
      fridge: 'Smart fridge',
      helm: 'Helm',
      scanner: 'Operations desk',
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
            ? 'This is a <b>switch</b>. It has a socket for everybody, and one cable from it goes to the router.'
            : stage === 1
              ? 'No socket left! A router only has a few. So we use one of these.'
              : n
                ? `${n} in. Keep going.`
                : 'This router came from the cargo ship. Plug these cables in for me.'
        }”</p><canvas id="why" class="scene" style="height:min(230px,30vh)" role="img" aria-label="${stage === 2 ? 'A switch with a socket for every cable, and one cable to the router' : `A router with three sockets. ${n} cables in`}"></canvas><div class="row">${
          stage === 2
            ? btn('ok', 'Got it<kbd>E</kbd>', 1)
            : stage === 1
              ? btn('sw', 'Show me', 1)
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
          $('#plug, #sw').focus({ preventScroll: true });
        };
      if ($('#sw'))
        $('#sw').onclick = () => {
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
      ['tv', 'Wall screen, rec deck', 'tv'],
      ['ap', 'Cargo bay', 'ap'],
    ],
    FOR = { tv: 'tv', console: 'ap', fridge: 'fridge', helm: 'helm', bot: 'ap', pip: 'ap' }, // the console and Pip are on the Wi-Fi
    WHO = { bot: 'a killbot', pip: 'Pip', helm: 'the helm' };
  function sorter() {
    const q = mix(['tv', 'fridge', 'bot', 'console', 'helm', 'tv', 'pip', 'fridge']);
    let i = 0,
      run = 0,
      say_ = 'You are the main switch. Send each message down the cable that leads to whoever it is for.',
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
            if (p === 'tv' && broken()) {
              cls = 'clash';
              tone(160, 0.25, 0, 'sine', 0.12);
              say_ = 'Sent down the wall screen’s cable. Nothing came back.';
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

  /* ---- the wall screen: its cable has come out, so its link light is off ---- */
  const proof = () => {
    if (S.tasks.plates && S.seen.tv) learn('proof'); // the switch test, and the light on the screen's own cable
  };
  function screen() {
    const dead = !linked('tv');
    learn('d:tv');
    proof();
    show(
      `${head('Wall screen')}<dl class="facts">${fact('Status', dead ? 'On, but nothing gets through' : 'Working')}${fact('Joined by', 'Cable, to the main switch')}${fact('Link light', dead ? 'Off' : 'On')}${fact('Room', 'Rec deck')}</dl><p class="tip">${
        dead
          ? 'The big screen for games night. Stand close, and its cable lights up. Follow it.'
          : 'The big screen for games night. It is back.'
      }</p>${SAVED('d:tv')}${OK()}`,
    );
    devIcon($('#pic'), 'tv', undefined, dead);
    $('#ok').onclick = shut;
  }

  /* ---- after the fix: Spool opens up a box just like the shuttle's, which stays where it is ---- */
  function reveal() {
    sprung();
    show(
      `${head('You had one all along')}<p class="tip">“This is a gateway, just like the shuttle’s. It has a modem, a router and the Wi-Fi inside. See the four sockets for your own things? Behind them is a little <b>switch</b>.”</p><canvas id="open" class="scene" style="height:min(220px,28vh)" role="img" aria-label="Inside a gateway like the shuttle’s: a modem, a router, the Wi-Fi radio, and a switch behind the LAN sockets"></canvas>${more('That is how two computers on the shuttle could swap messages. The Star Cruiser needs a bigger switch, so it has a box of its own.')}<div class="row">${btn('ok', 'Got it<kbd>E</kbd>', 1)}${READ()}</div>`,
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
      finish('tv');
    };
    keysFor('#ok');
  }

  MISSIONS.sorting = {
    name: 'The Sorting Room',
    line: 'So many cables, so few sockets.',
    words: ['switch'],
    remind: ['network', 'cable', 'light', 'router', 'wifi'],
    state() {
      const first = !record(me(), 'sorting').plays; // everybody starts with the same one
      return {
        x: 1165,
        y: 1455, // just through the door from the shuttle
        dir: -1,
        c: { ...healthy(), loud: first ? 'console' : pick(['console', 'fridge']), culprit: 'tv' },
        off: { tv: 1 },
        tasks: { why: false, plates: false },
      };
    },
    places: { latch: [690, 345], spool: [800, -40] },
    open() {
      opening({
        speaker: 'juno',
        say: `Welcome to the Star Cruiser, ${esc(me().name)}. It is games night.`,
        name: 'Welcome aboard',
        problem: 'The wall screen on the rec deck just went blank. Everything else is fine.',
        mission: 'Help Spool first, then be the main switch. Bring me one piece of proof.',
        ok: 'Let’s go',
      });
    },
    todo: () => [
      [S.tasks.why, 'Help Spool in the server bay'],
      [S.tasks.plates, 'Be the main switch in the server bay'],
      [!!S.seen.tv, 'Look at the wall screen on the rec deck'],
      [S.fixed, 'Prove it to Juno at the ops table'],
    ],
    mark: (id) =>
      id === 'spool' ? !S.tasks.why : id === 'plates' ? !S.tasks.plates : id === 'tv' ? !S.seen.tv : false,
    label: (id) => ({ plates: 'Main switch' })[id],
    action: (id) =>
      ({
        plates: S.tasks.plates ? 'Use the main switch' : 'Be the main switch',
        spool: !S.tasks.why ? 'Help Spool' : undefined,
        tv: 'Look at it',
      })[id],
    use(id) {
      if (id === 'spool' && !S.tasks.why) why();
      else if (id === 'plates') {
        if (S.tasks.plates) swInfo(`<p>${clueText('plates')}</p>`);
        else sorter();
      } else if (id === 'tv') screen();
      else {
        if (id === 'latch') learn('loud');
        if (id === 'console') learn('d:console'); // and its usual panel opens
        if (id === 'ledger' && S.again) learn('router');
        return false;
      }
      return true;
    },
    taskDone: (k) => k === 'plates' && proof(),
    crew: () => {
      const n = me().name;
      return {
        juno: `Welcome aboard, ${n}. The wall screen on the rec deck went blank. Find out why, then bring me one piece of proof.`,
        ledger: S.again
          ? `${n}, back on my list. One blank screen. And for the record: the router is fine. Everything gets out through it.`
          : `${n}. One new crew member. You are now officially on my list.`,
        latch: `New face. I have my eye on you. And on the ${name(S.c.loud)}. It was the loudest thing tonight.`,
        beacon: 'You made it! Everything on the bridge still works.',
        crumb: 'I did not touch the wall screen. I was nowhere near it.',
        spool: 'Every cable on this ship has its own socket on the main switch. Well, nearly every one.',
        core: `Welcome aboard, ${n}. I am Vega, the ship’s AI. Ask me anything. Except about the airlock.`,
      };
    },
    about: (id) =>
      id === 'core'
        ? {
            status: broken()
              ? 'The wall screen on the rec deck has gone blank. Every other device is healthy.'
              : 'All systems healthy. The wall screen is back.',
          }
        : {},
    clue(id) {
      return {
        plates:
          'Main switch: every message got through except the one for the wall screen. Nothing came back down its cable.',
        proof:
          'Main switch: only the message for the wall screen got nothing back. And the link light on the wall screen’s cable is off.',
        'd:tv': 'Wall screen: on, but the link light on its cable is off.',
        'd:console': 'Games console: working. It is on the Wi-Fi, so it has no cable to lose.',
        loud: `Latch: the ${name(S.c.loud)} was the loudest thing tonight.`,
        router: 'Ledger: the router is fine. Everything else gets out through it.',
      }[id];
    },
    hints: () =>
      S.tasks.plates && !S.seen.tv
        ? ['Go and look at the wall screen on the rec deck.', 'Look at its link light. Is it on?']
        : [
            'Be the main switch. Which message gets no answer?',
            'Stand close to the wall screen. Its cable lights up. Where does it go?',
          ],
    debrief: {
      clues: 1,
      more: () =>
        'That is why every device gets its own cable. When one cable comes out, only the device on it goes quiet, and the others are not touched.',
      ask: 'What blanked the wall screen?',
      names: NAMES,
      suspects: () => [S.c.loud, 'plates', 'tv'],
      need: () =>
        [
          !S.tasks.why && 'help Spool in the server bay',
          !S.tasks.plates && 'be the main switch in the server bay',
          !S.clues.includes('proof') && 'look at the wall screen on the rec deck',
        ].filter(Boolean),
      problem: () => 'The wall screen on the rec deck went blank. Everything else still works.',
      alibi: (d) =>
        d === 'plates'
          ? 'Look at my lights. The fridge, the helm and the cargo bay all get their messages through me.'
          : d === 'console'
            ? 'I am loud, I admit it. But I am on the Wi-Fi and I am working. The game is on.'
            : 'I hum, I admit it. But my cable has its light on, and my messages get through.',
      weak([id]) {
        if (id === 'proof') return '';
        if (id === 'plates') return 'The screen got nothing back. But why? Go and look at the wall screen.';
        if (id === 'd:tv')
          return 'Its light is off. But is the switch to blame? Be the main switch and see who gets through.';
        if (id === 'd:console') return 'The console works. That does not say what is wrong with the wall screen.';
        if (id === 'router') return 'Everything that still works uses it. That rules the router out, not in.';
        if (id === 'loud') return 'Loud is not the same as broken. Show me what is wrong with the wall screen.';
        return 'That says it is quiet. It does not say why. Show me what the main switch and the wall screen say.';
      },
      solved: () =>
        'The wall screen’s cable had come out. A switch sends each message down the one cable meant for it, so only the wall screen went quiet.',
      fix() {
        sprung();
        show(
          `${head('Fix it')}<p class="tip">The wall screen’s cable has come out of the main switch.</p><div class="row">${btn('plug', 'Plug the cable back in', 1)}${READ()}</div>`,
          { close: false },
        );
        devIcon($('#pic'), 'tv', undefined, true);
        keysFor('#plug');
        $('#plug').onclick = () => {
          cured();
          bank();
          S.off = {};
          sfx.up();
          setTimeout(reveal, 600); // the lights come on first
          $('#plug').disabled = true;
          devIcon($('#pic'), 'tv', undefined, false);
          panel.querySelector('.tip').textContent = 'The link light is on. The wall screen is back.';
        };
      },
    },
    card: () => ({
      badge: 'Rec deck sorted',
      learned:
        'A <b>switch</b> sends each message down the one cable that leads to whoever it is for. So when one cable comes out, only the device on it goes quiet.',
      own: 'A real switch goes by a name each device is given in the factory, not the name we call it.',
      more: [
        'Every device has its own cable and its own socket on the switch. That is why you can follow one cable by eye and find what is wrong.',
        'That name from the factory comes in a later mission. And you can add a switch at home too, when the box runs out of sockets.',
      ],
      home: 'With a parent, look at the sockets on the back of your internet box. How many are there for your own devices? How many are in use? Look, but do not unplug.',
      last: 'so that is what a switch does. good to know.',
      by: 'null',
    }),
  };
}
