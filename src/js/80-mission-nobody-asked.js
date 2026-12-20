/* ---------- mission: Nobody Asked. One message goes out to the shuttle and two come back: the answer, and one that nobody asked for.
   The firewall in the router was set to let everything in. It came like that. Then the crew find out what Null is ---------- */
{
  /* S.wall: what the firewall lets in, one of LETS. S.c.was: what it let in at the start. S.c.to: the device the stranger writes to.
     S.wrote: how many messages we have sent to the shuttle. S.came: everything that came to the door, as { to, asked, ok, old }.
     S.screen: what the device shows. S.run: what there is to watch, with how things were before it, so that a page loaded again can
     show it from the beginning */
  const LETS = {
      all: 'Everything',
      none: 'Nothing',
      answers: 'Answers to us, and nothing else',
      shuttle: 'Anything from the shuttle',
    },
    /* Does something from outside get in? The envelopes, the router's list, the samples and the ending all ask here, and nowhere else */
    lets = (from, asked, set = S.wall) =>
      set === 'all' || (set === 'answers' && asked) || (set === 'shuttle' && from === 'shuttle'),
    ASKS = [
      {
        thing: 'torch',
        say: ['Where is Juno’s torch?', 'Juno wants the torch back. Have you seen it?'],
        back: 'It was in the biscuit tin. Do not ask.',
      },
      {
        thing: 'mug',
        say: ['Where is Juno’s mug?', 'Juno wants the mug back. Have you seen it?'],
        back: 'It is full of screws. I will bring it. Do not drink from it.',
      },
      {
        thing: 'chess set',
        say: ['Where is Juno’s chess set?', 'Juno wants the chess set back. Have you seen it?'],
        back: 'I was using the queen as a door stop. Sorry.',
      },
    ],
    LAST = ['Bring biscuits.', 'Come back for lunch.'],
    LAST_BACK = 'On my way. I have saved you one biscuit.',
    HELLO = ['hello, big ship', 'anybody there?', 'nice ship. very shiny.'],
    INSIDE = 'nice door. i am already inside.',
    OLD = { tv: 'console', console: 'tv', fridge: 'console' }, // who got one last night, when it is played again
    NUMS = ['none', 'one', 'two', 'three', 'four', 'five'],
    num = (n) => NUMS[n] || String(n),
    target = () => S.c.to,
    today = () => S.came.filter((m) => !m.old),
    got = () => today().filter((m) => m.ok && m.to === target()).length, // how many the device has had today
    later = (f, ms) => {
      const game = S; // the player may have gone back to base by then
      setTimeout(() => S === game && f(), still ? Math.min(ms, 600) : ms);
    };

  /* ---- drawings ---- */
  /* the firewall as a suspect: a shield with a door in it */
  GEAR.fire = (g, t, o) => {
    P(g, 'M0 -122L48 -106V-62Q46 -22 0 -2Q-46 -22 -48 -62V-106Z', '#4f7f8c', 5);
    P(g, 'M0 -122L48 -106V-62Q46 -22 0 -2Z', '#0003', 0);
    R(g, -24, -54, 48, 36, 4, '#1a1f1d', 3.5);
    P(g, 'M-24 -54L-6 -48V-14L-24 -18Z', '#f5a92f', 3); // the door stands open
    if (o.face) face(g, 0, -80, t, o.face);
    else P(g, 'M-26 -84H26M-12 -96H12', null, 5, '#dfe9dd');
  };
  GEAR.fire.fit = [140, 62];
  /* what the device shows: a card beside it, like a message that has popped up */
  const card = (g, x, y, text) => {
    const inside = text === INSIDE,
      lines =
        { [INSIDE]: ['nice door.', 'i am already', 'inside.'], [HELLO[2]]: ['nice ship.', 'very shiny.'] }[text] ||
        (text === HELLO[0] ? ['hello,', 'big ship'] : ['anybody', 'there?']),
      h = lines.length * 19 + 16;
    R(g, x - 58, y - h, 116, h, 7, '#141b19', 4, inside ? '#ff4f8b' : '#9aa5a0');
    lines.forEach((s, i) => T(g, s, x, y - h + 18 + i * 19, 15, inside ? '#ffb3cd' : '#eef2e6'));
  };

  /* ---- things to watch. Each one starts from how things were, so it can be shown again from the beginning ---- */
  function go(k, text) {
    S.run = { k, came: S.came.length, wrote: S.wrote, screen: S.screen };
    if (text) msg('you', text);
    play();
  }
  function play() {
    const { k, came, wrote, screen } = S.run;
    S.came.length = came;
    S.wrote = wrote;
    S.screen = screen;
    if (k === 'wait') {
      mode = 'watch';
      near = null;
      useBtn();
      return later(stranger, 1200);
    }
    const o = radioTrip('shuttle');
    follow(
      o.path,
      () => {
        S.wrote++;
        later(answer, 700);
      },
      { ...FAST, radio: o.radio, tail: o.tail },
    );
  }
  const FAST = { speed: 1150, size: 1.6 },
    once = (id, text, anon) => S.chat.some((m) => m.text === text) || msg(id, text, 0, anon); // not again, if it is watched again
  /* Spool writes back, the same way */
  function answer() {
    const o = radioTrip('shuttle'),
      asked = S.wrote > 0;
    follow(
      rev(o.path),
      () => {
        S.came.push({ to: 'tablet', asked, ok: lets('shuttle', asked) });
        sfx.up();
        once('spool', S.run.k === 'first' ? ASKS[S.c.ask].back : LAST_BACK);
        later(stranger, 900);
      },
      { ...FAST, radio: o.tail, tail: o.radio },
    );
  }
  /* and so does somebody nobody wrote to. As far as the router, if the door is shut to it */
  function stranger() {
    const ok = lets('shuttle', false),
      o = fromShuttle(target(), ok);
    follow(
      o.path,
      () => {
        S.came.push({ to: target(), asked: false, ok });
        if (ok) {
          S.screen = HELLO[(got() - 1) % HELLO.length];
          sfx.glitch();
          once('null', S.screen, !S.tasks.find);
        }
        later(landed, 1600);
      },
      { ...FAST, radio: o.radio, tail: o.tail, hue: '#9aa5a0', mark: '?', ...(ok ? {} : { stuck: true }) },
    );
  }
  function landed() {
    const { k } = S.run;
    settle();
    if (k === 'again') {
      say('latch', 'Not today.');
      return later(() => {
        taskDone('again');
        S.run = null;
        bank(); // nothing is left to do, only to watch
        twist();
      }, 1700);
    }
    S.run = null;
    mode = 'play';
    if (k === 'first') {
      taskDone('ask');
      say('juno', 'Who sent that?');
    } else {
      learn('wait');
      sprung();
      pad('We sent nothing, and something still came in.');
    }
    list();
  }

  /* ---- the tablet ---- */
  function pad(note) {
    const s = signal(S.x, S.y),
      asking = !S.tasks.ask,
      last = S.tasks.right && !S.tasks.again,
      lines = asking ? ASKS[S.c.ask].say : last ? LAST : [];
    show(
      `${head('Tablet')}<dl class="facts"><dt>Signal</dt><dd>${barsPic(bars(s))} ${strong(s)}</dd>${asking ? '' : `<dt>From Spool</dt><dd>“${ASKS[S.c.ask].back}”</dd>`}</dl><p class="tip">${
        note ||
        (asking
          ? 'Write to Spool, on the shuttle.'
          : last
            ? 'The door is set. Write to Spool again, and see who gets in.'
            : S.tasks.find
              ? 'You know what let it in. Tell Juno, at the ops table.'
              : 'Did the other message come because you wrote to Spool? Send nothing, and see.')
      }</p>${note ? SAVED('wait') : ''}${
        lines.length
          ? `<div class="picks">${lines.map((l, i) => `<button data-send="${i}">${l}</button>`).join('')}</div>`
          : ''
      }<div class="row">${lines.length ? '' : btn('watch', 'Wait and watch')}${btn('ok', 'Close<kbd>E</kbd>')}${READ()}</div>`,
    );
    icon($('#pic'), (g, w, h) => {
      g.translate(w / 2, h / 2);
      g.scale(w / 80, w / 80);
      tablet(g, { bars: bars(s) });
    });
    $('#ok').onclick = shut;
    panel.querySelectorAll('[data-send]').forEach(
      (b) =>
        (b.onclick = () => {
          const line = lines[+b.dataset.send];
          shut();
          go(asking ? 'first' : 'again', line);
        }),
    );
    if ($('#watch'))
      $('#watch').onclick = () => {
        shut();
        go('wait');
      };
    choices('[data-send], #watch, #ok');
    keysFor(lines.length ? '[data-send]' : '#ok');
  }

  /* ---- the router ---- */
  /* everything that came to the door, the oldest first. The same thing twice is one line */
  const cameList = () => {
    const rows = [];
    for (const m of S.came) {
      const k = JSON.stringify(m),
        r = rows.find((x) => x.k === k);
      r ? r.n++ : rows.push({ k, m, n: 1 });
    }
    return `<dl class="facts came">${rows
      .map(
        ({ m, n }) =>
          `<dt>${m.to === 'tablet' ? `Spool’s ${n > 1 ? 'answers' : 'answer'}` : `${m.old ? 'Last night: a' : 'A'} message for ${The(m.to)}${n > 1 ? `, ${num(n)} times` : ''}`}</dt><dd>${m.asked ? 'We asked' : '<b>Nobody asked</b>'}${m.ok ? '' : '. Stopped at the door'}</dd>`,
      )
      .join('')}</dl>`;
  };
  function door(open) {
    const found = S.tasks.find,
      told = `This is a <b>firewall</b>. It guards the door between our network and outside. It should only let in answers to us. ${
        S.wall === 'all' ? 'It is letting in everybody!' : 'It is letting in anything the shuttle sends!'
      }`;
    show(
      `${head('Router')}${
        S.came.length ? `<p>What came in from outside:</p>${cameList()}` : ''
      }<div class="picks nets lines door"><button id="let"${found && S.wall !== 'answers' ? ' class="odd"' : ''}><span>Door to the outside</span><span class="has">${LETS[S.wall]}</span></button></div><p class="tip" id="log" aria-live="polite">${
        S.wall === 'answers'
          ? 'The <b>firewall</b> lets in answers to us, and nothing else.'
          : open || found
            ? told
            : 'Everything from outside comes in through the router. What is its door set to let in? Press it.'
      }</p>${SAVED('fire')}${more(found && 'It can tell an answer from a stranger, because it remembers who we wrote to. Nobody told it to check.')}${OK()}`,
    );
    devIcon($('#pic'), 'router');
    $('#ok').onclick = shut;
    $('#let').onclick = () => {
      sfx.key();
      if (S.tasks.find) return;
      taskDone('find'); // now the word can be said
      learn('fire');
      sfx.alarm();
      taunt('the door was open. so i said hello.');
      list();
      sprung();
      door(true);
      keysFor('#ok');
      $('#log').scrollIntoView({ block: 'center' }); // on a small screen it is below the list
    };
    choices('#let, #ok');
    keysFor(found ? '#ok' : '#let');
  }

  /* ---- the device the stranger wrote to, and the modem ---- */
  function screen() {
    const n = got();
    if (n) learn('dev');
    show(
      `${head(cap(DEV[target()].name))}<dl class="facts"><dt>Messages sent today</dt><dd>None</dd><dt>Messages received</dt><dd>${cap(num(n))}</dd>${n ? `<dt>It says</dt><dd>“${S.screen}”</dd>` : ''}</dl><p class="tip">${
        n ? 'It did not write to anybody. So who is writing to it?' : 'All quiet.'
      }</p>${SAVED('dev')}${OK()}`,
    );
    devIcon($('#pic'), target());
    $('#ok').onclick = shut;
  }
  function translator() {
    if (S.tasks.ask) learn('modem');
    show(
      `${head('Modem')}<dl class="facts"><dt>Lights</dt><dd>All on</dd><dt>Passes on</dt><dd>Everything, both ways</dd></dl><p class="tip">It turns what comes down the line into messages. It does not choose which ones.</p>${SAVED('modem')}${more('The line runs up to the dish outside. Messages for the shuttle go across from that dish to the one on the shuttle.')}${OK()}`,
    );
    gearPic('modem', 1.05, 46);
    $('#ok').onclick = shut;
  }

  /* ---- once it is proved: choose what the door lets in, and see what that does to two sample messages ---- */
  const says = (id, s, tag = '') =>
      `<div class="says"><canvas data-who="${id}"></canvas><p class="tip" ${tag}>“${s}”</p></div>`,
    faces = () =>
      panel.querySelectorAll('[data-who]').forEach((c) => {
        const id = c.dataset.who;
        if (CREW[id]) return botIcon(c, id);
        icon(c, (g, w, h) => {
          g.translate(w / 2, id === 'core' ? h * 1.3 : h / 2 + 2);
          g.scale(w / 90, w / 90);
          id === 'core' ? GEAR.core(g, 1, {}) : drone(g, { t: 0.02, color: COLORS[me().color][1] });
        });
      });
  function fix() {
    if (!S.tasks.tell) taskDone('tell');
    let set = S.wall;
    const opts = ['all', 'none', 'answers', ...(S.again ? ['shuttle'] : [])],
      now = 'That is how it is now.',
      why = {
        all: S.c.was === 'all' ? now : 'That lets in anybody at all.',
        none: 'Very safe. Now Spool cannot answer us either.',
        shuttle: `${S.c.was === 'shuttle' ? now + ' ' : ''}The stranger came from the shuttle as well.`,
        answers: 'That is the one. Answers come in, and strangers stay out.',
      },
      sample = (name, asked) => {
        const ok = lets('shuttle', asked, set);
        return `<div class="${ok ? 'in' : 'kept'}"><svg viewBox="0 0 44 34" aria-hidden="true"><rect x="3" y="3" width="38" height="28" rx="4" fill="${asked ? '#fff6e0' : '#9aa5a0'}" stroke="#141b19" stroke-width="3"/><path d="M5 6l17 14L39 6" fill="none" stroke="#141b19" stroke-width="3"/></svg><span><b>${name}</b><br>${ok ? '✓ Comes in' : '✕ Stays out'}</span></div>`;
      },
      samples = () => sample('Spool’s answer', true) + sample('The stranger', false);
    sprung();
    show(
      `<h2>What may come in?</h2><div class="tryout"><div class="picks nets">${opts
        .map(
          (k) =>
            `<button data-let="${k}"><span>${LETS[k]}</span>${k === S.wall ? '<span class="has">Now</span>' : ''}</button>`,
        )
        .join(
          '',
        )}</div><div class="samples" id="try" aria-live="polite">${samples()}</div><div>${says('latch', 'Pick one, and see who gets in.', 'id="log" aria-live="polite"')}<div class="row">${btn('ok', 'Done', 1)}${READ()}</div></div></div>`,
      { close: false },
    );
    faces();
    const ok = $('#ok');
    ok.disabled = true;
    ok.onclick = () => {
      canClose = true;
      shut();
      list();
    };
    panel.querySelectorAll('[data-let]').forEach((b) => {
      b.onclick = () => {
        if (S.tasks.right) return;
        set = b.dataset.let;
        $('#try').innerHTML = samples();
        $('#log').textContent = `“${why[set]}”`;
        panel.querySelectorAll('[data-let]').forEach((e) => e.setAttribute('aria-pressed', e === b));
        if (!lets('shuttle', true, set) || lets('shuttle', false, set)) return tone(95, 0.16, 0, 'sine', 0.3, 60);
        S.wall = set;
        cured();
        taskDone('right');
        sfx.up();
        msg('juno', 'Good. Now send Spool another message, and see who gets in.');
        panel.querySelectorAll('[data-let]').forEach((e) => (e.disabled = e !== b));
        ok.disabled = false;
        sprung();
        ok.focus({ preventScroll: true });
      };
    });
    choices('[data-let], #ok');
    keysFor();
  }

  /* ---- the twist: one more message, and it did not come through the door ---- */
  function twist() {
    const d = STUFF[target()];
    mode = 'watch';
    near = null;
    useBtn();
    S.screen = INSIDE;
    focus = { x: d.x, y: d.y - 40 };
    sfx.glitch();
    once('null', INSIDE);
    later(list2, 2000);
  }
  function list2() {
    settle();
    sprung();
    show(
      `${head('Then how did that get in?')}<p>${cap(The(target()))} has another message: “<b>${INSIDE}</b>” This is the router’s list:</p>${cameList()}<p class="tip">That message is not on it. It did not come from outside.</p><div class="row">${btn('ok', 'Ask Vega', 1)}${READ()}</div>`,
      { close: false },
    );
    devIcon($('#pic'), 'router');
    $('#ok').onclick = vegaKnows;
    keysFor('#ok');
  }
  function vegaKnows() {
    S.told = 1; // so the word can be said
    sprung();
    const line = S.again
        ? 'It is Null’s <b>virus</b> again: a program that copies itself from one computer to another. It got in before you shut the door.'
        : 'Null is a hacker. It sends out a <b>virus</b>: a program that copies itself from one computer to another. That virus was on the shuttle, and now it is here too.',
      rule =
        'If something is broken, it is probably bad luck. If something has been changed, it might be Null. Keep your eyes open.';
    show(
      `<h2>Vega knows what Null is</h2>${says('core', line)}${
        S.again
          ? ''
          : says('pip', 'But we shut the door!') +
            says('core', 'The firewall stops the next one. It cannot take out one that is already in.')
      }${says('juno', rule, 'id="log" aria-live="polite"')}${more(
        'This kind of virus crosses a network by itself, so its proper name is a <b>worm</b>. One copy is on the shuttle, and one is on board.',
        'A firewall checks what comes through the door. It does not search the rooms.',
      )}<div class="row">${btn('ok', 'Got it', 1)}${btn('fault', 'Is it my fault? I wrote to the shuttle.')}${READ()}</div>`,
      { close: false, wide: 1 },
    );
    faces();
    once('core', line.replace(/<\/?b>/g, ''));
    $('#fault').onclick = () => {
      sfx.key();
      $('#log').textContent = '“No. The door was open before you wrote a word. You are the one who shut it.”';
      $('#fault').disabled = true;
      $('#ok').focus({ preventScroll: true });
    };
    $('#ok').onclick = () => {
      canClose = true;
      finish('router');
    };
    choices('#ok, #fault');
    keysFor('#ok');
  }

  MISSIONS.firewall = {
    name: 'Nobody Asked',
    line: 'Something came in. Who asked for it?',
    words: ['firewall', 'virus'],
    remind: ['lan', 'wan', 'router', 'modem', 'setting'],
    /* words that wait until the player has found out */
    notYet: () => [!S.tasks.find && 'firewall', !S.told && 'virus'],
    /* Null is about from when the setting is found until it is put right, and again once it turns out to be inside */
    get hacked() {
      return !!S?.tasks?.find && (!S.tasks.right || !!S.told || S.phase === 'won');
    },
    state() {
      const first = !record(me(), 'firewall').plays, // everybody starts with the same one
        to = first ? 'tv' : pick(['tv', 'console', 'fridge']),
        was = first ? 'all' : pick(['all', 'shuttle']);
      return {
        x: 1400,
        y: 372, // in the operations bay, near Juno
        carry: 'tablet',
        joined: true,
        c: { ...healthy(), culprit: 'fire', to, was, ask: first ? 0 : 1 + rnd(2) },
        wall: was,
        wrote: 0,
        came: first ? [] : [{ to: OLD[to], asked: false, ok: lets('shuttle', false, was), old: 1 }],
        screen: '',
        tasks: { ask: false, find: false, tell: false, right: false, again: false },
      };
    },
    /* Latch is by the modem, and Spool is on board the shuttle: a voice, and nobody to walk up to */
    places: { latch: [1290, -10], spool: [2900, 1060] },
    silent: () => [target(), 'wan'],
    open() {
      show(
        `${head('Where is Spool?')}<p class="tip">“I’m Juno. Spool is out on the shuttle, and I need my ${ASKS[S.c.ask].thing} back. Send a message and ask!”</p><ul class="clues">${CONTROLS}<li><b>The tablet:</b> press T, or tap the meter under the to-do list.</li></ul>${START('Let’s ask')}`,
        { play: 1 },
      );
      botIcon($('#pic'), 'juno');
      $('#ok').onclick = shut;
    },
    todo: () => [
      [S.tasks.ask, 'Send Spool a message, with the tablet'],
      [
        S.tasks.find,
        `Find out how the other message got in. Try ${The(target())} in the ${DEV[target()].room}, and the modem and the router in the server bay`,
      ],
      [S.tasks.tell, 'Tell Juno, at the ops table'],
      [S.tasks.right, 'Put it right'],
      [S.tasks.again, 'Send Spool another message'],
    ],
    mark: (id) =>
      S.tasks.ask &&
      !S.tasks.find &&
      { [target()]: !S.clues.includes('dev'), modem: !S.clues.includes('modem'), router: true }[id],
    action: (id) => (id === target() ? `Look at ${The(id)}` : undefined),
    tablet: () => pad(),
    calls: () => !S.tasks.ask || (S.tasks.right && !S.tasks.again),
    among(L) {
      if (!S.screen) return;
      const s = STUFF[target()],
        side = target() === 'console' ? -1 : 1;
      L.push({ y: s.y + 2, f: () => card(g, s.x + side * (s.hw + 66), s.y - 14, S.screen) });
    },
    /* a page loaded again while there was something to watch, or to read at the end, carries on from there */
    step() {
      if (S.run) play();
      else if (S.tasks.again) twist();
    },
    use(id) {
      if (id === target()) screen();
      else if (id === 'modem') translator();
      else if (id === 'router' && S.tasks.ask) door();
      else if (id === 'beacon')
        talk(
          'beacon',
          'From in here, the shuttle is outside. It has its own little network.',
          '',
          'The shuttle is parked one metre away, and it is still outside. It has a LAN of its own, so to us it is WAN.',
        );
      else {
        if (S.tasks.ask && id === 'latch') learn('latch');
        if (S.tasks.ask && id === 'ledger' && S.again) learn('ledger');
        return false;
      }
      return true;
    },
    crew: () => {
      const { ask, find, right } = S.tasks,
        sum = `Messages out: ${num(S.wrote)}. Messages in: ${num(today().filter((m) => m.ok).length)}.`;
      return {
        juno: !ask
          ? `Use the tablet. I want my ${ASKS[S.c.ask].thing}.`
          : right
            ? 'Write to Spool again. Let us see who gets in.'
            : find
              ? 'You have found something. Show me at the ops table.'
              : 'I asked one question. Why did I get two answers?',
        latch: !ask
          ? 'I am guarding the modem. Nothing gets past me.'
          : right
            ? 'Let them try it now.'
            : 'It came in through the modem. I was standing right here. I say we arrest the modem.',
        ledger: !ask
          ? `${sum} A tidy day.`
          : S.again
            ? `${sum} The switch passed one on to ${The(target())}. I saw the light blink.`
            : `${sum} That does not add up.`,
        crumb: ask ? 'I did not write it. I would have used capital letters.' : 'I did not take anything. For once.',
        core: ask
          ? 'I read every message. That one was very rude. It did not say please.'
          : 'I read every message. It is a quiet day. What do you need?',
      };
    },
    about: (id) =>
      id === 'core'
        ? {
            status: !S.tasks.ask
              ? 'All systems healthy.'
              : S.tasks.right
                ? 'All systems healthy. The door is set the right way.'
                : 'Every part works. Even so, a message came in that nobody asked for.',
          }
        : id === 'router'
          ? { tip: 'Everything from outside comes in through here. Send Spool a message, and see what comes back.' }
          : S.came.some((m) => m.old && m.to === id)
            ? { tip: 'It got a message last night. It had not written to anybody.' }
            : {},
    clue(id) {
      return {
        dev: `${cap(DEV[target()].name)}: got a message, and had not sent one.`,
        modem: 'Modem: working. It passes on everything, both ways.',
        fire: `Firewall: set to let in ${LETS[S.c.was].toLowerCase()}, asked for or not.`,
        wait: 'Tablet: we sent nothing, and something still came in.',
        latch: 'Latch: it came in through the modem.',
        ledger: `Ledger: the switch passed it on to ${The(target())}.`,
      }[id];
    },
    hints: () =>
      S.tasks.find
        ? ['You have the proof. Tell Juno, at the ops table.', 'Pick the clue that says what was let in.']
        : [
            'One of the two messages was an answer. Did anybody ask for the other?',
            'Everything from outside comes in through the router. What is its door set to let in?',
          ],
    debrief: {
      clues: 1,
      ask: 'What let it in?',
      names: { fire: 'firewall’s setting' },
      suspects: () => [target(), 'modem', 'fire', ...(S.again ? ['plates'] : [])],
      need: () =>
        S.tasks.right
          ? ['send Spool another message']
          : [!S.tasks.ask && 'send Spool a message', !S.tasks.find && 'find out how the other message got in'].filter(
              Boolean,
            ),
      problem: () => 'We wrote to Spool. The answer came in, and so did something else.',
      alibi: (d) =>
        ({
          modem: 'Everything comes through me. Spool’s answer did too. It is not my job to choose.',
          plates: 'By the time it got to me, it was already inside.',
        })[d] || 'I have not sent a thing all day. How could I ask?',
      weak: ([id]) =>
        ({
          fire: '',
          dev: 'So it did not ask for it. Then what let it in?',
          wait: 'So nobody asked for it. Then what let it in?',
          modem: 'It passes on everything. Then what is there to choose?',
          latch: 'So did Spool’s answer. That does not say what let it in.',
          ledger: 'The message had that name on it, so the switch did its job. What let it on board?',
        })[id] ?? 'That does not say what let it in.',
      solved: () =>
        `The firewall was set to let in ${LETS[S.c.was].toLowerCase()}. Spool’s answer came in, and so did something we never asked for.`,
      more: () =>
        'It did not check who had been asked. Spool’s answer was asked for. The other one was not. One setting makes the difference. Nobody changed it: it came like that.',
      fix,
    },
    card: () => ({
      badge: 'Doorkeeper',
      learned:
        'A <b>firewall</b> guards the door between your network and outside. It lets in answers to you, and keeps strangers out. Null is a hacker, and its <b>virus</b> got in before the door was shut.',
      own: 'Your box at home almost certainly does this already, without being asked.',
      more: [
        'The usual setting is: let our own messages out, let the answers back in, and stop everything else. Real firewalls do not look at who is writing but at numbers on the front, and some owners let a few strangers in on purpose, to run a game for friends.',
        'A real <b>worm</b> also needs a weak spot in the computer it lands on. And no firewall stops a thing that somebody carries on board or downloads themselves.',
      ],
      home: 'With a parent, look for the word “firewall” in the settings of a computer or your internet box. Is it on? Look, but do not change it.',
      last: 'good door. shame about the timing.',
    }),
  };
}
