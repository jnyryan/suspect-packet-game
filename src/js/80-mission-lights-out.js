/* ---------- mission: Lights Out. The last one. Null's virus is in the power computer and keeps every light off, and the laptop that has to fetch
   the cure from Earth cannot reach anything. It has two things wrong with it: one is bad luck, and one is Null's ---------- */
{
  /* S.c.touch: the fault that can be touched, 'lead' (a snapped cable), 'mini' (a small switch with its power out) or 'ap' (the access
     point in the wrong place). S.c.set: the setting Null changed, 'gate', 'labels', 'ticket' or 'taken' (a number set by hand, which
     somebody else has). S.c.was: what that setting says. Nobody can prove the second until the first is mended, because it takes a
     laptop that is joined to the ship. S.unlit: no lights on board, though the network runs. S.bright: the rooms where they are back.
     S.got: what has answered the laptop. S.had: how many clues there were when the first fault was mended */
  const ROUTER = 1,
    VEGA = 3,
    POWER = 7, // the power computer: a number kept aside, like the ship's other machines
    TICKETS = Array.from({ length: 10 }, (_, i) => i + 10),
    TIMES = { minute: 'One minute', day: 'One day', forever: 'Forever' },
    WIRED = ['tv', 'fridge'],
    FAR = [800, -110], // where the access point is, if it has been moved: up in the server bay
    FAR_WALLS = {
      'Server bay': 0,
      'Passage up': 1,
      'Rec deck': 2,
      'Operations bay': 2,
      'Main deck': 3,
      Bridge: 3,
      'Bunk room': 4,
      Engineering: 4,
      Mess: 4,
      'Passage down': 4,
      'Cargo bay': 5,
      Airlock: 5,
      'Shuttle dock': 5,
    },
    MINI = [1300, 200], // in the operations bay, beside the laptop
    MESS = [1110, 1120], // where the laptop is, when it is on the Wi-Fi
    NAMES = {
      lead: 'laptop’s cable',
      laptop: 'field laptop',
      mini: 'small switch',
      plates: 'switch',
      relay: 'line outside',
      fire: 'firewall’s setting',
      labels: 'label list',
      ticket: 'ticket time',
      taken: 'laptop’s number',
      gate: 'laptop’s gateway setting',
      pass: 'Wi-Fi password',
    },
    /* the clues that prove each one. It takes two of them */
    PROOF = {
      lead: ['dark', 'swap'],
      mini: ['dark', 'mini'],
      ap: ['bars', 'far', 'near'],
      gate: ['ship', 'way'],
      labels: ['list', 'ship'],
      ticket: ['none', 'log'],
      taken: ['clash', 'hand'],
    },
    proves = (p, d) => p.every((c) => PROOF[d]?.includes(c)),
    broken = (d) => culprits().includes(d), // still to be mended
    touch = () => broken(S.c.touch),
    bad = (k) => broken(k) && !touch(), // a setting that does its harm now, because the laptop is joined
    own = () => (bad('ticket') ? null : S.c.addr.laptop),
    wifi = () => S.c.touch === 'ap',
    lives = (n) =>
      n === VEGA
        ? 'Vega'
        : n === TERM
          ? 'the terminal'
          : n === ROUTER
            ? 'the router'
            : IDS.filter((d) => S.c.addr[d] === n && d !== 'laptop').map(The)[0],
    mended = () => !culprits().length;

  /* ---- drawings ---- */
  /* its number, as a suspect: two tags with the same one */
  /* ---- the small switch: four sockets with a link light over each, and a power light. The small switch in the operations bay; its cables are in cables() ---- */
  GEAR.mini = (g, t, o) => {
    const on = !o.down && !S?.off?.mini,
      out = S?.off?.trunk; // the cable from the main switch has come out
    P(g, 'M-38 -40V0M38 -40V0', null, 7); // a little stand
    R(g, -48, -46, 96, 10, 3, '#6a756c');
    R(g, -46, -84, 92, 40, 6, '#e8a33a');
    R(g, -46, -84, 92, 8, 4, '#ffc766', 0);
    R(g, -46, -84, 92, 40, 6, null);
    for (const [k, x] of Object.entries(MINI_SOCK)) {
      const lit = on && (k === 'trunk' ? !out : !onShip() || !!VIA[k]); // a device that is plugged in and awake lights its socket, even if nothing gets past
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

  GEAR.taken = (g, t, o) => {
    for (const [x, y, a] of [
      [-16, -70, -0.2],
      [16, -44, 0.12],
    ]) {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      P(g, 'M-40 0L-24 -22H42V22H-24Z', '#f5a92f', 4);
      C(g, -26, 0, 4, '#1a1405', 0);
      if (!o.face || a < 0) T(g, '.20', 10, 1, 21, '#1a1405');
      g.restore();
    }
    if (o.face) face(g, 20, -44, t, o.face);
  };
  GEAR.taken.fit = [130, 56];
  /* what is on the screen of the power computer in this mission: the computer itself is part of the ship */
  const plain = GEAR.power;
  GEAR.power = (g, t, o) => {
    plain(g, t, o);
    if (S?.mission !== 'lights' || mode === 'title') return;
    if (S?.cleared) P(g, 'M-12 -54L-3 -45L13 -64', null, 6, '#5dff92');
    else {
      R(g, -24, -70, 48, 32, 3, '#1d0f17', 3);
      mask(g, 0, -54, 14);
    }
  };

  /* ---- the laptop ---- */
  const at = () => ({ name: NAMES.laptop, n: touch() ? null : own(), cmds: ['ping', 'help'] });
  function laptopPanel() {
    const off = touch();
    if (off) learn(wifi() ? 'bars' : 'dark');
    const s = signal(STUFF.laptop.x, STUFF.laptop.y + 40);
    show(
      `${head('Field laptop')}${
        mended()
          ? ''
          : `<dl class="facts"><dt>Joined by</dt><dd>${wifi() ? 'Wi-Fi' : 'Cable'}</dd>${
              wifi()
                ? `<dt>Signal</dt><dd>${barsPic(bars(s))} ${strong(s)}</dd>`
                : `<dt>Link light</dt><dd><i class="lamp${off ? '' : ' on'}" aria-hidden="true"></i>${off ? 'Off' : 'On'}</dd>`
            }<dt>IP address</dt><dd>${off || !own() ? 'None' : ipH(own())}</dd></dl>`
      }<p class="tip">${
        mended()
          ? 'It can reach Earth! The update is waiting.'
          : off
            ? 'It is awake, and it cannot reach anything.'
            : 'It is joined to the ship. It still cannot fetch the update.'
      }</p><div class="row">${mended() ? btn('fetch', 'Fetch the update', 1) : ''}${btn('call', 'Use ping from here')}${btn('sets', 'Settings')}${
        off ? btn('change', wifi() ? 'Try it somewhere else' : 'Change one part') : ''
      }${btn('ok', 'Close<kbd>E</kbd>')}${READ()}</div>`,
    );
    devIcon($('#pic'), 'laptop', undefined, false);
    const go = (id, f) => $(id) && ($(id).onclick = () => (sprung(), f()));
    $('#ok').onclick = shut;
    go('#call', () => term(at()));
    go('#sets', () => settings());
    go('#change', () => (wifi() ? carry() : swap()));
    if ($('#fetch')) $('#fetch').onclick = fetch_;
    choices('.row button:not([data-read])');
    keysFor(mended() ? '#fetch' : '#ok');
  }
  /* a question with a few big answers. Each says what happened, and the panel stays */
  function tryOne(title, text, rows, o = {}) {
    show(
      `${head(title)}<p class="tip" id="log" aria-live="polite">${text}</p><div class="picks${rows.length > 3 ? ' spots' : ''}">${rows
        .map(([k, s]) => `<button data-try="${k}" aria-pressed="false">${s}</button>`)
        .join('')}</div><div class="row">${o.must ? '' : btn('ok', 'Close<kbd>E</kbd>')}${READ()}</div>`,
      { close: !o.must },
    );
    o.pic ? o.pic() : devIcon($('#pic'), 'laptop');
    if ($('#ok')) $('#ok').onclick = shut;
    panel.querySelectorAll('[data-try]').forEach((b) => {
      b.onclick = () => {
        const [, , said, right] = rows.find(([k]) => String(k) === b.dataset.try),
          line = typeof said === 'function' ? said() : said;
        if (line === undefined) return; // it has gone on to something else
        panel.querySelectorAll('[data-try]').forEach((e) => e.setAttribute('aria-pressed', e === b));
        $('#log').innerHTML = line;
        $('#log').className = `tip${o.must && !right ? ' bad' : ''}`;
        $('#log').scrollIntoView({ block: 'nearest' });
        o.must ? sfx.no() : sfx.key();
      };
    });
    choices('[data-try], #ok');
    keysFor();
  }
  /* one part changed for one that works, and then the old one back, so that only one thing is ever different */
  function swap() {
    const no = (s) => () => `${s} The link light is still off. You put it back as it was.`;
    tryOne('Change one part', 'Spool left a bag of spare parts, and they all work. Which one will you change?', [
      [
        'cable',
        'The cable',
        () => {
          if (S.c.touch !== 'lead') return (learn('same'), no('A new cable.')());
          learn('swap');
          return 'A new cable, and nothing else. <b>The link light is on!</b> You put the old cable back, and it goes off.';
        },
      ],
      ['socket', 'The socket', () => (learn('socket'), no('Another socket.')())],
      ['boot', 'Turn the laptop off and on', () => (learn('boot'), no('It starts up again.')())],
    ]);
  }
  /* on the Wi-Fi, the one thing to change is where it is */
  function carry() {
    const hear = (name, x, y) => () => {
      const s = signal(x, y);
      if (bars(s) > 2) learn('near');
      return `${name}: ${barsPic(bars(s))} <b>${strong(s)}</b>${bars(s) > 2 ? '. It joins the Wi-Fi!' : ''} Then you bring it back to the mess.`;
    };
    tryOne('Try it somewhere else', 'The laptop has a battery, so you can carry it. Where will you take it?', [
      ['bunk', 'The bunk room', hear('In the bunk room', 400, 1060)],
      ['bay', 'The cargo bay', hear('In the cargo bay', 1000, 1380)],
      ['ops', 'The main deck', hear('On the main deck', 760, 640)],
      ['vega', 'The server bay', hear('In the server bay', 800, -40)],
    ]);
  }
  /* its settings beside the terminal's. Press a line to hear what there is to say about it */
  function settings(on, note) {
    if (touch())
      return (
        show(
          `${head('Settings')}<p class="tip">There is nothing here to see until the laptop is joined to the ship.</p>${OK()}`,
        ),
        devIcon($('#pic'), 'laptop'),
        ($('#ok').onclick = shut)
      );
    const hand = bad('taken'),
      none = bad('ticket'),
      rows = {
        join: ['Joined by', wifi() ? 'Wi-Fi' : 'Cable', 'Cable', 'Both of those work.'],
        addr: [
          'IP address',
          none ? 'None' : '.' + own(),
          '.' + TERM,
          none
            ? 'It asked the router for a number, and got none. Nothing can be sent to it.'
            : 'No two devices may have the same one, so those should be different.',
          none && 'none',
        ],
        by: [
          'Number from',
          none ? 'Nobody' : hand ? 'By hand' : 'The router',
          'The router',
          hand
            ? `Somebody typed .${own()} in by hand. The lease log says that the router gave .${own()} to ${lives(own())}.`
            : none
              ? 'The router gives out the numbers, like tickets.'
              : 'Both came from the router.',
          hand && 'hand',
        ],
        out: [
          'Way out',
          none ? 'None' : '.' + (bad('gate') ? S.c.was : ROUTER),
          '.' + ROUTER,
          bad('gate')
            ? `That is the default gateway. The terminal’s is the router. The laptop’s is ${lives(S.c.was) || 'nobody at all'}.`
            : none
              ? 'It comes with the ticket.'
              : 'Those are the same.',
          bad('gate') && 'way',
        ],
      };
    if (on) {
      note = rows[on][3];
      rows[on][4] ? learn(rows[on][4]) : sfx.key();
    }
    show(
      `<h2 style="padding-right:54px">Settings</h2><div class="versus"><div class="vh" aria-hidden="true"><span></span><b>Laptop</b><b>Terminal</b></div>${Object.entries(
        rows,
      )
        .map(
          ([k, [label, a, b, , wrong]]) =>
            `<button data-row="${k}" class="${wrong && S.clues.includes(wrong) ? 'odd' : ''}" aria-label="${label}. Laptop: ${a}. Terminal: ${b}."><span>${label}</span><b>${a}</b><b>${b}</b></button>`,
        )
        .join(
          '',
        )}</div><p class="tip" id="log" aria-live="polite">${note || 'Press a line to look closer.'}</p>${OK()}`,
    );
    $('#ok').onclick = shut;
    panel.querySelectorAll('[data-row]').forEach((b) => (b.onclick = () => settings(b.dataset.row)));
    choices('[data-row], #ok');
    keysFor(on ? `[data-row="${on}"]` : '#ok');
    if (on) $('#log').scrollIntoView({ block: 'nearest' });
  }

  /* ---- the boxes. Each one says how it is, and which are fine is for the player to decide ---- */
  const lamp_ = (on, s) => `<i class="lamp${on ? ' on' : ''}" aria-hidden="true"></i>${s}`;
  function box(id, title, rows, tip, detail, pic) {
    show(
      `${head(title)}<dl class="facts">${rows.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl><p class="tip">${tip}</p>${SAVED(id)}${more(detail)}${OK()}`,
    );
    pic ? pic() : gearPic(id, 0.9, 46);
    $('#ok').onclick = shut;
  }
  const taken = () => (broken('ticket') ? 10 : 4),
    LOOKS_ = {
      mini() {
        learn('mini');
        const on = !touch();
        box(
          'mini',
          'Small switch',
          [
            ['Power', lamp_(on, on ? 'On' : 'Off')],
            ['Link lights', lamp_(on, on ? 'On' : 'Every one is off')],
          ],
          on
            ? 'It joins the laptop to the big switch.'
            : 'It joins the laptop to the big switch. Its own plug is lying on the floor.',
        );
      },
      plates() {
        const dark = touch() && !wifi();
        if (!S.cured?.length) learn('plates');
        box(
          'plates',
          'Switch',
          [
            ['Power', lamp_(1, 'On')],
            [
              'Link lights',
              dark
                ? lamp_(0, `One is off: the ${S.c.touch === 'mini' ? 'small switch’s' : 'laptop’s'}`)
                : lamp_(1, 'All on'),
            ],
          ],
          'Nearly every cable on the ship plugs in here. It has power, and the messages are moving.',
        );
      },
      router() {
        show(
          `${head('Router')}<p>Its lights are on, and packets are going through.</p><div class="picks nets lines"><button data-set="door"><span>Door to the outside</span></button><button data-set="list"><span>Label list</span></button><button data-set="time"><span>Ticket time</span></button></div><p class="tip" id="log" aria-live="polite">Three settings. Press one to look.</p>${OK()}`,
        );
        devIcon($('#pic'), 'router');
        $('#ok').onclick = shut;
        const say_ = {
          door: () => (
            learn('fire'),
            'The <b>firewall</b> lets in answers to us, and nothing else. That is how it should be.'
          ),
          list: () => (
            broken('labels') ? learn('list') : learn('listok'),
            `${['tv', 'console', 'fridge'].map((d) => `${cap(DEV[d].name)}: .${S.c.addr[d]}`).join('. ')}. Earth: ${broken('labels') ? `<b>.${S.c.was}</b>` : 'outside, down the line'}.`
          ),
          time: () => (
            broken('ticket') ? learn('log') : learn('logok'),
            broken('ticket')
              ? 'Each ticket lasts <b>forever</b>. Tickets taken: 10 of 10.'
              : `Each ticket lasts one day. Tickets taken: ${taken()} of 10.`
          ),
        };
        panel.querySelectorAll('[data-set]').forEach(
          (b) =>
            (b.onclick = () => {
              sfx.key();
              $('#log').innerHTML = say_[b.dataset.set]();
              $('#log').scrollIntoView({ block: 'nearest' });
            }),
        );
        choices('[data-set], #ok');
        keysFor('#ok');
      },
      book() {
        broken('ticket') ? learn('log') : learn('logok');
        const rows = [
          ...IDS.filter((d) => d !== 'laptop').map((d) => [S.c.addr[d], cap(The(d))]),
          ...extras()
            .filter(([, m]) => m.gone)
            .map(([, m]) => [m.n, `A ${m.name}, gone home`]),
          ...(touch() || bad('ticket') || bad('taken') ? [] : [[own(), 'The field laptop']]),
        ].sort((a, b) => a[0] - b[0]);
        show(
          `${head('Lease log')}<dl class="facts"><dt>Tickets taken</dt><dd>${taken()} of 10</dd><dt>Each one lasts</dt><dd>${broken('ticket') ? 'Forever' : 'One day'}</dd></dl><ul class="tix">${rows.map(([n, s]) => `<li><span class="num">.${n}</span><span>${s}</span></li>`).join('')}</ul>${more('A number that somebody typed in by hand is not in here.')}${OK()}`,
          { wide: 1 },
        );
        gearPic('book', 0.95, 48);
        $('#ok').onclick = shut;
      },
      ap() {
        const far = S.apAt === 'far';
        if (far) learn('far');
        else learn('ap');
        box(
          'ap',
          'Wi-Fi access point',
          [
            ['Lights', lamp_(1, 'On')],
            ['Where', far ? 'High up in the server bay' : 'On the cargo bay wall'],
            ['Password', 'Three words, and nobody has guessed it'],
          ],
          far
            ? 'Somebody hung it up here to paint the cargo bay wall, and it never went back.'
            : 'Pip and the killbots are on its radio.',
          'It joins the Wi-Fi to the cables. Steel walls soak up the radio, so it matters where it hangs.',
          () => gearPic('ap', 0.95, 44),
        );
      },
      modem() {
        learn('modem');
        box(
          'modem',
          'Modem',
          [
            ['Power', lamp_(1, 'On')],
            ['Line outside', lamp_(1, 'On')],
            ['Ship side', lamp_(1, 'On')],
          ],
          'It is passing everything on, both ways.',
          '',
          () => gearPic('modem', 1.05, 46),
        );
      },
      power() {
        box(
          'power',
          'Power computer',
          [
            ['Says', S.unlit ? 'Lights: off. Keep them off' : 'Up to date'],
            ['Joined by', 'Cable, to the hub'],
          ],
          S.unlit
            ? 'Null’s virus is in here, and it tells the lights to stay off. The update from Earth will throw it out. Only the laptop can give it that.'
            : 'The virus is gone.',
          S.unlit && 'The breaker is on, and every plug has power. So the network still runs. Only the lights are off.',
          () =>
            icon($('#pic'), (g, w, h) => {
              g.translate(w / 2, h / 2 + 62 * (w / 112));
              g.scale((1.4 * w) / 112, (1.4 * w) / 112);
              GEAR.power(g, 1);
            }),
        );
      },
    };

  /* ---- the repairs ---- */
  function fix(d) {
    const pic = () => devIcon($('#pic'), d === 'ap' ? 'ap' : d),
      done = (k) => () => {
        repair(k);
      };
    sprung();
    const FIX = {
      lead: [
        'Mend the cable',
        'It has snapped inside, where nobody could see.',
        [
          [
            'tape',
            'Wrap tape round it',
            'The light blinks once, and goes off again. Tape does not join the wires inside.',
          ],
          ['new', 'Put in a new cable', done('lead'), 1],
          ['long', 'Push it in harder', 'It is in as far as it goes. It is broken in the middle.'],
        ],
      ],
      mini: [
        'Wake the small switch',
        'Its power plug has dropped out.',
        [
          ['cable', 'Give it a new network cable', 'The cables are fine. It has nothing to run on.'],
          ['plug', 'Push its plug back in', done('mini'), 1],
          ['boot', 'Turn the laptop off and on', 'The laptop was never the trouble.'],
        ],
      ],
      ap: [
        'Where should it hang?',
        'It works. It is only in the wrong place.',
        [
          ['bridge', 'On the bridge', 'That is too far from the mess, with too many walls.'],
          ['cargo', 'Back on the cargo bay wall', done('ap'), 1],
          [
            'stay',
            'Leave it, and turn the laptop round',
            'There are four steel walls in the way. Turning it does not help.',
          ],
        ],
      ],
      gate: [
        'Which number is the way out?',
        'Set the default gateway of the laptop.',
        [...new Set([ROUTER, TERM, S.c.was, own()])]
          .filter((n) => typeof n === 'number')
          .sort((a, b) => a - b)
          .map((n) => [
            n,
            ip(n),
            n === ROUTER
              ? done('gate')
              : n === own()
                ? 'That is the laptop itself. It would be talking to itself!'
                : `${lives(n) ? `That is ${lives(n)}. It` : 'Nobody has that number. It'} is not the way out.`,
            n === ROUTER,
          ]),
      ],
      labels: [
        'Where is Earth?',
        'Put the right thing beside Earth in the label list.',
        [
          ['was', `.${S.c.was}`, `That is what it says now. ${cap(lives(S.c.was) || 'nobody')} is not Earth.`],
          ['vega', `.${VEGA}`, 'That is Vega. Vega is clever, and is not a planet.'],
          ['out', 'Outside, down the line', done('labels'), 1],
        ],
      ],
      ticket: [
        'How long should a ticket last?',
        'Then the old ones come back, and the laptop can have one.',
        Object.entries(TIMES).map(([k, s]) => [
          k,
          s,
          k === 'day'
            ? done('ticket')
            : k === 'forever'
              ? 'That is how it is now. They never come back!'
              : 'Everybody would be asking for a new one, all day long.',
          k === 'day',
        ]),
      ],
      taken: [
        'What number should it have?',
        `${cap(lives(S.c.was) || 'somebody else')} had .${S.c.was} first.`,
        [
          [
            'hand',
            'Type in another number',
            'The router would not know about it, and could give it to somebody else tomorrow.',
          ],
          ['ask', 'Let the router give it one', done('taken'), 1],
          ['take', `Keep .${S.c.was}`, 'Then two devices have one number, and the packets go missing.'],
        ],
      ],
    };
    tryOne(...FIX[d], { must: 1, pic });
  }
  function repair(d) {
    sfx.up();
    if (d === S.c.touch) {
      S.off = {};
      if (d === 'ap') {
        S.apAt = 'home';
        STUFF.ap = ORIGIN.ap;
        lay(MISSIONS.lights.cables(), MISSIONS.lights.via());
      }
    }
    const left = cured();
    if (d === 'ticket') {
      // the visitors went home long ago, so their tickets come back
      S.c.addr.laptop = S.c.more.v0.n;
      S.c.more = {};
    }
    if (d === 'taken') S.c.addr.laptop = S.c.spare;
    S.had = S.clues.length;
    canClose = true;
    after = () => {
      if (!left) return msg('juno', 'It can reach Earth! Now fetch that update.');
      msg('juno', 'So that was broken, and now it is mended. Does it work?');
      taunt('that one was me too. obviously.');
    };
    shut();
    list();
  }

  /* ---- the end. It is won as soon as the update is asked for, and then there is a lot to watch ---- */
  function fetch_() {
    bank();
    shut();
    ending();
  }
  const LAST = 'ok. that was good. who taught you?',
    once = (id, text) => S.chat.some((m) => m.text === text) || msg(id, text);
  let busy = null; // the game whose ending is on
  function ending() {
    const mine = (busy = S),
      then = (f, ms) => setTimeout(() => S === mine && f(), still ? Math.min(ms, 700) : ms),
      pc = STUFF.power,
      lap = [STUFF.laptop.x, STUFF.laptop.y - 50],
      hop = aerial(),
      up = wifi() ? [lap] : rev(run('laptop'));
    S.cleared = 0;
    S.bright = [];
    S.unlit = true;
    mode = 'watch';
    /* 1. down the line from Earth, to the laptop */
    follow(
      [...SKY, ...WAN, ...MR, ...UP, ...run(wifi() ? 'ap' : 'laptop'), ...(wifi() ? [lap] : [])],
      () => then(give, 700),
      { speed: 1150, size: 1.6, tail: wifi() ? 1 : 0 },
    );
    /* 2. from the laptop to the power computer, through the hub */
    function give() {
      follow([...up, ...(wifi() ? [hop, ...rev(run('ap'))] : []), ...run('power')], () => then(speak, 600), {
        speed: 1000,
        size: 1.6,
        radio: wifi() ? 1 : 0,
      });
    }
    function speak() {
      settle();
      focus = { x: pc.x + 90 + chatPad() / 2 / sc, y: pc.y }; // with what it says clear of the chat window
      S.words = LAST;
      sfx.glitch();
      once('null', LAST);
      then(clean, 3400);
    }
    function clean() {
      S.words = 'Up to date';
      S.cleared = 1;
      sfx.up();
      then(() => room(0), 1300);
    }
    /* 3. the lights, one room after another, from that corner of the ship to the bridge */
    function room(i) {
      const name = BACK[i];
      if (!name) return then(seat, 900);
      S.words = '';
      S.bright.push(...name);
      const q = ROOMS.find((r) => r.n === name[0]);
      focus = { x: q.x + q.w / 2, y: q.y + q.h / 2 };
      tone([392, 440, 494, 587, 659, 784, 880, 988, 1175][i], 0.6, 0, 'triangle', 0.14);
      then(() => room(i + 1), 620);
    }
    /* 4. the captain's chair */
    function seat() {
      S.unlit = false;
      Object.assign(STUFF.juno, { x: 1790, y: 740 });
      S.x = 1920;
      S.y = 706;
      dir = 1;
      pet = { x: 1980, y: 600 };
      cam.x = still ? 1860 : cam.x;
      say('juno', 'Go on, then.', 'Sit in it.');
      then(() => {
        settle();
        busy = null;
        finish('chair');
      }, 3000);
    }
  }
  const BACK = [
    ['Engineering'],
    ['Main deck'],
    ['Rec deck'],
    ['Server bay', 'Passage up'],
    ['Operations bay'],
    ['Bunk room'],
    ['Mess', 'Passage down'],
    ['Cargo bay', 'Airlock', 'Shuttle dock'],
    ['Bridge'],
  ];

  /* from the laptop, the ship has answered and Earth has not */
  function reached() {
    if (S.got.ship && S.got.earth)
      return learn('ship') ? ['g', 'The ship answers, and Earth does not. Pip saved that.'] : undefined;
  }
  const wrongEarth = () => [
    ['', `earth is written down as ${ip(S.c.was)}`],
    ['', `${ip(S.c.was)}: reply, 3 ms`],
    ['e', `That is not Earth. That is ${lives(S.c.was)}.`],
  ];

  MISSIONS.lights = {
    name: 'Lights Out',
    line: 'Everything at once.',
    words: [],
    remind: ['light', 'swap', 'ping', 'arp', 'lease', 'gate', 'firewall'],
    get hacked() {
      return S?.mission === 'lights' && !!S.cured?.length && !S.cleared; // the first one is bad luck, whatever Null says
    },
    state() {
      const again = record(me(), 'lights').plays > 0,
        touch_ = again ? pick(['lead', 'mini', 'ap']) : 'lead',
        set = again ? pick(['gate', 'labels', 'ticket', 'taken']) : 'gate';
      return { x: 1200, y: 722, dir: -1, unlit: true, bright: [], got: {}, ...deal(touch_, set, again), tasks: {} };
    },
    cables: () => ({
      ...(S.apAt === 'far'
        ? {
            ap: [outlet(0), [892, -78], [FAR[0], -78], [FAR[0], -103]],
            // the ones it goes in front of move along by one socket. The access point's own old socket is free then, so there is room
            server: [outlet(1), [908, -55], [690, -55], [690, -103]],
            book: [outlet(2), [924, -30], [ORIGIN.book.x, -30], [ORIGIN.book.x, -103]],
            tv: [outlet(3), [940, 50], [230, 50], [230, 150]],
            hub: [outlet(4), [956, 498], [-10, 498]],
          }
        : {}),
      ...(wifi() ? { laptop: null } : {}),
      ...(S.c.touch === 'mini'
        ? {
            trunk: [outlet(8), [1020, 34], [MINI[0] + MINI_SOCK.trunk, 34], [MINI[0] + MINI_SOCK.trunk, MINI[1] - 24]],
            laptop: [
              [MINI[0] + MINI_SOCK.laptop, MINI[1] + 5],
              [MINI[0] + MINI_SOCK.laptop, MINI[1] + 40],
              [ORIGIN.laptop.x, MINI[1] + 40],
              [ORIGIN.laptop.x, ORIGIN.laptop.y + 5],
            ],
          }
        : {}),
    }),
    via: () => (S.c.touch === 'mini' ? { laptop: 'trunk' } : {}),
    aired: ['laptop'], // it joins by Wi-Fi when it has no cable
    things: () => ({
      ...(S.c.touch === 'mini'
        ? { mini: { name: 'small switch', x: MINI[0], y: MINI[1], hw: 42, kind: 'spot', solid: true } }
        : {}),
      ...(wifi() ? { laptop: { ...ORIGIN.laptop, x: MESS[0], y: MESS[1], room: 'mess', solid: true } } : {}),
      ...(S.apAt === 'far' ? { ap: { ...ORIGIN.ap, x: FAR[0], y: FAR[1] } } : {}),
    }),
    walls: () => (S.apAt === 'far' ? FAR_WALLS : WALLS),
    grounded: () => S.apAt === 'far' && bars(signal(S.x, S.y)) < 2,
    silent: () => ['laptop'],
    step() {
      if (S.won && !S.fixed && busy !== S) ending(); // the page was loaded again before the end
    },
    /* on top of the dark: the link lights, which still work, and what the power computer says */
    over(g) {
      if (!S.unlit) return;
      for (const d of [
        ...IDS,
        'router',
        'modem',
        'book',
        'scanner',
        'server',
        'helm',
        'engine',
        'power',
        'hub',
        'ap',
        'plates',
        'mini',
      ]) {
        const s = STUFF[d];
        if (!s || !linked(d)) continue;
        const x = s.x + s.hw * 0.7,
          y = s.y - 12;
        C(g, x, y, 11, '#5dff9238', 0);
        led(g, x, y, 10, 8, '#5dff92');
      }
      if (!S.words) return;
      const lines = S.words === LAST ? ['ok. that was good.', 'who taught you?'] : [S.words],
        h = lines.length * 30 + 22,
        { x, y } = STUFF.power,
        hue = S.cleared ? '#5dff92' : '#ff4f8b';
      R(g, x + 46, y - 96 - h / 2, 236, h, 8, '#141b19', 4, hue);
      lines.forEach((s, i) => T(g, s, x + 164, y - 96 - h / 2 + 27 + i * 30, 21, S.cleared ? '#c9ffd6' : '#ffb3cd'));
    },
    open() {
      opening({
        name: 'Who turned out the lights?',
        speaker: 'juno',
        say: 'Null’s <b>virus</b> is in the computer that runs the lights, and it will not let go. Earth has an <b>update</b> that throws it out.',
        problem: 'The lights are out, and the field laptop that could fetch the update is dead.',
        mission: 'Find everything that is wrong, with two pieces of proof for each. There are no hints this time.',
        extra: '<li><b>A virus</b> is a program that copies itself from one computer to another.</li>',
        ok: 'Torch on',
      });
      $('#ok').onclick = () => {
        after = () => taunt('one of these is mine. guess which.');
        shut();
      };
    },
    todo: () => [[!!S.won, 'The laptop is dead. Find out why. All of why.']],
    mark: (id) => mended() && id === 'laptop' && !S.won,
    action: (id) => ({ laptop: 'Use the field laptop', power: 'Look at the power computer' })[id],
    use(id) {
      if (S.won) return true;
      if (id === 'laptop') laptopPanel();
      else if (LOOKS_[id]) LOOKS_[id]();
      else {
        if (['crumb', 'latch', 'beacon', 'spool', 'ledger'].includes(id)) learn(id);
        return false;
      }
      return true;
    },
    crew: () => ({
      juno: mended()
        ? 'Now fetch that update, before I walk into another wall.'
        : S.cured?.length
          ? 'One down. And it still cannot fetch my update. So what else is wrong?'
          : 'I cannot see my own hands. Get that laptop working. Two pieces of proof.',
      crumb: 'It was NOT me. I was asleep. It was dark.',
      latch: 'It is the firewall. I have a feeling about it.',
      ledger: 'My log does not need lights. Nobody has asked it for anything since they went out.',
      spool: 'I have spares of everything, and a torch. Help yourself!',
      beacon: {
        lead: 'A shelf came down in the operations bay just now. I heard a crunch.',
        mini: 'Somebody tripped in the operations bay when it went dark. Nobody is hurt.',
        ap: 'They have been painting the cargo bay wall. It smells lovely.',
      }[S.c.touch],
      core: 'I am keeping everything else running. This one is yours.',
    }),
    about(id, from) {
      if (id === 'core') return { status: 'I am keeping everything else running. This one is yours.' };
      if (id === 'scanner')
        return {
          tip: from ? 'This is the field laptop. Who can it reach?' : 'The terminal has a cable, and it works.',
        };
      return {};
    },
    /* the killbots cannot hear an access point that has been moved to the other end of the ship */
    quiet: (n, from) =>
      (S.apAt === 'far' && n > 100 && n < 106) || (!!from && (touch() || bad('ticket') || bad('taken'))),
    pinged(n, w, from) {
      if (w.length > 1) return learn('clash') ? ['g', 'Two devices answer to that number. Pip saved that.'] : undefined;
      if (!from) return;
      if (touch()) return ['e', 'Nothing gets out of this laptop at all.'];
      if (bad('ticket')) return ['e', 'This laptop has no number, so nobody can answer it.'];
      if (bad('taken')) return ['e', 'The answers are going to somebody else.'];
      if (w.length && n !== own()) {
        S.got.ship = 1;
        return reached();
      }
    },
    scanned() {
      if (bad('taken') && learn('clash')) return ['g', 'Two devices answer to one number. Pip saved that.'];
    },
    earth(from) {
      if (broken('labels') && !(from && touch())) {
        if (from) S.got.earth = 1;
        const line = from && reached();
        return [...wrongEarth(), ...(line ? [line] : [])];
      }
      if (!from) return void learn('term');
      if (mended()) return;
      const why = touch()
        ? 'Nothing gets out of this laptop at all.'
        : bad('ticket')
          ? 'This laptop has no number, so nobody can answer it.'
          : bad('taken')
            ? 'The answers are going to somebody else.'
            : 'Nothing came back.';
      if (bad('gate')) S.got.earth = 1;
      const line = reached();
      return [...Array(3).fill(['e', 'earth: timed out']), ['e', why], ...(line ? [line] : [])];
    },
    clue(id) {
      return {
        dark: 'Laptop: its link light is off.',
        bars: 'Laptop: no Wi-Fi signal, in the mess.',
        swap: 'With a new cable, and nothing else changed, the laptop’s link light came on.',
        same: 'With a new cable, the laptop’s link light stayed off.',
        socket: 'With another socket, the laptop’s link light stayed off.',
        boot: 'The laptop was turned off and on. It made no difference.',
        mini: 'Small switch: no lights at all. Its plug is on the floor.',
        far: 'Access point: working, high up in the server bay.',
        near: 'Close to the access point, the laptop joins the Wi-Fi.',
        ap: 'Access point: working, on the cargo bay wall.',
        plates: wifi()
          ? 'Switch: every link light is on.'
          : `Switch: every link light is on but one, ${S.c.touch === 'mini' ? 'the small switch’s' : 'the laptop’s'}.`,
        modem: 'Modem: all its lights are on.',
        fire: 'Firewall: answers to us, and nothing else.',
        ship: 'From the laptop: the ship answers. Earth does not.',
        way: `Way out: the terminal says .1. The laptop says .${S.c.was}.`,
        term: 'From the terminal: Earth answers.',
        list: `Label list: Earth is written down as .${S.c.was}. That is ${lives(S.c.was)}.`,
        listok: 'Label list: every line is right.',
        log: 'Lease log: all ten tickets are taken, and they last forever.',
        logok: 'Lease log: four tickets taken, and they last one day.',
        none: 'Laptop: no IP address. The router gave it none.',
        clash: `Two devices answer to .${S.c.was}.`,
        hand: `Laptop: .${S.c.was} was typed in by hand. The router gave that number to ${lives(S.c.was)}.`,
        crumb: 'Crumb: was asleep.',
        latch: 'Latch: has a feeling about the firewall.',
        spool: 'Spool: has spares of everything.',
        ledger: 'Ledger: nobody has asked for a ticket since it went dark.',
        beacon: {
          lead: 'Beacon: a shelf came down in the operations bay.',
          mini: 'Beacon: somebody tripped in the operations bay.',
          ap: 'Beacon: the cargo bay wall has been painted.',
        }[S.c.touch],
      }[id];
    },
    debrief: {
      get ask() {
        return S.cured?.length ? 'What else is wrong?' : 'Why is the laptop dead?';
      },
      names: NAMES,
      suspects: () =>
        [
          !wifi() && 'lead',
          S.c.touch === 'mini' && 'mini',
          'laptop',
          'plates',
          'ap',
          'router',
          'modem',
          'relay',
          'gate',
          'labels',
          'ticket',
          'taken',
          'fire',
          'pass',
        ].filter((d) => d && !S.cured?.includes(d)),
      need: () => {
        if (S.proved) return [];
        if (mended()) return ['fetch the update, with the laptop'];
        const ready_ = culprits().some((d) => PROOF[d].filter((c) => S.clues.includes(c)).length > 1),
          since = S.clues.length - (S.had || 0);
        return ready_ || since > 1 ? [] : ['find two clues'];
      },
      problem: () =>
        S.cured?.length
          ? 'The laptop is joined to the ship, and it still cannot fetch the update.'
          : 'The laptop cannot reach anything.',
      alibi: (d) =>
        ({
          lead: 'You can put a new one in, and nothing changes.',
          laptop: 'I am awake, and my battery is full. I do what my settings say.',
          plates: 'Every other light on me is on. I can only pass on what reaches me.',
          ap: 'I am where I belong, and the killbots hear me perfectly.',
          router: 'I am doing just what I have been told. Look at what I have been told.',
          modem: 'All my lights are on. Nothing is stuck in me.',
          relay: 'Earth is sending. I can hear it from here.',
          gate: 'I say .1, and that is the router.',
          labels: 'Read me again. Every line is right.',
          ticket: 'One day each, and there are plenty left.',
          taken: 'Nobody else has that number.',
          fire: 'I let in answers to us, and nothing else. An update you ask for is an answer.',
          pass: 'Three random words. Nobody has guessed them, and nobody has changed them.',
        })[d] || 'It was not me.',
      weak(p, d) {
        if (proves(p, d)) return '';
        const fit_ = p.filter((c) => PROOF[d].includes(c)).length,
          old = S.cured?.some((c) => p.some((x) => PROOF[c].includes(x)));
        if (old) return 'That is about the one you have mended. What is wrong now?';
        return fit_
          ? 'One of those fits. The other is about something else.'
          : 'Both may be true. Neither of them points at that.';
      },
      solved: (d) =>
        ({
          lead: 'The cable has snapped inside. Nobody did it: a shelf fell on it in the dark. Null only says so.',
          mini: 'Its plug came out in the dark, so it has no power. That is bad luck. Null only says so.',
          ap: 'It was hung up there to paint a wall. That is not Null, whatever Null says. But the walls in between stop the radio.',
          gate: `The way out should be .1, the router. This says .${S.c.was}, so nothing for Earth ever leaves. That did not break. Somebody changed it: Null!`,
          labels: `Earth is written down as .${S.c.was}. So the laptop asks ${lives(S.c.was)} for the update. That did not break. Somebody changed it: Null!`,
          ticket:
            'Null set the tickets to last forever. Visitors took them home, and there was none left for the laptop.',
          taken: `Null typed in .${S.c.was} by hand. Two devices have one number, so the answers go astray.`,
        })[d],
      more: (d) =>
        d === S.c.touch
          ? 'If something is broken, it is probably bad luck. Mend it, and then test again. There may be something else behind it.'
          : 'You could not have seen this one before. While the laptop was cut off, nothing about its settings made any difference.',
      fix,
    },
    card: () => ({
      badge: 'Lights on',
      learned:
        'Find the nearest thing that still works, and test one step at a time from there. When you mend something, <b>test again</b>. There may be something else behind it.',
      own: 'Real networks often have two faults at once, so always test again after a fix.',
      more: [
        'A real ship would not let a computer keep the lights off. There would be a way to turn them on by hand.',
        'The first fault hid the second. The laptop’s settings could not matter until it was joined to the ship. When one mend is not enough, it does not mean that the mend was wrong.',
      ],
      home: 'Next time something at home stops working, do not guess. Find the nearest thing that still works, and test one step at a time from there.',
      by: 'null',
      last: LAST,
    }),
  };

  /* the numbers on board, with these two faults in them */
  function deal(a, b, again) {
    const c = healthy(),
      more_ = {};
    if (!again) c.addr = { tv: 12, console: 20, laptop: 17, fridge: 23 };
    if (b === 'ticket') {
      const n = mix(TICKETS.slice());
      c.addr = { tv: n[0], console: n[1], fridge: n[2], laptop: null };
      ['phone', 'watch', 'camera', 'speaker', 'e-reader', 'phone', 'handheld game'].forEach(
        (s, i) => (more_['v' + i] = { name: `visitor’s ${s}`, n: n[3 + i], mac: `02:56:00:00:00:1${i}`, gone: 1 }),
      );
    }
    const there = Object.values(c.addr).filter(Boolean),
      spare = Array.from({ length: 20 }, (_, i) => i + 10).find((n) => !there.includes(n)),
      dev = pick(WIRED),
      was = {
        gate: again ? pick([VEGA, spare, c.addr[dev]]) : VEGA,
        labels: c.addr[dev],
        taken: c.addr[dev],
        ticket: 0,
      }[b];
    if (b === 'taken') c.addr.laptop = was;
    c.street = [ROUTER, VEGA, POWER, ...new Set([...Object.values(c.addr).filter(Boolean), spare])].sort(
      (x, y) => x - y,
    );
    return {
      c: { ...c, more: more_, culprit: [a, b], touch: a, set: b, was, spare },
      off: { laptop: 1, ...(a === 'mini' ? { mini: 1 } : {}) },
      apAt: a === 'ap' ? 'far' : 'home',
    };
  }
}
