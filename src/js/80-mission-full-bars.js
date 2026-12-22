/* ---------- mission: Full Bars, No Internet. The tablet has full bars, and nothing from Earth will load. Put the way to Earth in order,
   test it one hop at a time, near end first, and find the first part that fails. The first time it is the line outside, which nobody
   on board can mend. Nobody did it: Null is blamed, and is innocent ---------- */
{
  /* S.c.fault: the first part of the way that does not work, one of WAY. S.way: how much of the way has been put in order. S.got: what
     each test from the tablet found, by part, true or false. S.film: the film is on its way */
  const WAY = ['mytab', 'ap', 'router', 'modem', 'relay', 'earth'],
    PART = {
      mytab: 'Tablet',
      ap: 'Access point',
      router: 'Router',
      modem: 'Modem',
      relay: 'Line outside',
      earth: 'Earth',
    },
    fault = () => S.c.fault,
    /* whether a part works, and whether a message from the tablet gets as far as it. The only place either is worked out */
    mended = () => (S.fixed || S.won) && fault() !== 'relay', // the line outside is still broken when the film starts
    works = (k) => mended() || k !== fault(),
    gets = (k) => mended() || WAY.indexOf(k) < WAY.indexOf(fault()),
    wired = () => mended() || ['mytab', 'ap'].includes(fault()), // the terminal has a cable: it needs neither of those
    own = () => (works('mytab') ? S.c.tab : null), // the tablet's address
    at = () => ({
      name: 'tablet',
      n: own(),
      cmds: S.again ? ['ping', 'traceroute', 'help'] : ['ping', 'help'],
      desk: [['way', 'The way to Earth', () => (sprung(), journey())]],
    }),
    lights = () => ({
      Power: works('modem'),
      'Ship side': works('modem'),
      Line: works('modem') && works('relay'),
    }),
    lamp = (on) => `<span class="lamp${on ? ' on' : ''}" aria-hidden="true"></span>${on ? 'On' : 'Off'}`;

  /* ---- drawings ---- */
  GEAR.mytab = (g, t, o) => {
    R(g, -44, -92, 88, 68, 9, '#2b3531');
    R(g, -35, -83, 70, 50, 3, '#123a44', 0);
    P(g, 'M-14 -24h28l8 22h-44z', '#4c5952');
    if (o.face) face(g, 0, -58, t, o.face);
    else for (let i = 0; i < 4; i++) R(g, -21 + i * 11, -50 - i * 6, 7, 8 + i * 6, 1, '#6fe3ff', 0);
  };
  GEAR.mytab.fit = [125, 45];
  /* the relay in space that the line outside goes through, with the meteors that hit it */
  GEAR.relay = (g, t, o) => {
    P(g, 'M-50 -70H-22M22 -70H50', null, 5);
    for (const x of [-66, 38]) R(g, x, -86, 28, 34, 2, '#35596e');
    R(g, -22, -92, 44, 46, 7, '#8b9a92');
    P(g, 'M-26 -112Q0 -86 26 -112z', '#c9d3c4');
    P(g, 'M0 -46V-30', null, 5);
    if (fault_() === 'relay')
      for (const [x, y, r] of [
        [-40, -24, 9],
        [34, -108, 7],
        [44, -30, 12],
      ])
        rock(g, x, y, r);
    if (o.face) face(g, 0, -68, t, o.face);
  };
  GEAR.relay.fit = [140, 60];
  const fault_ = () => (S?.mission === 'fullbars' ? S.c.fault : null),
    rock = (g, x, y, r) => {
      C(g, x, y, r, '#6e5a4a', 3);
      C(g, x - r * 0.25, y - r * 0.2, r * 0.28, '#54443a', 0);
    };

  /* ---- the way to Earth: put it in order, then see how far each test got ---- */
  const NEXT = {
    ap: 'The tablet has no cable. What hears its radio first?',
    router: 'Now it goes along a cable. What stands between the ship and the outside?',
    modem: 'It has to leave by the line outside. What turns it into something that line can carry?',
    relay: 'Now it leaves the ship. What does it go along?',
    earth: 'Where does it get to in the end?',
  };
  function order(note, bad, on) {
    const want = WAY[S.way];
    show(
      `<h2 style="padding-right:54px">The way to Earth</h2><div class="tip" id="log" aria-live="polite">${
        note ||
        `What does a message from the tablet go through, on its way to Earth? Press them in order. ${S.way === 1 ? NEXT.ap : ''}`
      }</div><ol class="hops">${WAY.slice(0, S.way)
        .map((k) => `<li><b>${PART[k]}</b></li>`)
        .join('')}</ol><div class="picks spots">${S.c.shown
        .filter((k) => !WAY.slice(0, S.way).includes(k))
        .map((k) => `<button data-hop="${k}">${PART[k]}</button>`)
        .join('')}</div><div class="row">${btn('ok', 'Close<kbd>E</kbd>')}${READ()}</div>`,
    );
    $('#ok').onclick = shut;
    if (bad && on) flag(panel.querySelector(`[data-hop="${on}"]`), false);
    choices('[data-hop], #ok');
    keysFor(on && $(`[data-hop="${on}"]`) ? `[data-hop="${on}"]` : undefined);
    panel.querySelectorAll('[data-hop]').forEach(
      (b) =>
        (b.onclick = () => {
          const k = b.dataset.hop;
          sprung(); // the buttons are about to move, so a second tap must not press another one
          if (k !== want) {
            sfx.no();
            return order(judged(false, NEXT[want]), true, k);
          }
          S.way++;
          sfx.key();
          if (S.way < WAY.length) return order(judged(true, NEXT[WAY[S.way]], 'Yes!'));
          taskDone('order');
          journey();
        }),
    );
  }
  const HOW = {
    mytab: 'Has it got an address?',
    ap: 'Ping .5',
    router: 'Ping .1',
    modem: 'No address. Look at its lights',
    relay: 'The last light on the modem',
    earth: 'Ping Earth',
  };
  function journey() {
    if (S.got.mytab === undefined) {
      S.got.mytab = works('mytab');
      tested();
    }
    if (fault() === 'mytab') look('mytab');
    const bad = WAY.find((k) => S.got[k] === false),
      upTo = bad && WAY.slice(0, WAY.indexOf(bad)).every((k) => S.got[k]),
      s = signal(S.x, S.y);
    show(
      `<h2 style="padding-right:54px">The way to Earth</h2><p class="tip" id="log">${
        bad === 'mytab'
          ? 'Each step on the way is called a <b>hop</b>. The first one fails already! The tablet is on the radio, but it has no address.'
          : bad && upTo
            ? `Everything works as far as the ${PART[WAY[WAY.indexOf(bad) - 1]]?.toLowerCase() || 'start'}. The first part that fails is where to look.`
            : bad
              ? 'Something fails, but that does not say where. Start at the near end, and test every part on the way.'
              : 'Each step on the way is called a <b>hop</b>. Test them one at a time.'
      }</p><ol class="hops tested">${WAY.map((k) => `<li class="${S.got[k] === undefined ? '' : S.got[k] ? 'ok' : 'bad'}"><b>${PART[k]}</b><span>${k === 'mytab' && S.got[k] !== undefined ? (S.got[k] ? `✓ .${S.c.tab}` : '✗ No address') : S.got[k] === undefined ? HOW[k] : S.got[k] ? '✓ Works' : '✗ Nothing'}</span></li>`).join('')}</ol><p>Signal here: ${barsPic(bars(s))} ${strong(s)}</p>${SAVED('near')}${more(
        'Full bars only describe the radio between the tablet and the access point. They say nothing about the rest of the way.',
        'We left out the switch. It only joins the cables, and we know it works, because the ship is talking.',
      )}<div class="row">${btn('call', 'Use ping', 1)}${btn('ok', 'Close<kbd>E</kbd>')}${READ()}</div>`,
    );
    $('#ok').onclick = shut;
    $('#call').onclick = () => {
      sprung();
      term(at());
    };
    choices('#call, #ok');
    keysFor('#call');
  }
  function tab() {
    if (bars(signal(S.x, S.y)) === 4) learn('bars');
    S.tasks.order ? journey() : order();
  }

  /* a test has been made. Once the first part that fails is known, and everything before it works, that is a clue */
  function tested() {
    const k = fault(),
      by = {
        mytab: ['ap'],
        ap: ['mytab', 'ap'],
        router: ['ap', 'router'],
        modem: ['router', 'earth'],
        relay: ['router', 'earth'],
      }[k];
    if (S.got.earth === false && !S.blamed) {
      S.blamed = 1;
      const f = () => {
        msg('juno', 'Nothing from Earth? It is Null. I am sure of it.');
        msg(
          'null',
          ['modem', 'relay', 'router'].includes(k)
            ? 'wasn’t me. mine is down too. this is awful.'
            : 'wasn’t me. i would have signed it.',
        );
      };
      after = f;
    }
    if (S.tasks.near || !by.every((q) => S.got[q] !== undefined)) return;
    taskDone('near');
    return ['g', 'That shows how far it gets. Pip saved it.'];
  }
  function hit(k, ok) {
    S.got[k] = ok;
    return tested();
  }
  /* the broken part has been looked at */
  function look(k) {
    if (k === fault() && !S.won) taskDone('light');
    else learn('fine:' + k);
  }

  /* ---- the boxes: what their lights say ---- */
  function lamps(id) {
    const ok = works(id);
    look(id);
    show(
      `${head(cap(STUFF[id].name))}<dl class="facts"><dt>Power</dt><dd>${lamp(true)}</dd><dt>Lights</dt><dd${ok ? '' : ' class="bad"'}>${ok ? 'Blinking' : 'Stuck. None of them blinks'}</dd>${id === 'ap' ? '<dt>Radio</dt><dd>On</dd>' : ''}<dt>IP address</dt><dd class="num">${ipH(id === 'ap' ? 5 : 1)}</dd></dl><p class="tip">${
        ok
          ? 'A light blinks each time a packet goes by. These are busy.'
          : `It has power, but nothing is going through it.${id === 'ap' ? ' The radio is still on, so everybody still sees full bars!' : ''}`
      }</p>${SAVED(id === fault() ? 'light' : 'fine:' + id)}${OK()}`,
    );
    id === 'ap' ? gearPic('ap', 0.95, 44) : devIcon($('#pic'), 'router');
    $('#ok').onclick = shut;
  }
  function modemPanel(again) {
    const on = lights();
    S.got.modem = on.Power;
    if (on.Power) S.got.relay = on.Line;
    look(fault() === 'relay' ? 'relay' : 'modem');
    tested();
    show(
      `${head('Modem')}<dl class="facts">${Object.entries(on)
        .map(([k, v]) => `<dt>${k}</dt><dd>${lamp(v)}</dd>`)
        .join('')}</dl><p class="tip" id="log" aria-live="polite">${
        again
          ? `Off, and on again. ${on.Line ? 'Every light came back.' : 'The same lights came back, and no more. Nothing has changed.'}`
          : on.Line
            ? 'All three are on. The modem hears the ship, and it hears the line outside.'
            : on.Power
              ? 'The modem works, and it hears the ship. It hears nothing from the line outside.'
              : 'No light at all. Has it got any power?'
      }</p>${SAVED(['modem', 'relay'].includes(fault()) ? 'light' : 'fine:modem')}${more('Many modems have no address for you to ping. So their lights are the best clue you have.')}<div class="row">${btn('ok', 'Close<kbd>E</kbd>', 1)}${btn('cycle', 'Turn it off and on')}${READ()}</div>`,
    );
    gearPic('modem', 1.05, 46);
    $('#ok').onclick = shut;
    $('#cycle').onclick = () => {
      sfx.down();
      sprung();
      learn('cycle');
      modemPanel(1);
    };
    choices('#ok, #cycle');
  }

  /* ---- once it is proved ---- */
  const FACTS = {
      router: ['Our router answers a ping.', ''],
      light: ['Our modem has power, and its line light is off.', ''],
      time: ['It stopped at 19:40 tonight.', ''],
      bars: ['Our Wi-Fi has full bars.', 'Full bars are only about our own radio. They cannot use that.'],
      null: ['Null did it.', 'We have no proof of that. It is not even true.'],
      film: ['We are missing a very good film.', 'Sad, but it does not say where to look.'],
    },
    REPAIR = {
      mytab: ['join', 'It asked for a number, and got one.'],
      ap: ['cycle', 'Off, and on again. Its lights are blinking.'],
      router: ['cycle', 'Off, and on again. Its lights are blinking.'],
      modem: ['plug', 'The power plug had worked loose at the back of it. All three lights are on.'],
    },
    WAYS = {
      cycle: 'Turn it off and on again',
      join: 'Join the Wi-Fi again',
      plug: 'Push its power plug in',
      call: 'Ask for help from outside',
      password: 'Change the Wi-Fi password',
    };
  function fix() {
    sprung();
    if (S.won) return;
    fault() === 'relay' ? report() : repair();
  }
  function report(picked = [], note, bad) {
    show(
      `<h2>Tell the provider</h2><div class="tip" id="log" aria-live="polite">${
        note
          ? judged(false, note, 'Not that one.', 'Pick again.')
          : 'You cannot mend this one. The line belongs to our <b>internet provider</b>. Which three facts help them find the fault?'
      }</div><div class="clues intel">${S.c.facts.map((k) => `<button data-fact="${k}" aria-pressed="${picked.includes(k)}">${FACTS[k][0]}</button>`).join('')}</div><div class="row">${btn('send', 'Pick three', 1)}${READ()}</div>`,
      { wide: 1, close: false },
    );
    const send = $('#send'),
      paint = () => {
        panel
          .querySelectorAll('[data-fact]')
          .forEach((b) => b.setAttribute('aria-pressed', picked.includes(b.dataset.fact)));
        send.disabled = picked.length !== 3;
        send.textContent = picked.length === 3 ? 'Send it' : 'Pick three';
      };
    paint();
    choices('[data-fact], #send');
    keysFor();
    panel.querySelectorAll('[data-fact]').forEach(
      (b) =>
        (b.onclick = () => {
          const k = b.dataset.fact,
            i = picked.indexOf(k);
          i < 0 ? picked.push(k) : picked.splice(i, 1);
          if (picked.length > 3) picked.shift();
          sfx.key();
          paint();
        }),
    );
    send.onclick = () => {
      const wrong = picked.find((k) => FACTS[k][1]);
      if (wrong) {
        sfx.no();
        report(
          picked.filter((k) => k !== wrong),
          `“${FACTS[wrong][0]}” ${FACTS[wrong][1]}`,
          true,
        );
        $('#log').scrollIntoView({ block: 'nearest' });
        return;
      }
      cured();
      bank(); // nothing is left to do, only to watch
      msg('juno', 'So it was not Null. Do not tell it that I said sorry.');
      sprung();
      reply();
    };
  }
  /* the answer, and the film */
  function reply() {
    const out = fault() === 'relay';
    show(
      `${head(out ? 'The provider answers' : 'It works!')}<p class="tip">${
        out
          ? '“Thank you! Now we know where to look. There has been a small meteor situation at the relay. Give us until morning.”'
          : `${REPAIR[fault()][1]} Earth answers again.`
      }</p><p>${out ? 'But everything on board still works, and Vega’s server has 4,000 films on it.' : 'Film night is on!'}</p><div class="row">${btn('film', 'Play the film', 1)}${READ()}</div>`,
      { close: false },
    );
    gearPic(out ? 'relay' : 'tv', out ? 0.75 : 0.7, 46);
    keysFor('#film');
    $('#film').onclick = () => {
      canClose = true;
      shut();
      S.film = 1;
      film();
    };
  }
  /* the film comes from Vega's server if the line is still broken, and from Earth if not */
  function film() {
    const top = (c) => [c[0], 170],
      tv = run('tv');
    follow(
      fault() === 'relay'
        ? [...rev(run('server')), top(run('server')[0]), top(tv[0]), ...tv]
        : [...SKY, ...WAN, ...MR, ...UP, top(UP[UP.length - 1]), top(tv[0]), ...tv],
      () => {
        settle();
        finish('tv');
      },
      { n: 'Film', speed: 900 },
    );
  }
  function repair(note, on) {
    const k = fault(),
      what = k === 'mytab' ? 'the tablet' : `the ${STUFF[k].name}`,
      right = REPAIR[k][0],
      opts = [...new Set([k === 'mytab' ? 'join' : 'cycle', right, 'password', 'call'])],
      why = {
        cycle: 'It has no power. There is nothing to turn off!',
        password: 'The password is fine. Nobody else has any trouble joining.',
        call: 'Nobody outside can mend this. It is right here on board.',
      };
    show(
      `${head(`How do we mend ${what}?`)}<div class="tip" id="log" aria-live="polite">${note ? judged(false, note) : 'You know which part it is. What does it need?'}</div><div class="picks">${opts.map((o) => `<button data-mend="${o}">${WAYS[o]}</button>`).join('')}</div>${READ() ? `<div class="row">${READ()}</div>` : ''}`,
      { close: false },
    );
    gearPic(k, 0.85, 46);
    if (note && on) flag(panel.querySelector(`[data-mend="${on}"]`), false);
    choices('[data-mend]');
    keysFor();
    panel.querySelectorAll('[data-mend]').forEach(
      (b) =>
        (b.onclick = () => {
          const o = b.dataset.mend;
          if (o !== right) {
            sfx.no();
            return repair(why[o], o);
          }
          cured();
          bank();
          sfx.up();
          sprung();
          reply();
        }),
    );
  }

  MISSIONS.fullbars = {
    name: 'Full Bars, No Internet',
    line: 'Everything looks fine, but nothing loads.',
    words: ['internet provider', 'hop'],
    remind: ['signal', 'ap', 'router', 'modem', 'ping'],
    state() {
      const first = !record(me(), 'fullbars').plays, // everybody starts with the same one
        c = healthy();
      if (first) {
        c.addr = { tv: 12, console: 20, laptop: 17, fridge: 23 };
        c.street = [12, 17, 20, 23, 28];
      }
      const fault = first ? 'relay' : pick(WAY.slice(0, 5)),
        tab = c.street.find((n) => !Object.values(c.addr).includes(n));
      return {
        x: 900,
        y: 1440, // in the cargo bay, by the access point
        dir: 1,
        carry: 'tablet',
        joined: true,
        c: {
          addr: c.addr,
          street: [1, 3, 5, ...Object.values(c.addr), ...(fault === 'mytab' ? [] : [tab])].sort((a, b) => a - b),
          tab,
          more: fault === 'mytab' ? {} : { mine: { name: 'your tablet', n: tab, mac: '02:59:54:00:00:26' } },
          fault,
          culprit: fault,
          shown: first ? ['modem', 'earth', 'ap', 'relay', 'router'] : mix(WAY.slice(1)),
          facts: first ? ['bars', 'light', 'null', 'router', 'film', 'time'] : mix(Object.keys(FACTS)),
        },
        way: 1,
        got: {},
        tasks: { order: false, near: false, light: false },
      };
    },
    places: { beacon: [1140, 1440], latch: [395, 1385], crumb: [1260, 1060] },
    /* nothing comes from Earth, and nothing goes by a box that is stuck */
    silent: () => (mended() ? [] : ['wan', ...(fault() === 'ap' ? ['ap', 'core', 'console'] : [])]),
    cut: () => !works('relay') || !works('modem'),
    bulbs: () => (lights().Line ? null : [...Object.values(lights()), false]),
    grounded: () => !works('ap'),
    step() {
      if (!works('ap')) down.bots = t + 0.3;
      if (S.won && !S.fixed) S.film ? film() : reply(); // the page was loaded again before the film
    },
    among(L) {
      if (fault() === 'relay')
        L.push({
          y: -1000,
          f() {
            const d = still ? 0 : Math.sin(t * 0.8) * 4;
            for (const [x, y, r] of [
              [1922, -206, 9],
              [1984, -214, 13],
              [1976, -172, 7],
              [2006, -184, 5],
            ])
              rock(g, x, y + d, r);
          },
        });
    },
    open() {
      show(
        `${head('No film!')}<p class="tip">“It is nearly film night. Your tablet has full bars, and nothing from Earth will load! It must stop somewhere on the way. Find out where!”</p><ul class="clues">${CONTROLS}<li><b>The tablet:</b> press T or tap the meter.</li><li><b>Solve it:</b> bring Juno two pieces of proof.</li></ul>${START('Let’s go')}`,
        { play: 1 },
      );
      botIcon($('#pic'), 'beacon');
      $('#ok').onclick = shut;
    },
    todo: () => [
      [S.tasks.order, 'Work out the way from the tablet to Earth'],
      [S.tasks.near, 'Find out how far a message gets'],
      [S.tasks.light, 'Look at the first part that does not work'],
      [S.fixed, 'Prove it to Juno'],
    ],
    mark: () => false,
    calls: () => !S.tasks.order || S.got.mytab === undefined,
    tablet: tab,
    use(id) {
      if (id === 'ap' || id === 'router') lamps(id);
      else if (id === 'modem') modemPanel();
      else {
        if (id === 'spool' && S.again) learn('spool');
        return false;
      }
      return true;
    },
    /* which numbers get no answer, and who is asking: the tablet goes by radio, and the terminal by cable */
    quiet(n, from) {
      if (n === 1) return from ? !gets('router') : !works('router');
      if (n === 5) return from ? !gets('ap') : !works('ap');
      const air = n > 100 || [6, S.c.tab, S.c.addr.console].includes(n); // these are on the Wi-Fi, so nobody hears them without it
      return (air && !works('ap')) || (!!from && !gets('ap'));
    },
    pinged(n, w, from) {
      if (!from) return;
      if (n === 5) return hit('ap', w.length > 0);
      if (n === 1) return hit('router', w.length > 0);
    },
    earth(from) {
      const ok = from ? gets('earth') : wired();
      if (!from && ok) {
        learn('term');
        return;
      }
      if (ok) return;
      const line = from && hit('earth', false);
      return [
        ...Array(3).fill(['e', 'earth: timed out']),
        ['e', 'Nothing came back. That does not say where it stopped.'],
        ...(line ? [line] : []),
      ];
    },
    /* traceroute, when it is played again: every router on the way says it is there, as far as it gets */
    trace(from) {
      const inside = from ? gets('router') : works('router'),
        all = from ? gets('earth') : wired();
      const out = [
        ['h', 'Asking every router on the way to Earth'],
        inside ? ['', '1  192.168.1.1     3 ms'] : ['e', '1  *  no answer'],
        ...(all
          ? [
              ['', '2  203.0.113.1     18 ms   the provider'],
              ['', '3  earth           642 ms'],
            ]
          : [
              ['e', '2  *  no answer'],
              ['e', '3  *  no answer'],
            ]),
      ];
      if (from) {
        S.got.router = inside;
        const line = hit('earth', false);
        if (line) out.push(line);
      }
      return out;
    },
    crew: () => ({
      juno: 'No film, and no Earth. This is Null. It is always Null. Bring me two pieces of proof.',
      beacon: 'Full bars, and not one thing loads! How can it have full bars and not work?',
      latch: works('ap')
        ? 'Nobody has come in, and nobody has gone out. I checked.'
        : 'My killbots stopped in the middle of a wave. I do not like it.',
      crumb: 'I did not touch anything. This time I really did not touch anything.',
      ledger: works('mytab')
        ? `Your tablet has a ticket, .${S.c.tab}. I gave it out myself.`
        : 'Your tablet has not asked me for a ticket today.',
      spool: S.again
        ? 'I dusted the modem this morning. With a wet cloth. Was that wrong?'
        : 'Every cable on board is in its socket. I have pulled all of them, gently.',
      core: 'I cannot get the news from Earth. I do have 4,000 films here on my server. Nobody ever asks.',
    }),
    about(id, from) {
      if (id === 'core') return { status: 'Something is wrong between here and Earth. It may not be on board at all.' };
      if (id === 'scanner')
        return {
          tip: from
            ? S.tasks.near
              ? 'You know how far it gets. Go and look at the first part that fails.'
              : 'Start at the near end. Who is the first to answer?'
            : 'The terminal has a cable. It does not use the Wi-Fi at all.',
        };
      return {};
    },
    clue: (id) =>
      ({
        order: 'The way to Earth: tablet, access point, router, modem, line outside, Earth.',
        near: {
          mytab: 'From the tablet, nobody answers. Not even the access point.',
          ap: 'The tablet has an address, but the access point does not answer it.',
          router: 'The access point answers a ping. The router does not.',
          modem: 'The router answers a ping. Earth does not.',
          relay: 'The router answers a ping. Earth does not.',
        }[fault()],
        light: {
          mytab: 'Tablet: full bars, and no IP address.',
          ap: 'Access point: power on, radio on, and all its lights are stuck.',
          router: 'Router: power on, and all its lights are stuck.',
          modem: 'Modem: every light is off, even power.',
          relay: 'Modem: power on, ship side on, line light off.',
        }[fault()],
        bars: 'Tablet: full bars, right beside the access point.',
        term: 'From the terminal: Earth answers.',
        cycle: lights().Line
          ? 'Turned the modem off and on. Every light came back.'
          : 'Turned the modem off and on. Nothing changed.',
        spool: 'Spool: dusted the modem this morning, with a wet cloth.',
        'fine:ap': 'Access point: its lights are blinking.',
        'fine:router': 'Router: its lights are blinking.',
        'fine:modem': 'Modem: all three lights are on.',
      })[id],
    hints: () =>
      !S.tasks.order
        ? ['Open the tablet. A message goes by radio first, then by cable, and then out of the ship.']
        : !S.tasks.near
          ? ['Use ping from the tablet. Try .5, then .1, then Earth.']
          : !S.tasks.light
            ? ['Go and look at the first part that failed. A modem cannot be pinged, but it has lights.']
            : ['Show Juno how far it gets, and what you saw at the first part that fails.'],
    debrief: {
      ask: 'Where does it stop?',
      names: { mytab: 'tablet', ap: 'access point', relay: 'line outside' },
      suspects: ['mytab', 'ap', 'router', 'modem', 'relay'],
      need: () =>
        [
          !S.tasks.order && 'work out the way to Earth',
          !S.tasks.near && 'find out how far a message gets',
          !S.tasks.light && 'look at the first part that does not work',
        ].filter(Boolean),
      problem: () => 'The tablet has full bars, and nothing from Earth will load.',
      alibi: (d) =>
        ({
          mytab: 'I have full bars, and a number of my own. I am asking for the film. Nobody is sending it.',
          ap: 'The killbots and Pip are on my radio, and they are fine.',
          router: 'Ping me from the terminal. I answer in 3 ms.',
          modem: 'My power light is on. I pass on everything that gets to me.',
          relay: wired()
            ? 'The terminal still reaches Earth, and it goes through me.'
            : 'Nothing has come to me from your ship all evening. I thought you were asleep.',
        })[d],
      weak(p) {
        const far = p.includes('near'),
          saw = p.includes('light');
        if (far && saw) return '';
        if (saw) return 'So that is what it looks like. Now show me how far a message gets.';
        if (far) return 'That is how far it gets. What did you see at the part that fails?';
        if (p.includes('bars')) return 'Full bars only tell me about our own radio. Try another pair.';
        return 'That does not tell me where it stops. Try another pair.';
      },
      solved: () =>
        ({
          relay:
            'Everything on board works. The line outside is broken, and that is not ours to mend. Nobody did this. It is bad luck.',
          modem: 'The modem has no power, so nothing gets on to the line outside. Nobody did this. It is bad luck.',
          router:
            'The router is stuck. It has power, but it passes nothing on. Nobody did this. Boxes do that sometimes.',
          ap: 'The access point is stuck. Its radio is on, so the bars look full, but it passes nothing on. Nobody did this.',
          mytab:
            'The tablet is on the radio, but it never got an IP address. So nothing can be sent to it. Nobody did this.',
        })[fault()],
      more: () =>
        'Full bars are about the first hop, and no other. That is why the bars can be full when the internet is down.',
      fix,
    },
    card: () => ({
      badge: 'Pathfinder',
      learned:
        'Test one <b>hop</b> at a time, near end first. The first one that fails is where to look. If it is the line outside, tell your <b>internet provider</b> what you found.',
      own: 'You often cannot ping a modem, so its lights are all you have.',
      more: [
        'Real journeys have ten or more hops, and some never answer even when they are fine.',
        S.again
          ? 'The traceroute command asks every router on the way. Boxes that only pass things on, like a switch or an access point, do not show up.'
          : 'There is a command that tests every hop in one go: traceroute. Play this again, and the terminal has it.',
      ],
      home: 'With a parent, find out who your internet provider is. Look at the lights on your box. Which one is for the line outside?',
      by: 'null',
      last:
        fault() === 'relay'
          ? 'see? sometimes things just break. i missed the film too.'
          : 'see? not everything is me. rude.',
    }),
  };
}
