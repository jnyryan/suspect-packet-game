/* ---------- mission: No Strings. Get a tablet, join the Wi-Fi, see how far it reaches, and find out what it is not ---------- */
{
  const DESK = 'Barracks', // the room it is in
    stage = () => Object.keys(S.tasks).find((k) => !S.tasks[k]),
    isOff = () => S.wan === false,
    testing = () => stage() === 'test' && isOff(),
    later = (f, ms) => {
      // the player may have gone back to base by then
      const game = S;
      setTimeout(() => S === game && mode === 'watch' && f(), ms);
    },
    beacon = (s) => `<div class="says"><canvas data-who="beacon"></canvas>${s}</div>`,
    quote = (s, kind) => `<div ${kind}><p>“${s}”</p></div>`,
    /* what Beacon says now, over a hidden copy of everything Beacon might say, so that the panel keeps its size */
    speech = (first, ...rest) =>
      beacon(
        `<div class="tip words">${quote(first, 'id="log" aria-live="polite"')}${[first, ...rest].map((s) => quote(s, 'class="most" aria-hidden="true"')).join('')}</div>`,
      );
  const faces = () => panel.querySelectorAll('[data-who]').forEach((c) => botIcon(c, c.dataset.who));

  /* ---- Beacon hands it over ---- */
  function givePanel() {
    const line = both(
      'One tablet. Look all round it. No square socket anywhere! It talks by radio.',
      'One tablet, no Ethernet socket. It talks by radio, and that box on the wall listens.',
    );
    if (!S.chat.some((m) => m.text === line)) msg('beacon', line);
    show(
      `${head('Beacon')}<p class="tip">“${line}”</p><canvas class="scene" role="img" aria-label="The tablet from the front, the side and the back"></canvas><div class="row">${btn('take', 'Take it', 1)}${READ()}</div>`,
    );
    botIcon($('#pic'), 'beacon');
    icon(panel.querySelector('.scene'), (g, w, h) => {
      const s = Math.min(w / 430, h / 150);
      g.translate(w / 2, h / 2 - 8 * s);
      g.scale(s, s);
      const at = (x, name, f) => {
        g.save();
        g.translate(x, 0);
        g.save();
        f();
        g.restore();
        T(g, name, 0, 67, 16, '#b9c6b6');
        g.restore();
      };
      at(-135, 'Front', () => {
        g.scale(1.9, 1.9);
        tablet(g);
      });
      at(0, 'Side', () => {
        R(g, -8, -44, 16, 88, 6, '#59665f');
        R(g, -3, 22, 6, 14, 3, '#0b1110', 2.5); // for the charger, and far too small for an Ethernet cable
        R(g, -3, -34, 6, 16, 2, '#a4b0a8', 2.5);
      });
      at(135, 'Back', () => {
        R(g, -63, -44, 126, 88, 13, '#4c5952');
        C(g, -44, -27, 7, '#0d1512', 3);
        C(g, 0, 2, 17, null, 3.5, '#6b7a70');
        P(g, 'M-7 5Q0 -4 7 5', null, 3.5, '#6b7a70');
        C(g, 0, 9, 2.5, '#6b7a70', 0);
      });
    });
    keysFor('#take');
    $('#take').onclick = () => {
      shut();
      S.carry = 'tablet';
      taskDone('tablet');
      [523, 784].forEach((f, i) => tone(f, 0.25, i * 0.1, 'triangle', 0.12));
      mode = 'watch'; // a moment to see it in their hands
      near = null;
      useBtn();
      later(netPanel, still ? 300 : 1000);
    };
  }

  /* ---- choosing a network ---- */
  /* what else there is to hear. Each one fades in the same way as ours */
  const NETS = {
    ship: { name: 'Patrol Ship', lock: 1 },
    other: { name: 'not_null', from: { x: 2600, y: 1085, power: 75, walls: 1 } },
    karaoke: { name: 'K3 karaoke', lock: 1, from: { x: 2000, y: 1120, power: 70 } },
  };
  const padlock = (on) =>
    `<svg class="lock" viewBox="0 0 24 28" aria-hidden="true"><path d="${on ? 'M6 13V8a6 6 0 0 1 12 0v5' : 'M6 13V8a6 6 0 0 1 11.500 -2.500'}" fill="none" stroke="currentColor" stroke-width="3"/><rect x="3" y="13" width="18" height="13" rx="2" fill="${on ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.500"/></svg>${on ? 'Locked' : 'No lock'}`;
  const bring = (q) => $(q).scrollIntoView({ block: 'nearest' }); // what was said, on a screen too short for the whole panel
  function netPanel() {
    const heard = Object.entries(NETS)
        .map(([k, n]) => [k, n, bars(signal(S.x, S.y, n.from))])
        .filter(([, , n]) => n),
      say1 = both(
        'This is a patrol ship. So which name looks like ours?',
        'We are on a patrol ship, and our network is named after it.',
      ),
      no = {
        other: both(
          'No lock, and nobody knows whose it is. Pick ours.',
          'No lock and no owner. Never join a network just because it is free.',
        ),
        karaoke: 'That is killbot 3’s karaoke machine. Trust me. No.',
      };
    sprung(); // it opens by itself the first time
    show(
      `<h2 style="padding-right:54px">Choose a network</h2><p>${both(
        '<b>Wi-Fi</b> carries messages by radio. Which one is ours?',
        `<b>Wi-Fi</b> carries messages by radio instead of a cable. The tablet can hear ${['no networks', 'one network', 'two networks', 'three networks'][heard.length]}. Which one is ours?`,
      )}</p><div class="slate"><div class="picks nets">${heard.map(([k, n, b]) => `<button data-net="${k}"><span>${n.name}</span><span class="has">${padlock(n.lock)}</span>${barsPic(b)}</button>`).join('')}</div></div>${speech(say1, ...Object.values(no))}${READ() ? `<div class="row">${READ()}</div>` : ''}`,
    );
    faces();
    panel.querySelectorAll('[data-net]').forEach((b) => {
      b.onclick = () => {
        const k = b.dataset.net;
        if (k === 'ship') {
          sfx.key();
          return passPanel();
        }
        b.classList.add('tried');
        $('#log').innerHTML = `<p>“${no[k]}”</p>`;
        bring('#log');
        tone(95, 0.16, 0, 'sine', 0.3, 60);
      };
    });
    keysFor();
    choices('[data-net]');
  }

  /* ---- the password. It belongs to the game and to nothing else ---- */
  const SECRET = ['otter', 'rocket', 'jam'],
    OTHERS = ['moon', 'sock', 'piano'];
  function passPanel() {
    const easy = !pro(),
      line = both(
        'The password is three words: otter, rocket, jam.',
        `The password is ${SECRET.join('-')}. Do not tell anybody.`,
      ),
      wrong = both('Not quite. Otter, then rocket, then jam.', 'The ship said no. Check the spelling.'),
      start = both('Tap the three words in order.', 'Capitals do not matter here. On most Wi-Fi they do.');
    sprung();
    show(
      `<h2 style="padding-right:54px">Join ${NETS.ship.name}</h2>${beacon(quote(line, 'class="tip"'))}${
        easy
          ? `<div class="slots" aria-live="polite">${SECRET.map((_, i) => `<b data-slot="${i}"></b>`).join('')}</div><div class="cards three words6">${mix(
              [...SECRET, ...OTHERS],
            )
              .map((w) => `<button data-word="${w}" aria-pressed="false">${w}</button>`)
              .join('')}</div>`
          : `<form id="pass"><label for="word">Password</label><div class="row"><input id="word" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="40">${btn('join', 'Join', 1)}</div></form>`
      }<div class="tip words"><div id="no" aria-live="polite"><p>${start}</p></div>${[start, wrong].map((s) => `<div class="most" aria-hidden="true"><p>${s}</p></div>`).join('')}</div>${READ() ? `<div class="row">${READ()}</div>` : ''}`,
      { top: 1 }, // a keyboard on the screen covers the bottom half
    );
    faces();
    const no = () => {
      $('#no').innerHTML = `<p>${wrong}</p>`;
      bring('#no');
      tone(95, 0.16, 0, 'sine', 0.3, 60);
    };
    if (!easy) {
      const box = $('#word');
      $('#pass').onsubmit = (e) => {
        e.preventDefault();
        if (box.value.toLowerCase().replace(/[^a-z]/g, '') === SECRET.join('')) {
          box.blur(); // puts the keyboard away
          return joined();
        }
        no();
        box.focus({ preventScroll: true });
      };
      keysFor();
      if (matchMedia('(hover:hover)').matches) box.focus({ preventScroll: true });
      return;
    }
    let said = [];
    const all = [...panel.querySelectorAll('[data-word]')],
      paint = () => {
        SECRET.forEach((_, i) => {
          const s = panel.querySelector(`[data-slot="${i}"]`);
          s.textContent = said[i] || i + 1;
          s.className = said[i] ? 'in' : '';
        });
        all.forEach((b) => b.setAttribute('aria-pressed', said.includes(b.dataset.word)));
      };
    for (const b of all)
      b.onclick = () => {
        const w = b.dataset.word;
        sfx.key();
        said = said.includes(w) ? said.filter((x) => x !== w) : [...said, w]; // a second tap takes it out again
        if (said.length === 3) {
          if (said.join() === SECRET.join()) return joined();
          said = [];
          no();
        }
        paint();
      };
    paint();
    keysFor();
    choices('[data-word]');
  }
  function joined() {
    S.joined = NETS.ship.name;
    taskDone('join');
    [523, 659, 880].forEach((f, i) => tone(f, 0.3, i * 0.09, 'triangle', 0.12));
    sprung();
    show(
      `${head(both('Connected!', 'Connected'))}<p class="tip">${both(
        'That box on the wall is the <b>access point</b>. It hears your tablet’s radio and passes your messages to a cable.',
        'The <b>access point</b> on the wall turns radio into messages on a cable, and back. The password also scrambles what you send, so anyone without it hears nonsense.',
      )}</p><p>${how()} to look at your tablet again.</p>${OK('Let’s go')}`,
    );
    gearPic('ap', 0.95, 44);
    keysFor('#ok');
    $('#ok').onclick = shut;
  }
  const how = () => (fingers.matches ? 'Tap the bars under the list' : 'Press T, or click the bars under the list,');

  /* ---- the desk: how the signal did on the way here ---- */
  const PLACE = { 'Cargo bay': 'Cargo bay', 'Ops deck': 'Ops deck', [DESK]: 'Your desk' };
  function checkPanel() {
    show(
      `<h2 style="padding-right:54px">Signal check</h2><div class="marks">${Object.entries(PLACE)
        .filter(([room]) => S.heard[room] !== undefined)
        .map(([room, name]) => {
          const s = S.heard[room];
          return `<div><b>${name}</b>${barsPic(bars(s))}<span>${strong(s)}${pro() ? ` ${s}%` : ''}</span></div>`;
        })
        .join('')}</div><p class="tip">${both(
        'The <b>signal</b> fades as you walk away. Walls make it worse.',
        'The <b>signal</b> spreads out as it travels, and every wall soaks some of it up. Your laptop’s cable is the same at any distance on this ship.',
      )}</p><div class="row">${btn('next', 'Next', 1)}${READ()}</div>`,
    );
    taskDone('walk');
    keysFor('#next');
    $('#next').onclick = () => {
      sprung();
      choicePanel();
    };
  }
  function laptopPanel() {
    show(
      `${head('Your laptop')}<dl class="facts"><dt>Network</dt><dd>Connected, by cable</dd><dt>Last message</dt><dd>${S.inbox ? 'From your tablet' : 'None yet'}</dd></dl><p class="tip">${
        stage() === 'tablet'
          ? both('Beacon has something for you in the cargo bay.', 'Beacon is waiting for you in the cargo bay.')
          : stage() === 'join'
            ? both('Join the Wi-Fi first. Then come back here.', 'Join the Wi-Fi first, then bring the tablet here.')
            : both('Your laptop uses a cable. It stays on the desk.', 'It stays on this desk, so a cable suits it.')
      }</p>${OK()}`,
    );
    devIcon($('#pic'), 'laptop');
    $('#ok').onclick = shut;
  }

  /* ---- cable or Wi-Fi? ---- */
  const DEVICES = {
    tv: {
      name: 'Wall screen',
      best: 'cable',
      cable: 'Good choice. It never moves, so give it the steady one.',
      wifi: 'That would work. But it never moves, and a cable is steadier. Try the cable.',
      art(g) {
        g.translate(0, 56);
        GEAR.tv(g, 1, {});
      },
    },
    tablet: {
      name: 'Tablet',
      best: 'wifi',
      cable: 'There is no socket for one. Have another look.',
      wifi: 'Good choice. It goes where you go.',
      art(g) {
        g.scale(1.7, 1.7);
        tablet(g, { bars: 4 });
      },
    },
    pip: {
      name: 'Pip',
      best: 'wifi',
      cable: '<b>Pip:</b> “I got as far as the door. Then I ran out of cable.”',
      wifi: '<b>Pip:</b> “Thank you. I like flying.”',
      art(g) {
        g.translate(0, 4);
        g.scale(1.9, 1.9);
        drone(g, { t: 0.02, color: COLORS[me().color][1], dir: 1 });
      },
    },
  };
  /* what it has been joined up with, drawn in the corner of its picture */
  const JOIN = {
    cable(g) {
      for (const [w, c] of [
        [10, INK],
        [5, HUE.tv],
      ])
        P(g, 'M-17 19C-17 -2 4 18 4 -4', null, w, c);
      R(g, -3, -20, 14, 17, 2, '#dfe9dd', 3);
    },
    wifi(g) {
      C(g, 0, 12, 4, '#6fe3ff', 3);
      for (const r of [9, 18, 27])
        for (const [w, c] of [
          [8, INK],
          [4, '#6fe3ff'],
        ])
          P(
            g,
            `M${(-r * 0.7).toFixed(1)} ${(12 - r * 0.7).toFixed(1)}A${r} ${r} 0 0 1 ${(r * 0.7).toFixed(1)} ${(12 - r * 0.7).toFixed(1)}`,
            null,
            w,
            c,
          );
    },
  };
  function choicePanel() {
    const all = Object.keys(DEVICES),
      pick = {}; // what each one is joined up with just now
    for (const k of all) if (S.picks[k]) pick[k] = DEVICES[k].best;
    show(
      `<h2 style="padding-right:54px">Cable or Wi-Fi?</h2><p>${both(
        'A cable is steady, but it ties you to one spot. Wi-Fi lets you roam, but it fades. What suits each one?',
        'A cable is steady and ties you to one spot. Wi-Fi lets you roam and fades with distance. Choose for each device.',
      )}</p><div class="pairs">${all.map((k) => `<div data-dev="${k}" role="group" aria-label="${DEVICES[k].name}"><canvas aria-hidden="true"></canvas><b>${DEVICES[k].name}</b><button data-join="${k}:cable">Cable</button><button data-join="${k}:wifi">Wi-Fi</button></div>`).join('')}</div><div class="tip words"><div id="log" aria-live="polite"><p>${both('Pick one for each.', 'Pick one for each of them.')}</p></div>${all
        .flatMap((k) => [DEVICES[k].cable, DEVICES[k].wifi])
        .map((s) => `<div class="most" aria-hidden="true"><p>${s}</p></div>`)
        .join('')}</div><div class="row">${btn('next', 'Done', 1)}${READ()}</div>`,
      { wide: 1 },
    );
    const paint = () => {
      for (const k of all) {
        const card = panel.querySelector(`[data-dev=${k}]`);
        card.className = S.picks[k] ? 'hit' : '';
        card.querySelector('b').textContent = (S.picks[k] ? '✓ ' : '') + DEVICES[k].name;
        icon(card.querySelector('canvas'), (g, w, h) => {
          g.translate(w / 2, h / 2);
          g.scale(h / 130, h / 130);
          g.save();
          DEVICES[k].art(g);
          g.restore();
          if (!pick[k]) return;
          g.translate(Math.min(72, (w / 2) * (130 / h) - 26), 34);
          JOIN[pick[k]](g);
        });
        for (const how of ['cable', 'wifi']) {
          const b = panel.querySelector(`[data-join="${k}:${how}"]`);
          b.setAttribute('aria-pressed', pick[k] === how);
          b.setAttribute('aria-disabled', !!S.picks[k]);
        }
      }
      $('#next').disabled = !all.every((k) => S.picks[k]);
    };
    panel.querySelectorAll('[data-join]').forEach((b) => {
      b.onclick = () => {
        const [k, how] = b.dataset.join.split(':');
        if (S.picks[k]) return;
        pick[k] = how;
        $('#log').innerHTML = `<p>${DEVICES[k][how]}</p>`;
        bring('#log');
        if (how === DEVICES[k].best) {
          S.picks[k] = 1;
          [523, 784].forEach((f, i) => tone(f, 0.25, i * 0.1, 'triangle', 0.12));
        } else tone(95, 0.16, 0, 'sine', 0.3, 60);
        paint();
        if (all.every((d) => S.picks[d])) {
          taskDone('choose');
          bring('#next');
          $('#next').focus({ preventScroll: true });
        }
      };
    });
    $('#next').onclick = shut;
    paint();
    keysFor();
    choices('[data-join]');
  }

  /* ---- the modem ---- */
  function modemPanel() {
    const ask = stage() === 'test',
      state = isOff() ? 'Unplugged' : 'On';
    show(
      `${head('Modem')}<dl class="facts"><dt>Power</dt><dd>${state}</dd><dt>Line to Earth</dt><dd>${isOff() ? 'Off' : 'On'}</dd></dl><p class="tip">${
        isOff()
          ? 'You unplugged it. Now send both messages from your tablet.'
          : both(
              'This modem joins the ship to Earth.',
              'This is the ship’s modem. It does the same job as the one on a house.',
            ) + (ask ? ' Ready to pull the plug?' : '')
      }</p>${
        !ask
          ? OK()
          : `<div class="row">${isOff() ? btn('go', 'Open the tablet', 1) : btn('pull', 'Pull the plug', 1)}${READ()}</div>`
      }`,
    );
    gearPic('modem', 1.05, 46);
    keysFor(!ask ? '#ok' : isOff() ? '#go' : '#pull');
    if (!ask) $('#ok').onclick = shut;
    else if (isOff()) $('#go').onclick = () => tabletPanel();
    else
      $('#pull').onclick = () => {
        plugModem(false);
        askFirst();
      };
  }
  function askFirst() {
    guess(
      'What do you think?',
      'The modem is unplugged. Can your tablet still reach your laptop?',
      ['Yes', 'No'],
      (i) => {
        S.guess = i;
        tabletPanel();
      },
    );
  }
  function plugBack() {
    plugModem(true);
    taskDone('plug');
    near = null;
    useBtn();
    mode = 'watch';
    puffs.push({ x: STUFF.modem.x, y: STUFF.modem.y - 70, a: 0 });
    later(
      () => {
        S.carry = '';
        say('beacon', 'Well done. Juno never noticed.', 'The tablet can go on charge now.');
        later(() => finish('beacon'), 2800);
      },
      still ? 400 : 1200,
    );
  }

  /* ---- the tablet: a message to the laptop, and one to Earth ---- */
  const RESULT = {
    laptop: () =>
      isOff()
        ? both(
            'It arrived! Radio to the access point, then cable to your laptop.',
            'Delivered. Radio to the access point, then cables all the way. Nothing on that path needs the modem.',
          )
        : both(
            'It arrived! Radio to the access point, then cable to your laptop.',
            'Delivered. Radio to the access point, then cables all the way.',
          ),
    earth: () =>
      isOff()
        ? both(
            'No answer. The way out is unplugged.',
            'No answer. The router has your message, and the way out is unplugged. The Wi-Fi is fine.',
          )
        : both(
            'It arrived! Radio, then cables to the modem, then Earth.',
            'Delivered. Radio to the access point, cables to the router and the modem, then the line to Earth.',
          ),
  };
  const TO = { laptop: 'Message your laptop', earth: 'Message Earth' },
    sent = () => (S.sent[isOff() ? 'off' : 'on'] ??= {});
  function tabletPanel(just) {
    if (!S.joined) return netPanel();
    if (testing() && S.guess === undefined) return askFirst(); // they closed the question
    const got = sent(),
      done = isOff() && 'laptop' in got && 'earth' in got,
      s = signal(S.x, S.y);
    sprung(); // it opens by itself after each message
    show(
      `<h2 style="padding-right:54px">Your tablet</h2><div class="slate"><div class="status"><span class="yes">✓ ${S.joined}</span><span>${barsPic(bars(s))}${strong(s)}${pro() ? ` ${s}%` : ''}</span></div><div class="cards two">${Object.entries(
        TO,
      )
        .map(
          ([k, name]) =>
            `<button data-to="${k}"><canvas></canvas>${name}<b class="${k in got ? (got[k] ? 'yes' : 'not') : ''}">${k in got ? (got[k] ? '✓ It arrived' : '✕ It stopped') : '&nbsp;'}</b></button>`,
        )
        .join('')}</div></div><p class="tip">${
        just
          ? RESULT[just]()
          : isOff()
            ? `The modem is unplugged. ${done ? 'Plug it back in!' : 'Send both messages.'}`
            : both('You can send a message from anywhere on the ship.', 'It works anywhere the signal reaches.')
      }</p>${
        done
          ? `<p>${both(
              'So <b>Wi-Fi is not the internet</b>. Wi-Fi joins you to the ship. The modem joins the ship to Earth.',
              'So <b>Wi-Fi is not the internet</b>. Even four bars only tell you about the radio between you and the access point.',
            )}</p>${beacon(quote(`${(S.guess === 0) === got.laptop ? 'You called it.' : 'Surprised? Most people are.'} Now plug it back in before Juno notices. Quick!`, 'class="tip"'))}`
          : ''
      }${done ? OK('Next') : READ() && `<div class="row">${READ()}</div>`}`,
    );
    faces();
    panel.querySelectorAll('[data-to]').forEach((b) => {
      const k = b.dataset.to;
      b.onclick = () => send(k);
      icon(b.querySelector('canvas'), (g, w, h) => {
        g.translate(w / 2, h / 2);
        if (k === 'earth') return globe(g, 0, 0, h * 0.4);
        g.scale(h / 112, h / 112);
        g.translate(0, 72);
        g.scale(1.25, 1.25);
        laptop(g, 1, {});
      });
    });
    choices('[data-to]');
    keysFor(done ? '#ok' : `[data-to=${'laptop' in got ? 'earth' : 'laptop'}]`);
    if (done) $('#ok').onclick = shut;
  }
  function send(to) {
    const { path, radio, ok } = radioTrip(to);
    shut();
    follow(
      path,
      () => {
        const got = sent(),
          again = S.inbox;
        got[to] = ok;
        if (to === 'laptop' && ok) S.inbox = 1;
        if (testing() && 'laptop' in got && 'earth' in got) taskDone('test');
        const back = () => {
          settle();
          tabletPanel(to);
        };
        if (to === 'laptop' && ok && (testing() || !again)) {
          later(
            () => {
              say('crumb', 'Got it! Your laptop is fine.', 'I have hardly touched it.');
              later(back, 2200);
            },
            still ? 300 : 700,
          );
        } else later(back, still ? 500 : 1100);
      },
      { speed: 900, radio, stuck: !ok, lift: to === 'earth' && ok ? 0 : 66 },
    );
  }

  MISSIONS.strings = {
    name: 'No Strings',
    level: 3,
    learn: 'Messages can travel by radio, not only along a cable. And radio is not the same as the outside world.',
    words: ['Wi-Fi', 'access point', 'signal'],
    night: 0.2,
    places: { beacon: [1840, 1010], crumb: [300, 1050] },
    state: () => ({
      heard: {}, // the last reading in each room
      told: {}, // what Pip and Beacon have said
      picks: {}, // cable or Wi-Fi: the ones that are right
      sent: {}, // what arrived, with the modem on and off
      tasks: { tablet: false, join: false, walk: false, choose: false, test: false, plug: false },
    }),
    open() {
      show(
        `${head(both('A present from Beacon', 'Something without strings'))}<p class="tip">“${both(
          'I’m Beacon. I have something for you in the cargo bay. No cables needed. Come and get it!',
          'I’m Beacon. Cargo bay, please. I have a tablet for you, and it has nowhere to plug a cable in.',
        )}”</p>${OK('On my way')}`,
        { play: 1 },
      );
      botIcon($('#pic'), 'beacon');
      $('#ok').onclick = shut;
    },
    todo: () => [
      [S.tasks.tablet, both('Get the tablet from Beacon in the cargo bay', 'Collect the tablet from Beacon')],
      [S.tasks.join, 'Join the ship’s Wi-Fi'],
      [S.tasks.walk, both('Carry it to your desk. Watch the bars', 'Carry it to your desk and watch the signal')],
      [S.tasks.choose, both('Choose: cable or Wi-Fi?', 'Choose cable or Wi-Fi for three devices')],
      [S.tasks.test, both('Unplug the modem. Message your laptop', 'Unplug the modem and test the tablet')],
      [S.tasks.plug, both('Plug the modem back in. Quick!', 'Plug the modem back in')],
    ],
    guide: () =>
      ({ tablet: 'beacon', walk: 'laptop', choose: 'laptop', test: !isOff() && 'modem', plug: 'modem' })[stage()],
    label: (id) => id === 'laptop' && 'Your desk',
    action: (id) =>
      ({
        beacon: stage() === 'tablet' && 'Get the tablet',
        laptop: { walk: 'Check the signal', choose: 'Cable or Wi-Fi?' }[stage()] || 'Look at your laptop',
        modem: stage() === 'plug' && 'Plug it back in',
      })[id],
    use(id) {
      const at = stage();
      if (id === 'beacon' && at === 'tablet') givePanel();
      else if (id === 'laptop') at === 'walk' || at === 'choose' ? checkPanel() : laptopPanel();
      else if (id === 'modem') at === 'plug' ? plugBack() : modemPanel();
      else return false;
      return true;
    },
    tablet: tabletPanel,
    calls: () => stage() === 'join' || testing(),
    step(dt) {
      if (S.tasks.plug) {
        S.carry = '';
        return finish('beacon'); // reloaded in the middle of the goodbye
      }
      const at = stage(),
        tell = (k, who, line) => {
          if (S.told[k]) return;
          S.told[k] = 1;
          msg(who, line);
        };
      S.idle = moving || S.carry ? 0 : (S.idle || 0) + dt;
      if (S.idle > 8) tell('floor', 'pip', 'Tap the floor where you want to go. Arrow keys work too.');
      if (at === 'test' && !isOff()) tell('plug', 'beacon', 'Now the fun bit. Pull the plug on the modem.');
      if (!S.carry) return;
      /* somebody who shut the tablet and is not sure how to get it back */
      S.lost = this.calls() ? (S.lost || 0) + dt : 0;
      if (S.lost > 2.5) tell('open-' + at, 'pip', `${how()} to open your tablet.`);
      const s = signal(S.x, S.y),
        walls = WALLS[roomAt(S.x, S.y)];
      S.heard[roomAt(S.x, S.y)] = s;
      if (!S.joined || at !== 'walk') return;
      const line = {
        4: both(
          'Four bars. Loud and clear.',
          walls ? 'Four bars, even through a wall.' : 'Four bars. Nothing in the way.',
        ),
        2: both(
          'Two bars. The walls are soaking it up.',
          `Two bars. That is ${['a clear view', 'one steel wall', 'two steel walls', 'three steel walls'][walls]} and a long walk.`,
        ),
        1: both('One bar. Only just.', 'One bar. Messages still get through, but some have to be sent twice.'),
      }[bars(s)];
      if (line) tell('bars' + bars(s), 'pip', line);
    },
    /* the tablet on its stand beside Beacon, before and after */
    among(L) {
      if (S.tasks.tablet && (S.carry || !S.tasks.plug)) return;
      L.push({
        y: 1013,
        f() {
          g.translate(1904, 1013);
          C(g, 0, 1, 22, '#0005', 0, INK, 6);
          P(g, 'M0 0V-22M-14 0H14', null, 8);
          P(g, 'M0 0V-22M-14 0H14', null, 3.5, STEEL);
          g.translate(0, -44);
          tablet(g, { asleep: S.tasks.plug });
        },
      });
    },
    crew: () => ({
      juno: both(
        'Take that tablet for a walk. Tell me where it stops working.',
        'I want to know where our Wi-Fi is weak. Walk the ship and find out.',
      ),
      spool: both(
        'No cable? At all? I need to sit down.',
        'Radio. Fine. But when it fades, you will come back to me and my cables.',
      ),
      ledger: both(
        'One tablet, borrowed. I would like it back with no jam on it.',
        `One tablet, signed out to ${me().name}. I do not have a column for sticky fingerprints.`,
      ),
      latch: both(
        'Never tell a stranger the password. I would not even tell me.',
        'A password is a lock. Tell everybody, and it is just a door.',
      ),
      beacon: both(
        'Watch the bars as you walk. I can still hear you. Just about.',
        'Distance and steel. Those are the two things that eat a radio signal.',
      ),
      crumb: 'I am guarding your laptop. Nobody has touched it. I have touched it a bit.',
    }),
    card: () => ({
      patch: 'No strings',
      learned: both(
        '<b>Wi-Fi</b> carries messages by radio, and the <b>access point</b> passes them to a cable. Cables are steady but stay put. Wi-Fi roams but fades. And <b>Wi-Fi is not the internet</b>.',
        '<b>Wi-Fi</b> is radio between your device and the <b>access point</b>. After that it is cables. It fades with distance and walls, and it can work perfectly with no internet at all.',
      ),
      ownEasy: 'At home, most chat apps go out to the internet and back, even to reach the next room.',
      own: 'Our signal fades in a straight line. Real Wi-Fi drops quickly at first, then slowly, and steel is about the worst wall there is. A real metal ship would have an access point in nearly every room. Our messenger goes straight to the laptop. Most chat apps go out to the internet and back, so they would stop too.',
      home: 'With a parent, stand by your internet box and look at the Wi-Fi bars on a phone. Now walk to the furthest room. Where do they drop? What is in the way?',
    }),
  };
}
