/* ---------- mission: No Strings. Get a tablet, join the Wi-Fi, see how far it reaches, call the roll, and find out what Wi-Fi is not ---------- */
{
  const stage = () => Object.keys(S.tasks).find((k) => !S.tasks[k]),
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
      'One tablet, no Ethernet socket. It talks by radio, and the two aerials on the router listen.',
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
    ship: { name: 'Cargo Ship', lock: 1 },
    other: { name: 'not_null', from: { x: CX + 1720, y: 900, walls: 1 } }, // somewhere outside
    karaoke: { name: 'K3 karaoke', lock: 1, from: { x: CX + 810, y: 700, power: 92 } }, // killbot 3's own, and not a loud one
  };
  const padlock = (on) =>
    `<svg class="lock" viewBox="0 0 24 28" aria-hidden="true"><path d="${on ? 'M6 13V8a6 6 0 0 1 12 0v5' : 'M6 13V8a6 6 0 0 1 11.500 -2.500'}" fill="none" stroke="currentColor" stroke-width="3"/><rect x="3" y="13" width="18" height="13" rx="2" fill="${on ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.500"/></svg>${on ? 'Locked' : 'No lock'}`;
  const bring = (q) => $(q).scrollIntoView({ block: 'nearest' }); // what was said, on a screen too short for the whole panel
  function netPanel() {
    const heard = Object.entries(NETS)
        .map(([k, n]) => [k, n, bars(signal(S.x, S.y, n.from))])
        .filter(([, , n]) => n),
      say1 = both(
        'It says Cargo Ship on the front of the router. So which name looks like ours?',
        'Our network is named after the ship. The name is on the front of the router, too.',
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
        'The router has a radio inside it. It hears your tablet, and passes your messages on.',
        'This router has a radio as well as sockets, like most home ones. The password also scrambles what you send, so anyone without it hears nonsense.',
      )}</p><p class="tip">${both(
        'You are on the <b>LAN</b> now, and you have no cable at all.',
        'No cable, and still on the <b>LAN</b>. A LAN is everything joined together on board, by cable or by radio.',
      )}</p><p>${how()} to look at your tablet again.</p>${OK('Let’s go')}`,
    );
    gearPic('crouter', 1.02, 44);
    keysFor('#ok');
    $('#ok').onclick = shut;
  }
  const how = () => (fingers.matches ? 'Tap the bars under the list' : 'Press T, or click the bars under the list,');

  /* ---- K-1: how the signal did on the way there ---- */
  /* where the player is, for the signal check. K-1 is at the far end of the bay */
  const SPOTS = { cockpit: 'Cockpit', door: 'Bay, by the door', middle: 'Middle of the bay', far: 'Beside K-1' },
    spot = (x) => (x > CX + 1155 ? 'cockpit' : x > CX + 960 ? 'door' : x > CX + 740 ? 'middle' : 'far');
  function checkPanel() {
    show(
      `<h2 style="padding-right:54px">Signal check</h2><div class="marks">${Object.entries(SPOTS)
        .filter(([k]) => S.heard[k] !== undefined)
        .map(([k, name]) => {
          const s = S.heard[k];
          return `<div><b>${name}</b>${barsPic(bars(s))}<span>${strong(s)}${pro() ? ` ${s}%` : ''}</span></div>`;
        })
        .join('')}</div><p class="tip">${both(
        'The <b>signal</b> fades as you walk away. Walls make it worse.',
        'The <b>signal</b> spreads out as it travels, and every wall soaks some of it up. A cable is the same at any distance on this ship.',
      )}</p><div class="row">${btn('next', 'Next', 1)}${READ()}</div>`,
    );
    taskDone('walk');
    keysFor('#next');
    $('#next').onclick = () => {
      sprung();
      tabletPanel();
    };
  }

  /* ---- the roll call. Each killbot answers if it can hear the router well enough: that is worked out from where it stands ---- */
  const BOT = (i) => [CX + 810 + (i ? BOTS[i] : (S.k1 ?? BOTS[0])), 690], // where killbot i + 1 is, K-1 first
    heard = (i) => bars(signal(...BOT(i))), // its bars
    HELP = {
      shout: { name: 'Shout louder', says: '<b>K-1:</b> “I heard THAT. The radio did not.”' },
      lights: { name: 'Turn the lights on', says: 'Radio does not mind the dark.' },
      closer: { name: 'Bring K-1 closer', says: '<b>K-1:</b> “Here! I have been here the whole time.”' },
    };
  function rollPanel() {
    const rows = [4, 3, 2, 1, 0], // K-5 answers first, being nearest
      answer = (i) => (heard(i) > 1 ? 'Here!' : heard(i) ? '...ere!' : '...'),
      line = (i, now) =>
        `<div data-bot="${i}"><b>K-${i + 1}</b>${barsPic(heard(i))}<span>${now ? answer(i) : '&nbsp;'}</span></div>`,
      all = () => rows.map((i) => line(i, 1)).join('');
    sprung();
    show(
      `<h2 style="padding-right:54px">Roll call</h2><div class="slate"><div class="marks roll" id="roll" tabindex="-1">${S.roll ? all() : rows.map((i) => line(i, 0)).join('')}</div></div><div class="tip words"><div id="log" aria-live="polite"><p>${
        S.roll
          ? both('K-1 only half answered. What would help?', 'K-1 only half answered. What would help?')
          : both('Five killbots. Are they all awake?', 'Call the roll, and see who answers.')
      }</p></div>${[
        'Five killbots. Are they all awake?',
        'Call the roll, and see who answers.',
        'K-1 only half answered. What would help?',
        'Nothing from K-1. The tablet tries again…',
        ...Object.values(HELP).map((h) => h.says),
      ]
        .map((x) => `<div class="most" aria-hidden="true"><p>${x}</p></div>`)
        .join(
          '',
        )}</div><div class="cards three" id="help"${S.roll ? '' : ' style="visibility:hidden"'}>${Object.entries(HELP)
        .map(([k, h]) => `<button data-help="${k}">${h.name}</button>`)
        .join('')}</div><div class="row">${btn('call', 'Call the roll', 1)}${READ()}</div>`,
      { wide: 1 },
    );
    const log = $('#log'),
      game = S,
      help = () => {
        $('#help').style.visibility = '';
        $('#call').style.visibility = 'hidden'; // still there, so that the panel keeps its size
        log.innerHTML = '<p>K-1 only half answered. What would help?</p>';
        choices('[data-help]');
        keysFor();
        $('#roll').focus({ preventScroll: true }); // so that the arrow keys go on to the answers, and Enter picks none of them yet
      };
    panel.querySelectorAll('[data-help]').forEach((b) => {
      b.onclick = () => {
        const k = b.dataset.help;
        if (S.tasks.roll) return;
        log.innerHTML = `<p>${HELP[k].says}</p>`;
        if (k !== 'closer') {
          b.classList.add('tried');
          return tone(95, 0.16, 0, 'sine', 0.3, 60);
        }
        S.k1 = BOTS[4] + 84; // along to the near end of the row, beside K-5
        b.classList.add('hit');
        [523, 659, 880].forEach((f, i) => tone(f, 0.3, i * 0.09, 'triangle', 0.12));
        const r = panel.querySelector('[data-bot="0"]');
        r.querySelector('svg').outerHTML = barsPic(heard(0));
        r.querySelector('span').textContent = 'Here!';
        taskDone('roll');
        panel.querySelectorAll('[data-help]').forEach((x) => x.setAttribute('aria-disabled', true));
        const row = panel.querySelector('.row');
        row.innerHTML = btn('next', 'Next', 1) + READ();
        $('#next').onclick = () => {
          sprung();
          choicePanel();
        };
        $('#next').focus({ preventScroll: true });
      };
    });
    if (S.roll) return help();
    keysFor('#call');
    $('#call').onclick = () => {
      if (S.roll) return;
      $('#call').disabled = true;
      S.roll = 1;
      sfx.key();
      const say = (n) => {
        if (S !== game || !log.isConnected) return;
        if (n < rows.length) {
          const i = rows[n],
            r = panel.querySelector(`[data-bot="${i}"]`);
          r.querySelector('span').textContent = i ? answer(i) : '...';
          tone(heard(i) > 1 ? 660 + n * 90 : 200, 0.15, 0, 'triangle', 0.1);
          return setTimeout(() => say(n + 1), still ? 150 : 450);
        }
        if (n === rows.length) {
          log.innerHTML = '<p>Nothing from K-1. The tablet tries again…</p>';
          return setTimeout(() => say(n + 1), still ? 300 : 1100);
        }
        panel.querySelector('[data-bot="0"] span').textContent = answer(0);
        help();
      };
      say(0);
    };
  }

  /* ---- cable or Wi-Fi? ---- */
  const DEVICES = {
    helm: {
      name: 'Helm',
      best: 'cable',
      cable: 'Good choice. It never moves, so give it the steady one.',
      wifi: 'That would work. But it never moves, and a cable is steadier. Try the cable.',
      art(g) {
        g.translate(0, 72);
        g.scale(0.62, 0.62);
        GEAR.chelm(g, 1, {});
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
        [5, RHUE.helm],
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
              'This is the ship’s modem. It does the same job as the one in a house.',
            ) + (ask ? ' Ready to pull the plug?' : '')
      }</p>${
        !ask
          ? OK()
          : `<div class="row">${isOff() ? btn('go', 'Open the tablet', 1) : btn('pull', 'Pull the plug', 1)}${READ()}</div>`
      }`,
    );
    gearPic('cmodem', 0.95, 46);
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
      'The modem is unplugged. Can your tablet still reach the cargo computer?',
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
    puffs.push({ x: STUFF.cmodem.x, y: STUFF.cmodem.y - 70, a: 0 });
    later(
      () => {
        S.carry = '';
        say('beacon', 'Well done. Earth never noticed.', 'The tablet can go on charge now.');
        later(() => finish('beacon'), 2800);
      },
      still ? 400 : 1200,
    );
  }

  /* ---- the tablet: a message to the laptop, and one to Earth ---- */
  const RESULT = {
    lost: () =>
      both(
        'No signal here. Walk closer to the router, and try again.',
        'No signal here, so nothing heard it. Walk closer to the router.',
      ),
    cargo: () =>
      isOff()
        ? both(
            'It arrived! Radio to the router, then a cable to the cargo computer.',
            'Delivered. Radio to the router, then a cable. Nothing on that path needs the modem.',
          )
        : both(
            'It arrived! Radio to the router, then a cable to the cargo computer.',
            'Delivered. Radio to the router, then a cable.',
          ),
    earth: () =>
      isOff()
        ? both(
            'No answer. The way out is unplugged.',
            'No answer. The router has your message, and the way out is unplugged. The Wi-Fi is fine.',
          )
        : both(
            'It arrived! Radio, then a cable to the modem, then Earth.',
            'Delivered. Radio to the router, a cable to the modem, then the line to Earth.',
          ),
  };
  const TO = { cargo: 'Message the cargo computer', earth: 'Message Earth' },
    sent = () => (S.sent[isOff() ? 'off' : 'on'] ??= {});
  function tabletPanel(just) {
    if (!S.joined) return netPanel();
    if (stage() === 'roll') return rollPanel();
    if (stage() === 'choose') return choicePanel();
    if (testing() && S.guess === undefined) return askFirst(); // they closed the question
    const got = sent(),
      done = isOff() && 'cargo' in got && 'earth' in got,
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
              'So <b>Wi-Fi is not the internet</b>. Even four bars only tell you about the radio between you and the router.',
            )}</p>${beacon(quote(`${(S.guess === 0) === got.cargo ? 'You called it.' : 'Surprised? Most people are.'} Now plug it back in before Earth notices. Quick!`, 'class="tip"'))}`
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
        g.scale(h / 122, h / 122);
        g.translate(0, 55);
        GEAR.cargo(g, 1, {});
      });
    });
    choices('[data-to]');
    keysFor(done ? '#ok' : `[data-to=${'cargo' in got ? 'earth' : 'cargo'}]`);
    if (done) $('#ok').onclick = shut;
  }
  function send(to) {
    const { path, radio, ok } = radioTrip(to),
      lost = !signal(S.x, S.y); // out of reach of the router: that says nothing about the modem
    shut();
    follow(
      path,
      () => {
        if (lost)
          return later(
            () => {
              settle();
              tabletPanel('lost');
            },
            still ? 300 : 700,
          );
        const got = sent(),
          again = S.inbox;
        got[to] = ok;
        if (to === 'cargo' && ok) S.inbox = 1;
        if (testing() && 'cargo' in got && 'earth' in got) taskDone('test');
        const back = () => {
          settle();
          tabletPanel(to);
        };
        if (to === 'cargo' && ok && (testing() || !again)) {
          later(
            () => {
              say('crumb', 'Got it!', 'I have hardly touched it.');
              later(back, 2200);
            },
            still ? 300 : 700,
          );
        } else later(back, still ? 500 : 1100);
      },
      { speed: 900, radio, stuck: !ok, lift: to === 'earth' && ok ? 0 : 66 },
    );
  }

  const STAND = [CX + 1296, 566]; // the tablet's stand, behind Beacon and to one side

  MISSIONS.strings = {
    name: 'No Strings',
    level: 4,
    learn: 'Messages can travel by radio, not only along a cable. And radio is not the same as the outside world.',
    words: ['Wi-Fi', 'signal'],
    place: 'cargo',
    night: 0.2,
    places: {
      beacon: [CX + 1370, 640],
      spool: [CX + 1196, 600], // by the cockpit door, near the router and clear of its cables
      crumb: [CX + 980, 545],
      ledger: [CX + 700, 590],
    },
    state: () => ({
      x: CX + 1080,
      y: 650,
      heard: {}, // the last reading at each spot along the way
      told: {}, // what Pip and Beacon have said
      picks: {}, // cable or Wi-Fi: the ones that are right
      sent: {}, // what arrived, with the modem on and off
      tasks: { tablet: false, join: false, walk: false, roll: false, choose: false, test: false, plug: false },
    }),
    open() {
      show(
        `${head(both('Roll call', 'Something without strings'))}<p class="tip">“${both(
          'I’m Beacon. I need to know all five killbots are awake. They have no cables! Come and get a tablet.',
          'I’m Beacon. Somebody has to call the roll before we fly, and not one of those killbots has a cable. Come to the cockpit. I have a tablet for you.',
        )}”</p>${OK('On my way')}`,
        { play: 1 },
      );
      botIcon($('#pic'), 'beacon');
      $('#ok').onclick = shut;
    },
    todo: () => [
      [S.tasks.tablet, both('Get the tablet from Beacon', 'Collect the tablet from Beacon')],
      [S.tasks.join, 'Join the ship’s Wi-Fi'],
      [S.tasks.walk, both('Walk to the far killbot. Watch the bars', 'Walk to K-1 and watch the signal')],
      [S.tasks.roll, 'Call the roll'],
      [S.tasks.choose, both('Choose: cable or Wi-Fi?', 'Choose cable or Wi-Fi for three devices')],
      [S.tasks.test, both('Unplug the modem. Send two messages', 'Unplug the modem and test')],
      [S.tasks.plug, both('Plug the modem back in. Quick!', 'Plug the modem back in')],
    ],
    guide: () => ({ tablet: 'beacon', walk: 'kbots', test: !isOff() && 'cmodem', plug: 'cmodem' })[stage()],
    action: (id) =>
      ({
        beacon: stage() === 'tablet' && 'Get the tablet',
        kbots: stage() === 'walk' && 'Check the signal',
        cmodem: stage() === 'plug' ? 'Plug it back in' : 'Check the modem',
      })[id],
    use(id) {
      const at = stage();
      if (id === 'beacon' && at === 'tablet') givePanel();
      else if (id === 'kbots' && at === 'walk') {
        if (spot(S.x) === 'far') checkPanel();
        else {
          path_ = route(CX + 664, 740); // along to K-1, watching the bars, and then the check
          goal = 'kbots';
        }
      } else if (id === 'cmodem') at === 'plug' ? plugBack() : modemPanel();
      else return false;
      return true;
    },
    tablet: tabletPanel,
    calls: () => ['join', 'roll', 'choose'].includes(stage()) || testing(),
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
        walls = wallsAt(S.x, S.y);
      S.heard[spot(S.x)] = s;
      if (!S.joined || at !== 'walk') return;
      const line = {
        4: both('Four bars. Loud and clear.', 'Four bars. Nothing in the way.'),
        2: both(
          'Two bars. It is getting quieter.',
          `Two bars. ${['No walls', 'One steel wall', 'Two steel walls'][walls]}, and a longer walk.`,
        ),
        1: both('One bar. Only just.', 'One bar. Messages still get through, but some have to be sent twice.'),
      }[bars(s)];
      if (line) tell('bars' + bars(s), 'pip', line);
    },
    /* the tablet on its stand beside Beacon, before and after */
    among(L) {
      if (S.tasks.tablet && (S.carry || !S.tasks.plug)) return;
      L.push({
        y: STAND[1],
        f() {
          g.translate(...STAND);
          C(g, 0, 1, 22, '#0005', 0, INK, 6);
          P(g, 'M0 0V-22M-14 0H14', null, 8);
          P(g, 'M0 0V-22M-14 0H14', null, 3.5, STEEL);
          g.translate(0, -44);
          tablet(g, { asleep: S.tasks.plug });
        },
      });
    },
    crew: () => ({
      beacon: both(
        'Watch the bars as you walk. I can still hear you. Just about.',
        'Distance and steel. Those are the two things that eat a radio signal.',
      ),
      spool: both(
        'No cable? At all? I need to sit down.',
        'Radio. Fine. But when it fades, you will come back to me and my cables.',
      ),
      ledger: both(
        'One tablet, borrowed. I would like it back with no jam on it.',
        `One tablet, signed out to ${me().name}. I do not have a column for sticky fingerprints.`,
      ),
      crumb: 'I am guarding the cargo computer. Nobody has touched it. I have touched it a bit.',
    }),
    card: () => ({
      badge: 'No strings',
      learned: both(
        '<b>Wi-Fi</b> carries messages by radio. Cables are steady but stay put. Wi-Fi roams but fades. And <b>Wi-Fi is not the internet</b>.',
        '<b>Wi-Fi</b> is radio between your device and the router. After that it is cables. It fades with distance and walls, and it can work perfectly with no internet at all.',
      ),
      ownEasy: 'At home, most chat apps go out to the internet and back, even to reach the next room.',
      own: 'Our signal fades in a straight line. Real Wi-Fi drops quickly at first, then slowly. Our messenger goes straight to the cargo computer. Most chat apps go out to the internet and back, so they would stop too.',
      home: 'With a parent, stand by your internet box and look at the Wi-Fi bars on a phone. Now walk to the furthest room. Where do they drop? What is in the way?',
    }),
  };
}
