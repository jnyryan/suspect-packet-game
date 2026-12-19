/* ---------- mission: The Way Out. One device can reach everybody on board and cannot reach Earth. Its default gateway, the setting that
   says which number is the way out, points at the wrong one. Put its settings beside the terminal's, and find the difference that matters ---------- */
{
  /* S.c.who: the device with the wrong setting. S.gate: what its way out is set to, and S.c.was what it was at the start. S.got: the
     numbers that have answered it, and 'earth' once Earth has not. S.cards: whose settings have been looked at. S.diff: the
     differences found so far. S.sent: the message at the end is on its way */
  const ROUTER = 1,
    VEGA = 3,
    who = () => S.c.who,
    name = () => DEV[who()].name,
    own = () => S.c.addr[who()],
    at = () => ({
      name: name(),
      n: own(),
      cmds: ['ping', 'help'],
      desk: [['sets', 'Settings', () => (sprung(), settings('dev'))]],
    }),
    /* who lives at a number, or nothing if nobody does */
    lives = (n) =>
      n === VEGA
        ? 'Vega'
        : n === TERM
          ? 'the terminal'
          : n === ROUTER
            ? 'the router'
            : IDS.filter((d) => S.c.addr[d] === n).map(The)[0],
    dev = (n) => IDS.find((d) => S.c.addr[d] === n);

  /* ---- drawings ---- */
  /* the setting, as a suspect: a door with a sign over it */
  GEAR.gate = (g, t, o) => {
    R(g, -44, -96, 88, 94, 6, '#4c5952');
    R(g, -32, -84, 64, 82, 4, '#f5a92f');
    C(g, 22, -30, 4.5, '#1a1405', 0);
    R(g, -40, -122, 80, 24, 5, '#1f5a3a', 3.5);
    P(g, 'M-24 -110H18M6 -118L20 -110L6 -102', null, 5, '#eafff0');
    if (o.face) face(g, 0, -62, t, o.face);
  };
  GEAR.gate.fit = [140, 62];
  /* its cable: a coil with a plug on the end */
  GEAR.lead = (g, t, o) => {
    for (const r of [44, 34]) {
      C(g, 0, -52, r, null, 12);
      C(g, 0, -52, r, null, 6.5, '#8fb35a');
    }
    P(g, 'M34 -24Q52 -6 30 -4H14', null, 12);
    P(g, 'M34 -24Q52 -6 30 -4H14', null, 6.5, '#8fb35a');
    R(g, -14, -16, 32, 18, 3, '#dfe9dd', 3.5);
    if (o.face) face(g, 0, -56, t, o.face);
  };
  GEAR.lead.fit = [130, 50];

  /* ---- the device: call from it, or look at its settings ---- */
  function device() {
    show(
      `${head(cap(name()))}<dl class="facts">${fact('Says', S.gate === ROUTER ? 'Joined to Earth' : 'No way to Earth')}${fact('Joined by', 'Cable')}${fact('IP address', ipH(own()), '', 'num')}</dl><p class="tip">${
        S.tasks.reach
          ? 'The ship answers it, and Earth does not. What is different about it?'
          : 'You can use ping from here, as you can on the terminal. Who answers?'
      }</p><div class="row">${btn('call', 'Use ping from here', 1)}${btn('sets', 'Settings')}${btn('ok', 'Close<kbd>E</kbd>')}${READ()}</div>`,
    );
    devIcon($('#pic'), who());
    $('#ok').onclick = shut;
    $('#call').onclick = () => {
      sprung();
      term(at());
    };
    $('#sets').onclick = () => {
      sprung();
      settings('dev');
    };
    choices('#call, #sets, #ok');
    keysFor('#call');
  }

  /* ---- the settings of one of the two. Once both have been seen, they are side by side ---- */
  const ROWS = {
    name: ['Name', () => cap(name()), () => 'Terminal'],
    join: ['Joined by', () => 'Cable', () => 'Cable'],
    addr: ['IP address', () => '.' + own(), () => '.' + TERM],
    out: ['Way out', () => '.' + S.gate, () => '.' + ROUTER],
  };
  const DIFFERENT = ['name', 'addr', 'out'];
  function settings(k) {
    S.cards[k] = 1;
    if (S.cards.dev && S.cards.term) return versus();
    const i = k === 'dev' ? 1 : 2;
    show(
      `${head(`${k === 'dev' ? cap(name()) : 'Terminal'}: settings`)}<dl class="facts">${Object.values(ROWS)
        .map((r) => `<dt>${r[0]}</dt><dd>${r[i]()}</dd>`)
        .join('')}</dl><p class="tip">${
        k === 'dev'
          ? 'Is one of these wrong? It is hard to tell by looking. Find a device that does reach Earth, and compare.'
          : `The terminal reaches Earth. Now look at the settings of ${The(who())}, and compare.`
      }</p>${OK()}`,
    );
    k === 'dev' ? devIcon($('#pic'), who()) : gearPic('scanner', 0.85, 46);
    $('#ok').onclick = shut;
    keysFor('#ok');
  }
  function versus(note, cls = '', on) {
    const all = DIFFERENT.every((k) => S.diff.includes(k)),
      found = S.tasks.odd;
    show(
      `<h2 style="padding-right:54px">Side by side</h2><div class="versus"><div class="vh" aria-hidden="true"><span></span><b>${cap(name())}</b><b>Terminal</b></div>${Object.entries(
        ROWS,
      )
        .map(
          ([k, [label, a, b]]) =>
            `<button data-row="${k}" class="${found && k === 'out' ? 'odd' : S.diff.includes(k) ? 'seen' : ''}" aria-label="${label}. ${cap(name())}: ${a()}. Terminal: ${b()}.${S.diff.includes(k) ? ' Different' : ''}"><span>${label}</span><b>${a()}</b><b>${b()}</b></button>`,
        )
        .join('')}</div><p class="tip ${cls}" id="log" aria-live="polite">${
        note ||
        (found
          ? told()
          : all
            ? ASK_2
            : `The terminal reaches Earth. ${cap(The(who()))} does not. Press every line that is different.`)
      }</p>${SAVED('odd')}${more(
        found &&
          'Anything for somebody on board goes straight to them, so this setting makes no difference. It only matters for what is outside.',
      )}${found ? OK() : `<div class="row">${btn('ok', 'Close<kbd>E</kbd>')}${READ()}</div>`}`,
    );
    $('#ok').onclick = shut;
    panel.querySelectorAll('[data-row]').forEach((b) => (b.onclick = () => press(b.dataset.row)));
    choices('[data-row], #ok');
    keysFor(on ? `[data-row="${on}"]` : found ? '#ok' : undefined);
    if (note || found) $('#log').scrollIntoView({ block: 'nearest' });
  }
  const ASK_2 = 'Three lines are different. Two of them are meant to be. Which one should be the same?',
    told = () =>
      `The real name for this is the <b>default gateway</b>. ${
        record(me(), 'welcome').plays
          ? 'You met a gateway on the shuttle. This setting says where ours is.'
          : 'A gateway is the way out of a network. This setting says where ours is.'
      } It should be .1, the router. This one says .${S.gate}!`;
  function press(k) {
    if (S.tasks.odd) return;
    const all = DIFFERENT.every((q) => S.diff.includes(q));
    if (!all) {
      if (!DIFFERENT.includes(k)) {
        sfx.no();
        return versus('Those two are the same. Look for the lines that are not.', 'bad', k);
      }
      sfx.key();
      if (!S.diff.includes(k)) S.diff.push(k);
      const left = DIFFERENT.length - S.diff.length;
      if (!left) sprung(); // the same buttons mean something else now
      return versus(left ? `Different! There ${left === 1 ? 'is one more' : 'are two more'}.` : ASK_2, '', k);
    }
    if (k !== 'out') {
      sfx.no();
      return versus(
        {
          name: 'Everybody needs a name of their own. That one is meant to be different.',
          addr: 'No two devices may have the same number. That one is meant to be different.',
          join: 'Those two are the same already.',
        }[k],
        'bad',
        k,
      );
    }
    taskDone('odd'); // now the word can be said
    sfx.alarm();
    after = () => taunt('i didn’t break it. i just moved the door.');
    list();
    sprung();
    versus();
  }

  /* ---- once it is proved: set the way out ---- */
  function fix() {
    const spare = S.c.street.find((n) => !lives(n)),
      opts = [...new Set([ROUTER, S.c.was, own(), TERM, ...(S.again ? [spare, VEGA] : [])])].sort((a, b) => a - b),
      why = (n) =>
        n === S.c.was
          ? `That is what it says now. ${lives(n) ? `${cap(lives(n))} is not the way out.` : 'Nobody has that number.'}`
          : n === own()
            ? `That is ${The(who())} itself. It would be talking to itself!`
            : lives(n)
              ? `That is ${lives(n)}. It would not know what to do with a packet for Earth.`
              : 'Nobody has that number.';
    sprung();
    show(
      `${head('Which number is the way out?')}<p class="tip" id="log" aria-live="polite">Set the default gateway of ${The(who())}.</p><div class="row">${opts.map((n) => `<button class="num" data-gate="${n}">${ip(n)}</button>`).join('')}</div>${READ() ? `<div class="row">${READ()}</div>` : ''}`,
      { close: false },
    );
    devIcon($('#pic'), who(), 'null');
    choices('[data-gate]');
    keysFor();
    panel.querySelectorAll('[data-gate]').forEach(
      (b) =>
        (b.onclick = () => {
          const n = +b.dataset.gate,
            l = $('#log');
          if (n !== ROUTER) {
            sfx.no();
            l.className = 'tip bad';
            l.textContent = why(n);
            return;
          }
          S.gate = ROUTER;
          if (S.wan === false) plugModem(true);
          cured();
          bank(); // nothing is left to do, only to watch
          canClose = true;
          shut();
          send();
        }),
    );
  }
  /* the first packet from it that gets to Earth: to the router this time, and out */
  function send() {
    const top = (c) => [c[0], 170];
    follow(
      [...rev(run(who())), top(run(who())[0]), top(UP[UP.length - 1]), ...rev(UP), ...rev([...SKY, ...WAN, ...MR])],
      () => {
        settle();
        finish(who());
      },
      { n: 'Earth', speed: 1050, lift: 0 },
    );
  }

  MISSIONS.wayout = {
    name: 'The Way Out',
    level: 13,
    line: 'Which door leads outside?',
    words: ['default gateway'],
    remind: ['address', 'packet', 'ping', 'router', 'setting', 'lease'],
    notYet: () => [!S.tasks.odd && 'gate'],
    get hacked() {
      return !!S?.tasks?.odd; // nobody knows it was Null until the setting has been found
    },
    state() {
      const first = !record(me(), 'wayout').plays, // everybody starts with the same one
        dev_ = first ? 'laptop' : pick(['laptop', 'tv', 'fridge']), // the ones with a cable
        c = healthy();
      if (first) {
        c.addr = { tv: 12, console: 20, laptop: 17, fridge: 23 };
        c.street = [12, 17, 20, 23, 28];
      } else
        c.street = c.street
          .filter((n) => Object.values(c.addr).includes(n))
          .concat(c.street.find((n) => !Object.values(c.addr).includes(n)));
      const spare = c.street.find((n) => !Object.values(c.addr).includes(n)),
        kind = first ? 'vega' : pick(['vega', 'device', 'nobody']),
        was = kind === 'vega' ? VEGA : kind === 'nobody' ? spare : c.addr[pick(IDS.filter((d) => d !== dev_))];
      c.street = [ROUTER, VEGA, ...c.street.sort((a, b) => a - b)]; // the buttons beside ping
      return {
        x: 1400,
        y: 372, // in the operations bay, near the terminal
        dir: -1,
        c: { ...c, who: dev_, was, kind, culprit: 'gate' },
        gate: was,
        got: {},
        cards: {},
        diff: [],
        tasks: { reach: false, odd: false },
      };
    },
    places: { crumb: [1290, -10] },
    silent: () => [who()], // nothing from Earth may be seen arriving at it
    step() {
      if (S.won && !S.fixed) send(); // the page was loaded again while the last message was on its way
    },
    open() {
      show(
        `${head('No way to Earth')}<p class="tip">“${cap(The(who()))} can talk to everybody on board. But it cannot reach Earth, and everything else can. Find out why!”</p><ul class="clues">${CONTROLS}<li><b>Solve it:</b> bring Juno two pieces of proof. From now on, how you find them is up to you.</li></ul>${START('Let’s go')}`,
        { play: 1 },
      );
      botIcon($('#pic'), 'juno');
      $('#ok').onclick = shut;
    },
    todo: () => [
      [S.tasks.reach, `Find out what ${The(who())} can reach, and what it cannot`],
      [S.tasks.odd, 'Find out what is different about it'],
      [S.fixed, 'Prove it to Juno'],
    ],
    mark: (id) => (id === who() ? !S.seen[id] : false),
    action: (id) => (id === who() ? `Use ${The(id)}` : undefined),
    use(id) {
      if (id === who()) device();
      else {
        if (id === 'crumb') learn('crumb');
        if (id === 'spool') learn('spool');
        if (id === 'ledger') learn('ledger');
        if (id === 'latch' && S.again) learn('latch');
        if (id === 'core' && S.gate !== ROUTER) learn('post');
        if (id === 'modem') learn('modem');
        return false;
      }
      return true;
    },
    desk: [['sets', 'Settings', () => (sprung(), settings('term'))]],
    pinged(n, w, from) {
      if (!from || !w.length || n === own()) return;
      S.got[n] = 1;
      return reached();
    },
    earth(from) {
      if (!from) {
        if (S.wan !== false) learn('term');
        return;
      }
      if (S.wan === false) return [['e', 'earth: no reply. The modem is unplugged, so nobody can reach Earth now.']];
      S.got.earth = 1;
      const line = reached();
      return [...Array(3).fill(['e', 'earth: timed out']), ['e', 'Nothing came back.'], ...(line ? [line] : [])];
    },
    crew: () => ({
      juno: `Everything on board reaches Earth, except ${The(who())}. Find out why. Two pieces of proof.`,
      ledger: `${cap(The(who()))} has a good ticket, .${own()}. It is in my log, and nobody else has it.`,
      crumb: 'I unplugged the modem last night. For one second! I put it straight back. It was NOT me.',
      spool: `I gave ${The(who())} a brand new cable this morning. It made no difference.`,
      latch: S.again
        ? `${cap(The(who()))} got a new number yesterday. The very same day! I say the number is bad.`
        : `${cap(The(who()))} talks to everybody on board. Very chatty. I am watching it.`,
      beacon: 'The dish is fine. I talked to Earth this morning, from the terminal.',
      core: {
        vega: 'Somebody keeps handing me packets for Earth. I am not the post office.',
        device: `${cap(lives(S.c.was) || 'nobody')} keeps getting packets for Earth. It is not the post office.`,
        nobody: `Somebody keeps asking for .${S.c.was}. Nobody has that number.`,
      }[S.c.kind],
    }),
    about(id, from) {
      if (id === 'core') return { status: `Every part works. Even so, ${The(who())} cannot reach Earth.` };
      if (id === 'scanner')
        return {
          tip: from
            ? S.tasks.reach
              ? 'The ship answers, and Earth does not. What is different about this one?'
              : 'Who answers from here? Try the ship, and try Earth.'
            : S.tasks.odd
              ? 'You know what is different. Take your proof to Juno.'
              : `This terminal is working. What can ${The(who())} not do that this can?`,
        };
      if (id === dev(S.c.was) && S.gate !== ROUTER)
        return {
          status: 'Getting packets for Earth',
          tip: 'It did not ask for them, and it throws them away. It is not the way out.',
        };
      if (id === 'router') return { tip: `Nothing for Earth has come from ${The(who())} today.` };
      return {};
    },
    clue(id) {
      const n = S.c.was;
      return {
        reach: `From ${The(who())}: the ship answers. Earth does not.`,
        odd: `Way out: the terminal says .1. ${cap(The(who()))} says .${n}.`,
        term: 'From the terminal: Earth answers.',
        post: {
          vega: 'Vega: somebody keeps sending it packets for Earth.',
          device: `Vega: ${lives(n)} keeps getting packets for Earth.`,
          nobody: `Vega: somebody keeps asking for .${n}, which nobody has.`,
        }[S.c.kind],
        crumb: 'Crumb: unplugged the modem last night, and put it back.',
        modem: 'Modem: online.',
        router: 'Router: lights normal, cables secure, other devices work through it.',
        spool: `Spool: a new cable for ${The(who())} made no difference.`,
        ledger: `Lease log: .${own()} is ${The(who())}, and nobody else.`,
        latch: `Latch: ${The(who())} got a new number yesterday.`,
      }[id];
    },
    hints: () =>
      S.tasks.odd
        ? [`Show Juno what ${The(who())} cannot do, and the setting that is different.`]
        : S.tasks.reach
          ? ['The terminal works. Look at the settings of both, and find what is different.']
          : [`Use ping from ${The(who())} itself. Try somebody on board, then try Earth.`],
    debrief: {
      get ask() {
        return `Why can ${The(who())} not reach Earth?`;
      },
      get names() {
        return { lead: `${name()}’s cable`, gate: `${name()}’s gateway setting`, plates: 'switch' };
      },
      suspects: ['lead', 'plates', 'gate', 'router', 'modem'],
      need: () =>
        [
          !S.tasks.reach && `find out what ${The(who())} can reach, and what it cannot`,
          !S.tasks.odd && 'find out what is different about it',
        ].filter(Boolean),
      problem: () => `${cap(The(who()))} can reach the ship, and not Earth.`,
      alibi: (d) =>
        ({
          lead: 'The whole ship answers, and every answer comes along me. Would a broken cable do that?',
          plates: 'I sent every packet to the number it asked for. Nobody asked for the router.',
          router: 'The terminal reaches Earth through me. So does everybody else. This one never brings me anything.',
          modem: 'One second, last night. I have been fine ever since. Ask the terminal.',
        })[d],
      /* one clue for what goes wrong, and the setting */
      weak(p) {
        const what = p.some((x) => x === 'reach' || x === 'post');
        if (what && p.includes('odd')) return '';
        if (p.includes('odd')) return 'So that setting is different. What goes wrong because of it?';
        if (what) return 'That is what goes wrong. Now show me why.';
        return 'That does not tell me why Earth is out of reach. Try another pair.';
      },
      solved: () =>
        `Null changed the default gateway of ${The(who())} to .${S.c.was}. ${
          {
            vega: 'That is Vega. So everything for Earth went to Vega, and Vega is not the way out.',
            device: `That is ${lives(S.c.was)}. So everything for Earth went there, and that is not the way out.`,
            nobody: 'Nobody has that number. So anything for Earth had nowhere to go.',
          }[S.c.kind]
        }`,
      more: () =>
        S.c.kind === 'nobody'
          ? 'Packets for the ship go straight to whoever they are for. Only packets for outside need the gateway.'
          : 'Packets for the ship go straight to whoever they are for. Only packets for outside need the gateway. A computer that is not a router throws away packets that are meant for somebody else.',
      fix,
    },
    card: () => ({
      badge: 'Way finder',
      learned:
        'Anything for outside goes to the <b>default gateway</b> first. That is the number of the way out: the router. If it is wrong, the ship still answers, and Earth does not.',
      own: 'Normally the router tells each device the way out, along with its ticket. So this only goes wrong when it is set by hand.',
      more: [
        'When something works on board but not outside, look at the way out. When nothing works at all, look at the cable or the Wi-Fi first.',
        'A real device has one more setting beside these. It says which numbers count as on board. Everything else goes to the gateway.',
      ],
      home: 'With a parent, find the word “Router” or “Gateway” in a phone’s Wi-Fi settings. What number is it?',
      last: 'one little number. that is all it takes.',
    }),
  };
  /* the ship and Earth have both been called from the device */
  function reached() {
    const ship = Object.keys(S.got).filter((k) => k !== 'earth').length;
    if (S.tasks.reach || !S.got.earth) return;
    if (!ship) return ['', 'Is it only Earth? Try somebody on board.'];
    taskDone('reach');
    return ['g', 'The ship answers, and Earth does not. Pip saved that.'];
  }
}
