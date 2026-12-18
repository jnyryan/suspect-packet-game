/* ---------- mission: Two Boxes. Turn the cargo ship's modem off, then its router, and see what each one was doing ---------- */
{
  const TESTS = { modem: 'cmodem', router: 'crouter' }, // what each test turns off
    ROUND = { all: 'Everything on', modem: 'Modem off', router: 'Router off' },
    round = () => Object.keys(TESTS).find((k) => !linked(TESTS[k])) || 'all', // what is being tested right now
    stage = () => Object.keys(S.tasks).find((k) => !S.tasks[k]),
    sent = (r) => S.rows[r] && 'cargo' in S.rows[r] && 'earth' in S.rows[r],
    behindCurtain = () => S.calls && !S.tasks.calls;

  /* ---- the chart: what arrived, written down as it happened ---- */
  const chart = () => {
    const cell = (v) =>
      v === undefined ? '<td>?</td>' : v ? '<td class="yes">✓ arrives</td>' : '<td class="not">✕ stops</td>';
    return `<table class="chart"><tr><th scope="col">Message to</th><th scope="col">Cargo computer</th><th scope="col">Earth</th></tr>${Object.entries(
      ROUND,
    )
      .map(([k, name]) => `<tr><th scope="row">${name}</th>${cell(S.rows[k]?.cargo)}${cell(S.rows[k]?.earth)}</tr>`)
      .join('')}</table>`;
  };

  /* ---- the two boxes ---- */
  const light = (on) =>
      `<i class="lamp${on ? ' on' : ''}" role="img" aria-label="Link light ${on ? 'on' : 'off'}"></i>`,
    onOff = (on) => (on ? 'on' : 'off');
  function boxPanel(k) {
    const id = TESTS[k],
      is = linked(id),
      on = cargoLinks(),
      test = stage() === k;
    show(
      `${head(cap(k))}<dl class="facts">${
        k === 'router'
          ? `<dt>LAN 1</dt><dd>${light(on.cargo)}Cargo computer</dd><dt>LAN 2</dt><dd>${light(on.helm)}Helm</dd><dt>LAN 3</dt><dd>${light(on.autopilot)}Autopilot</dd><dt>WAN</dt><dd>${light(on.wan)}Modem</dd>`
          : `<dt>Power</dt><dd>${cap(onOff(on.modem))}</dd><dt>Line to Earth</dt><dd>${cap(onOff(on.line))}</dd>`
      }</dl><p class="tip">${
        k === 'router'
          ? both(
              'This is the <b>router</b>. Everything on board plugs in here, and it passes messages between them. A message for Earth goes out of the WAN socket.',
              'This is the <b>router</b>. Your own devices plug into the LAN sockets. It works out which way each message needs to go, and sends the ones for outside through the WAN socket.',
            )
          : `${both(
              'This is the <b>modem</b>. The line to Earth comes in here. It turns what arrives into messages a cable can carry.',
              'This is the <b>modem</b>, a translator. It turns what comes down the outside line into messages a cable can carry, and back again.',
            )}<br>${both('At home the line comes in from the street.', 'At home the line is fibre, cable or phone wire from the street.')}`
      }</p>${is ? '' : `<p><b>You turned it off.</b> Now send both messages from the helm.</p>`}${test && is ? `<div class="row">${btn('off', 'Turn it off', 1)}${READ()}</div>` : OK()}`,
    );
    gearPic(id, k === 'router' ? 1.02 : 0.95, k === 'router' ? 44 : 46);
    keysFor(test && is ? '#off' : '#ok');
    if (!test || !is) return ($('#ok').onclick = shut);
    $('#off').onclick = () => {
      S.off[id] = 1;
      sfx.down();
      ask(k, () => {
        shut();
        say('spool', 'Let’s find out.');
      });
    };
  }
  function ask(k, then) {
    guess(
      'What do you think?',
      `The ${k} is off. What will still arrive?`,
      ['Both messages', 'Only the one to the cargo computer', 'Neither'],
      (i) => {
        S.guess[k] = i;
        then();
      },
    );
  }

  /* ---- the helm: two messages to send, again and again ---- */
  const RESULT = {
    cargo: {
      all: () =>
        both(
          'It arrived! Into the router, and out to the cargo computer.',
          'Delivered. In through LAN 2 and out of LAN 1. The modem was not involved.',
        ),
      modem: () =>
        both(
          'It still arrived! Messages on board do not need the modem.',
          'Delivered. That is the LAN, and nothing on it has changed.',
        ),
      router: () =>
        both(
          'Nothing. Everything plugs into the router, and the router is off.',
          'Nothing. Look at the link lights. Everything on the LAN has lost its own.',
        ),
    },
    earth: {
      all: () =>
        both('It arrived! Router, then modem, then Earth.', 'Delivered. Router, then modem, then the line to Earth.'),
      modem: () =>
        both('No answer. The way out is shut.', 'No answer. The router has your message and nowhere to send it.'),
      router: () =>
        both(
          'Nothing. The modem is fine, but nothing can reach it.',
          'Nothing. The modem still has its line to Earth, and nobody to talk to.',
        ),
    },
  };
  /* did the guess match what was then seen? The answers are: both, only on board, neither */
  const called = (k) => S.guess[k] === (S.rows[k].earth ? 0 : S.rows[k].cargo ? 1 : 2);
  function helmPanel(just) {
    const r = round(),
      to = S.rows[r] || {},
      all = sent(r),
      next = stage();
    if (TESTS[r] && S.guess[r] === undefined) return ask(r, () => helmPanel()); // they closed the question
    if (next === 'look') {
      show(
        `${head('Helm')}<p class="tip">${both('Look at the two boxes first. Then come back and send a message.', 'Boxes first. You need to know what your messages will go through.')}</p>${OK()}`,
      );
      gearPic('chelm', 0.5, 60);
      keysFor('#ok');
      return ($('#ok').onclick = shut);
    }
    sprung(); // it opens by itself after each message, perhaps under a finger
    const card = (k, name) =>
      `<button data-to="${k}"><canvas></canvas>${name}<b class="${k in to ? (to[k] ? 'yes' : 'not') : ''}">${k in to ? (to[k] ? '✓ It arrived' : '✕ It stopped') : '&nbsp;'}</b></button>`;
    show(
      `<h2 style="padding-right:54px">Helm</h2><div class="status"><span class="${cargoLinks().helm ? 'yes">✓ Connected' : 'not">✕ Not connected'}</span><span>${ROUND[r]}</span></div><div class="cards two">${card('cargo', 'Message the cargo computer')}${card('earth', 'Message Earth')}</div><p class="tip" id="log">${
        just
          ? RESULT[just][r]()
          : TESTS[r]
            ? `The ${r} is off. Send both messages again.`
            : TESTS[next]
              ? `Everything is on, and both messages arrive. Turn the ${next} off, then test again.`
              : next === 'send'
                ? both(
                    'Send one to the cargo computer, and one to Earth.',
                    'Two messages to send. Watch which way each one goes.',
                  )
                : 'Everything is back on, and both messages arrive.'
      }</p>${sent('all') ? chart() : ''}${just && all && TESTS[r] ? `<p>Spool: “${called(r) ? both('You called it.', 'Called it.') : both('Surprised? Most people are.', 'Surprised? Most people are. That is why we test.')}”</p>` : ''}${all ? OK(just ? 'Next' : '') : READ() && `<div class="row">${READ()}</div>`}`,
    );
    panel.querySelectorAll('[data-to]').forEach((b) => {
      const k = b.dataset.to;
      b.onclick = () => send(k);
      icon(b.querySelector('canvas'), (g, w, h) => {
        g.translate(w / 2, h / 2);
        if (k === 'earth') return globe(g, 0, 0, h * 0.4);
        g.scale(h / 122, h / 122);
        g.translate(0, 55);
        GEAR.cargo(g, 1);
      });
    });
    choices('[data-to]');
    keysFor(all ? '#ok' : `[data-to=${'cargo' in to ? 'earth' : 'cargo'}]`);
    if (all) $('#ok').onclick = shut;
  }
  function send(to) {
    const { path, ok } = cargoTrip('helm', to),
      game = S,
      r = round();
    shut();
    if (to === 'cargo') S.inbox = 0;
    follow(
      path,
      () => {
        (S.rows[r] ??= {})[to] = ok;
        if (to === 'cargo' && ok) S.inbox = 1;
        if (sent(r)) taskDone(r === 'all' ? 'send' : r);
        setTimeout(
          () => {
            if (S !== game) return;
            settle();
            helmPanel(to);
          },
          still ? 500 : 1000,
        );
      },
      { speed: 290, size: 1.15, stuck: !ok, lift: to === 'earth' && ok ? 0 : 66 },
    );
  }

  /* ---- three calls for help. Spool breaks one thing behind a curtain, and only the calls say what ---- */
  const FAULT = { modem: 'cmodem', router: 'crouter', cable: 'cargo' }, // what is off, or for the cable, pulled out
    breakIt = (k) => {
      S.off = k === 'cable' ? {} : { [FAULT[k]]: 1 };
      S.pulled = k === 'cable' ? { cargo: 1 } : {};
    },
    CALL = {
      modem: () => ({
        call: both(
          'We can message each other. We cannot reach Earth.',
          'We can message each other, but none of us can reach Earth. One of the boxes has no lights.',
        ),
        yes: both(
          'Yes. Only the way out is broken, so look at the modem.',
          'Yes. Everything on board works, so the fault is on the way out. If the modem had its lights on, you would look further along the line.',
        ),
        no: {
          router: 'If the router were off, they could not message each other. They can.',
          cable: 'One bad cable stops one device. All of these are stuck.',
        },
      }),
      router: () => ({
        call: both(
          'Nothing works. Not Earth. Not each other.',
          'Nothing gets through, on board or out. All our link lights are off.',
        ),
        yes: both(
          'Yes. Everything on board goes through the router.',
          'Yes. One box is shared by everything that stopped.',
        ),
        no: {
          modem: 'With the modem off, they could still message each other. They cannot.',
          cable: 'One bad cable stops one device. All of these are stuck.',
        },
      }),
      cable: () => ({
        call: both(
          'I’m stuck! Everyone else is fine.',
          'The cargo computer cannot reach anything. The helm can still reach Earth.',
        ),
        yes: both(
          'Yes. One device in trouble? Start with its own cable.',
          'Yes. Both boxes are working for the helm. Start with the part only the cargo computer uses.',
        ),
        no: {
          router: 'The helm is using the router right now, and it is fine.',
          modem: 'The helm can reach Earth, so the modem is fine.',
        },
      }),
    };
  const PICKS = { router: 'Router', modem: 'Modem', cable: 'One device’s cable' },
    askWho = () =>
      both(
        'Ask who is stuck. One device, or all of them?',
        'Two questions. Who is stuck? And can they still reach each other?',
      );
  function callPanel() {
    S.calls ??= { order: record(me(), S.mission).plays ? mix(Object.keys(CALL)) : Object.keys(CALL), at: 0 };
    const { order, at } = S.calls,
      k = order[at],
      { call, yes, no } = CALL[k](),
      quote = (s, kind) => `<div ${kind}><p>“${s}”</p></div>`,
      tried = new Set();
    let solved = 0; // when
    S.off = {};
    S.pulled = {};
    sprung(); // a double tap on “Next call” must not answer this one
    show(
      `<h2 style="padding-right:54px">Call for help ${at + 1} of ${order.length}</h2><div class="case"><canvas class="scene" aria-hidden="true"></canvas><div id="chart"${pro() ? ' hidden' : ''}>${chart()}</div></div><p class="big">“${call}”</p><p>Where do you look first?</p><div class="cards three">${Object.entries(
        PICKS,
      )
        .map(([p, name]) => `<button data-pick="${p}"><canvas></canvas>${name}</button>`)
        .join(
          '',
        )}</div><div class="says"><canvas id="pic"></canvas><div class="tip words">${quote(askWho(), 'id="log" aria-live="polite"')}${[yes, ...Object.values(no)].map((s) => quote(s, 'class="most" aria-hidden="true"')).join('')}</div></div><div class="row">${btn('next', at + 1 < order.length ? 'Next call' : 'Finish', 1)}${pro() ? btn('see', 'Check the chart') : ''}${READ()}</div>`,
      { wide: 1 },
    );
    botIcon($('#pic'), 'spool');
    const log = $('#log'),
      cv2 = panel.querySelector('.scene');
    panel.querySelectorAll('[data-pick]').forEach((b) => {
      const p = b.dataset.pick;
      icon(b.querySelector('canvas'), (g, w, h) => {
        g.translate(w / 2, h / 2);
        g.scale(h / 112, h / 112);
        if (p === 'cable') return patchCable(g);
        g.translate(0, p === 'router' ? 44 : 46);
        GEAR[FAULT[p]](g, 1);
      });
      b.onclick = () => {
        if (solved || tried.has(p)) return;
        if (p === k) {
          solved = t + 0.001;
          S.calls.at++;
          b.classList.add('hit');
          log.innerHTML = `<p>“${yes}”</p>`;
          log.parentNode.classList.add('ok');
          [523, 659, 880].forEach((f, i) => tone(f, 0.3, i * 0.09, 'triangle', 0.12));
          $('#next').disabled = false;
          $('#next').focus({ preventScroll: true });
          if (S.calls.at === order.length) taskDone('calls');
        } else {
          tried.add(p);
          b.classList.add('tried');
          b.setAttribute('aria-disabled', true);
          log.innerHTML = `<p>“${no[p]}”</p>`;
          tone(95, 0.16, 0, 'sine', 0.3, 60);
        }
      };
    });
    breakIt(k); // not before the buttons have their pictures, or those would give it away
    choices('[data-pick]');
    keysFor();
    $('#next').disabled = true;
    $('#next').onclick = () => (S.tasks.calls ? shut() : callPanel());
    if (pro())
      $('#see').onclick = () => {
        $('#chart').hidden = !$('#chart').hidden;
        $('#see').textContent = $('#chart').hidden ? 'Check the chart' : 'Hide the chart';
      };
    (function animate() {
      if (!cv2.isConnected || shade.hidden) return;
      redraw(cv2, (g, w, h) => {
        const s = Math.min(w / 600, h / 200),
          open = !solved ? 0 : still ? 1 : 1 - (1 - Math.min(1, (t - solved) / 0.8)) ** 3,
          mid = CX + 1270;
        g.fillStyle = '#5f6a64';
        g.fillRect(0, 0, w, h);
        g.fillStyle = '#39443f';
        g.fillRect(0, 0, w, h * 0.42);
        g.translate(w / 2, 0);
        g.scale(s, s);
        g.translate(-mid, -326);
        if (open) wall(g, t);
        curtain(g, mid - w / 2 / s, mid + w / 2 / s, 332, 520, open);
      });
      requestAnimationFrame(animate);
    })();
  }

  /* ---- the back wall, and the curtain Spool pulls across it ---- */
  const WALL = ['cargo', 'crouter', 'cmodem', 'autopilot'];
  function wall(g, t) {
    for (const id of WALL) {
      g.save();
      g.translate(STUFF[id].x, STUFF[id].y);
      C(g, 0, 2, STUFF[id].hw + 8, '#0005', 0, INK, 10);
      GEAR[id](g, t, {});
      g.restore();
    }
    cargoWires(g);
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
  /* a cable with a plug at each end, on its own */
  const patchCable = (g) => {
    for (const [w, c] of [
      [13, INK],
      [7, RHUE.cargo],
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
  const ON_WALL = ['cargo', 'crouter', 'cmodem', 'autopilot', 'chelm'];

  MISSIONS.boxes = {
    name: 'Two Boxes',
    level: 3,
    line: 'One box is now two. What does each do?',
    words: ['modem', 'router', 'ISP router'],
    place: 'cargo',
    night: 0.1,
    places: {
      beacon: [CX + 1370, 640],
      spool: [CX + 1250, 610],
      crumb: [CX + 900, 560],
      ledger: [CX + 700, 590],
    },
    state: () => ({
      x: CX + 452,
      y: 670,
      rows: {}, // what arrived, for each row of the chart
      guess: {},
      inbox: 0,
      pulled: {},
      tasks: { look: false, send: false, modem: false, router: false, calls: false },
    }),
    open() {
      show(
        `${head(both('All aboard', 'Two days adrift'))}<p class="tip">“${both(
          'I’m Beacon. You came! We have been stuck here for two days. Can you check our network? Spool is beside the two boxes.',
          'I’m Beacon, and this is my ship. We have been drifting for two days. Before I trust it to fly, I want the network checked. Start with the two boxes in the cockpit.',
        )}”</p>${OK(both('Let’s test it', 'Start the check'))}`,
        { play: 1 },
      );
      botIcon($('#pic'), 'beacon');
      $('#ok').onclick = shut;
    },
    todo: () => [
      [S.tasks.look, both('Look at the two boxes', 'Inspect the router and the modem')],
      [S.tasks.send, both('Send two messages from the helm', 'Send a message on board, and one to Earth')],
      [S.tasks.modem, both('Turn the modem off and test', 'Test with the modem off')],
      [S.tasks.router, both('Turn the router off and test', 'Test with the router off')],
      [S.tasks.calls, 'Answer three calls for help'],
    ],
    guide() {
      const k = stage();
      if (k === 'look') return S.seen.crouter ? 'cmodem' : 'crouter';
      if (TESTS[k]) return linked(TESTS[k]) ? TESTS[k] : 'chelm';
      return k === 'send' ? 'chelm' : 'spool';
    },
    /* a Recruit meets two boxes first, and finds out what they are called by looking */
    label: (id) => !pro() && !S.seen[id] && { crouter: 'Box 1', cmodem: 'Box 2' }[id],
    action: (id) =>
      ({
        chelm: 'Use the helm',
        crouter: pro() || S.seen.crouter ? 'Check the router' : 'Look at the box',
        cmodem: pro() || S.seen.cmodem ? 'Check the modem' : 'Look at the box',
        spool: stage() === 'calls' && 'Answer the calls',
      })[id],
    use(id) {
      if (id === 'spool' && stage() === 'calls') callPanel();
      else if (!ON_WALL.includes(id)) return false;
      else if (behindCurtain()) say('spool', 'No peeking!');
      else if (id === 'chelm') helmPanel();
      else if (id === 'cargo') {
        show(
          `${head('Cargo computer')}<dl class="facts"><dt>Network</dt><dd>${cargoLinks().cargo ? 'Connected' : 'Not connected'}</dd><dt>Last message</dt><dd>${S.inbox ? 'From the helm' : 'None yet'}</dd></dl><p class="tip">${both('This is the cargo computer. Messages from the helm come out here.', 'The other end of the test. Whatever the helm sends on board comes out here.')}</p>${OK()}`,
        );
        gearPic('cargo', 0.8, 46);
        $('#ok').onclick = shut;
      } else if (id === 'autopilot')
        return false; // asleep, as the ship says
      else {
        boxPanel(id === 'crouter' ? 'router' : 'modem');
        if (S.seen.crouter && S.seen.cmodem) taskDone('look');
      }
      return true;
    },
    /* Spool speaks up at the start of each step, and puts back whatever the last test turned off */
    step(dt) {
      if (S.tasks.calls) {
        S.off = {};
        S.pulled = {};
        return finish('spool');
      }
      for (const k in TESTS)
        if (!S.calls && S.tasks[k] && !linked(TESTS[k])) {
          delete S.off[TESTS[k]];
          sfx.up();
        }
      const k = stage();
      if (S.told !== k) {
        S.told = k;
        say(
          'spool',
          ...{
            look: both(
              ['Two boxes on the wall.', 'Go and see what they do.'],
              ['Start with the boxes.', 'Everything on board plugs into one of them.'],
            ),
            send: [
              'The shuttle’s gateway is both of these in one.',
              'Some call it an ISP router, or just the router.',
              both('Now try the helm.', 'Now the helm. Two messages.'),
            ],
            modem: ['Go on, turn the modem off.', 'That is what tests are for.'],
            router: ['Modem back on.', 'Now the other one.'],
            calls: both(
              ['Router back on. Come over here.', 'Three calls for help!'],
              ['Router back on. Come over here.', 'Three calls for help have come in.'],
            ),
          }[k],
        );
      }
      S.idle = moving || S.seen.crouter || S.seen.cmodem ? 0 : (S.idle || 0) + dt;
      if (S.idle > 8 && !S.hinted) {
        S.hinted = 1;
        msg('pip', 'Tap the floor where you want to go. Arrow keys work too.');
      }
    },
    among(L) {
      if (behindCurtain()) L.push({ y: 442, f: () => curtain(g, CX + 984, CX + 1556, 338, 528, 0) });
    },
    crew: () => ({
      spool:
        {
          look: both(
            'Two boxes on the wall. Go and see what they do.',
            'Start with the boxes. Everything on board plugs into one of them.',
          ),
          send: both(
            'Try the helm. Send one to the cargo computer, and one to Earth.',
            'The helm, two messages. Watch which way each one goes.',
          ),
        }[stage()] ||
        both('Turn it off, then send both messages again.', 'Change one thing, then test. Never two things at once.'),
      beacon: both(
        'I listen to space all day. At the moment it is very good at being quiet.',
        'If the line to Earth works, somebody will tell us how late we are. I am in two minds about it.',
      ),
      crumb: 'I did not touch the boxes. I looked at them. From quite close.',
      ledger: both(
        'Twelve crates. Five killbots. One of you. I am keeping a list.',
        'Twelve crates, five killbots, two visitors. It all adds up, which is more than I can say for the ship.',
      ),
    }),
    card: () => ({
      badge: 'Two boxes',
      learned: both(
        'The <b>router</b> joins your own devices together and passes messages in and out. The <b>modem</b> joins them to the line outside. In many homes one box does both jobs: a <b>gateway</b>. People also call it an <b>ISP router</b> (ISP means your internet company), or just “the router”.',
        'The <b>router</b> joins your own devices together and decides which messages go outside. The <b>modem</b> translates for the outside line. In many homes one box does both jobs: a <b>gateway</b>, also called an <b>ISP router</b> (the one your internet company gives you) or just “the router”.',
      ),
      own: 'Some boxes from an internet company are only a router, with the modem separate. And a home router has more than one machine inside it. The row of LAN sockets is a machine of its own, and mission 7 is about it.',
      home: 'With a parent, find where the internet comes into your home. Is it one box or two? Look, but do not unplug: someone may be using it.',
    }),
  };
}
