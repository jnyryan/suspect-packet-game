/* ---------- mission: Clean Sweep. Back on the shuttle, two of its three computers have Null's virus on them. Cut them off, find out which ones,
   clean them and mend the way in, then join up again ---------- */
{
  /* S.sick: the computers with the virus on them. S.updated: those with the update. S.ports: which cables are in, as on any visit to the
     shuttle, and S.homes: where each one belongs. S.wall: what the gateway's firewall lets in, 'all', 'none' or 'answers'.
     S.own and S.scan: what each test of a computer really showed, 'yes' or 'no', for Pip's table. S.stick: Spool has handed over the
     memory stick. S.alone: how long a test has run. S.near: how long each clean computer has been joined to one that has it */
  const COMPUTERS = ['pilot', 'cargo', 'laptop'],
    NAME = { pilot: 'pilot computer', cargo: 'cargo computer', laptop: 'laptop', box: 'gateway' },
    the = (k) => `the ${NAME[k]}`,
    list3 = (ks) =>
      ks
        .map(the)
        .join(ks.length > 2 ? ', ' : ' and ')
        .replace(/, (?=[^,]*$)/, ' and '),
    CATCH = 4, // seconds beside one that has the virus before a clean one has it too
    TEST = 3.5, // seconds on its own before the gateway has heard enough
    EVERY = 1.3; // seconds between two messages that nobody wrote

  /* ---- the three rules. Everything on the screen comes from here ----
     1. A computer with the virus on it sends messages that nobody wrote, as far as the cables let them go.
     2. A clean computer that is joined to one with the virus catches it, unless it has the update.
     3. A scan finds only what is on its list, and the virus is on the new list alone. */
  function now() {
    const joined = COMPUTERS.filter((k) => ports()[k]),
      sends = joined.filter((k) => S.sick.includes(k));
    return {
      joined,
      sends,
      out: !!ports().line, // how far they get: outside, or only to the gateway
      catching: sends.length ? joined.filter((k) => !S.sick.includes(k) && !S.updated.includes(k)) : [],
    };
  }
  const finds = (k, list) => list === 'new' && S.sick.includes(k);

  const without = (a, k) => a.filter((x) => x !== k),
    waiting = () => COMPUTERS.filter((k) => !S.updated.includes(k)), // still without the update
    toClean = () => culprits().length > 0,
    proofs = (k) => [`own:${k}:yes`, `new:${k}:yes`].every((c) => S.clues.includes(c)),
    provable = () => culprits().some(proofs),
    stage = () =>
      !S.tasks.old
        ? 'old'
        : !S.tasks.cut
          ? 'cut'
          : S.proved
            ? 'clean'
            : toClean()
              ? 'find'
              : waiting().length
                ? 'update'
                : !S.tasks.last
                  ? 'last'
                  : !S.tasks.door
                    ? 'door'
                    : !now().out || !ports().laptop
                      ? 'line'
                      : 'hello';

  /* ---- what happens by itself: the messages nobody wrote, the test of one computer on its own, and catching the virus ---- */
  let strays = [], // { path, len, d, stop }
    nextStray = 0,
    game = null;
  const way = (k, to) => {
    const { path, ok } = boxTrip(k, to);
    return { path, len: span(path), d: 0, stop: !ok };
  };
  function send() {
    const { sends, catching } = now();
    sends.forEach((k) => strays.push(way(k, catching.length && rnd(2) ? pick(catching) : 'earth')));
  }
  function tick(dt) {
    if (game !== S) {
      game = S;
      strays = [];
      nextStray = 0.4;
    }
    const { joined, catching } = now();
    if ((nextStray -= dt) < 0) {
      nextStray = EVERY;
      send();
    }
    for (const s of strays) {
      s.d += 230 * dt;
      if (s.d >= s.len && s.stop) puffs.push({ x: s.path.at(-1)[0], y: s.path.at(-1)[1], a: 0, bad: 1 });
    }
    strays = strays.filter((s) => s.d < s.len);
    for (const k of COMPUTERS) {
      S.near[k] = catching.includes(k) ? (S.near[k] || 0) + dt : 0;
      if (S.near[k] > CATCH) caught(k);
    }
    const who = joined.length > 1 ? '' : joined[0] || 'none';
    if (S.alone.who !== who) S.alone = { who, for: 0 };
    if (!who || S.alone.done || !S.tasks.old) return;
    S.alone.for += dt;
    if (S.alone.for > TEST) heard(who);
  }
  /* rule 2. It may be one that was cleaned and not updated, or one that never had it */
  function caught(k) {
    S.near[k] = 0;
    S.sick.push(k);
    sfx.glitch();
    if (!S.c.culprit.includes(k)) {
      // what the tests said about it is not true any more
      S.c.culprit.push(k);
      delete S.own[k];
      delete S.scan[k];
      S.clues = S.clues.filter((c) => !c.includes(`:${k}:`));
      msg('null', 'ooh. a new one. thanks.');
      say('spool', `Now ${the(k)} has caught it too!`, 'No harm done. We can clean', 'that one as well.');
    } else {
      msg('null', 'miss me?');
      say('spool', 'It came straight back down the cable.', 'Take the cable out, or do the update.');
    }
    S.alone = { who: '', for: 0 };
    list();
  }
  /* the gateway has listened to one computer on its own for long enough, or to none */
  function heard(who) {
    S.alone.done = 1;
    if (who === 'none') {
      if (stage() === 'find' && learn('gate')) say('spool', 'Not a sound.', 'So the gateway is not the one.');
      return;
    }
    const was = S.own[who];
    S.own[who] = S.sick.includes(who) ? 'yes' : 'no';
    if (!S.cured?.includes(who)) learn(`own:${who}:${S.own[who]}`);
    if (was === S.own[who]) return;
    say(
      'spool',
      ...(S.own[who] === 'yes'
        ? ['There! Nobody is typing,', `and ${the(who)} is sending.`]
        : [`Not a sound from ${the(who)}.`]),
    );
    if (COMPUTERS.every((k) => S.own[k]) && !S.wrote) {
      S.wrote = 1;
      msg(
        'pip',
        `I have written it all down. ${cap(COMPUTERS.map((k) => (S.own[k] === 'yes' ? 'not quiet' : 'quiet')).join(', '))}.`,
      );
    }
  }

  /* ---- Pip's table: what each test showed, and nothing else ---- */
  const cell = (r) => (r ? (r === 'yes' ? '<td class="not">✕ Yes</td>' : '<td class="yes">✓ No</td>') : '<td>?</td>'),
    found = (r) =>
      r ? (r === 'yes' ? '<td class="not">✕ Virus</td>' : '<td class="yes">✓ Nothing</td>') : '<td>?</td>',
    table = () =>
      `<table class="chart"><tr><th scope="col">Pip’s table</th><th scope="col">Sends by itself?</th><th scope="col">New scan</th></tr>${COMPUTERS.map(
        (k) => `<tr><th scope="row">${cap(NAME[k])}</th>${cell(S.own[k])}${found(S.scan[k])}</tr>`,
      ).join('')}</table>`;

  /* ---- a computer ---- */
  const picture = (k) => (k === 'laptop' ? devIcon($('#pic'), 'laptop') : gearPic(k, 0.86, 50));
  function machine(k, note, detail) {
    const step = stage(),
      { joined, out } = now(),
      sick = S.sick.includes(k),
      up = S.updated.includes(k),
      proved = S.proved === k,
      any = S.proved || S.cured?.length, // the first one has been proved, so the cleaning has begun
      buttons = [
        k === 'pilot' && !S.tasks.old && btn('scan', 'Run the scan', 1),
        S.stick && step !== 'last' && !S.scan[k] && btn('scan', 'Run the new scan', 1),
        proved && sick && btn('off', 'Remove the virus', 1),
        S.stick && any && !up && btn('up', 'Update', 1),
        k === 'pilot' && (step === 'last' || step === 'update') && btn('scan', 'Run the first scan again', 1),
        k === 'laptop' && step === 'hello' && btn('hello', 'Say hello to Juno', 1),
      ].filter(Boolean);
    show(
      `${head(cap(NAME[k]))}<dl class="facts"><dt>Cable</dt><dd>${joined.includes(k) ? 'Plugged in' : 'Not plugged in'}</dd><dt>Messages you wrote</dt><dd>None</dd>${
        S.tasks.cut
          ? `<dt>Sends by itself?</dt><dd>${{ yes: 'Yes', no: 'No' }[S.own[k]] || '?'}</dd><dt>New scan</dt><dd>${{ yes: 'The virus is on it', no: 'Nothing found' }[S.scan[k]] || '?'}</dd>`
          : ''
      }${any ? `<dt>Update</dt><dd>${up ? '✓ Done' : 'Not yet'}</dd>` : ''}</dl><p class="tip" id="log" aria-live="polite">${
        note ||
        (step === 'hello' && k === 'laptop'
          ? 'Everything is clean, and you are joined up again.'
          : proved
            ? sick
              ? `You proved it. The virus is on ${the(k)}.`
              : 'The virus is gone. But the way in is still open.'
            : k === 'laptop' && step === 'line'
              ? 'It cannot send anything until its cable and the outside line are both in.'
              : up && !sick
                ? 'Clean, and it stays that way.'
                : k === 'pilot' && step === 'old'
                  ? 'It looks fine. It has a scan on it that looks for viruses.'
                  : 'It looks fine. They all look fine.')
      }</p>${S.was?.k === k && S.was.small ? `<p>${S.was.small}</p>` : ''}${more(detail)}<div class="row">${buttons.join('')}${btn('ok', 'Close<kbd>E</kbd>')}${READ()}</div>`,
    );
    picture(k);
    delete S.was;
    $('#ok').onclick = shut;
    if ($('#scan')) $('#scan').onclick = () => ($('#scan').textContent.includes('first') ? lastScan() : scan(k));
    if ($('#off')) $('#off').onclick = () => remove(k);
    if ($('#up')) $('#up').onclick = () => update(k);
    if ($('#hello')) $('#hello').onclick = hello;
    choices('.row button:not([data-read])');
    keysFor(buttons.length ? '.row .go' : '#ok');
  }
  /* a bar fills, and then it says what was found */
  function scan(k, last) {
    const first = !S.tasks.old,
      list = first || (last && !S.updated.includes('pilot')) ? 'old' : 'new',
      mine = S;
    sprung();
    show(
      `${head(cap(NAME[k]))}<p class="big" role="status">${first || last ? 'Looking for viruses…' : 'Looking, with the new list…'}</p><div class="looking" id="bar"><i style="width:0"></i></div>`,
      { close: false },
    );
    picture(k);
    const bar = $('#bar i'),
      from = performance.now(),
      long = still ? 300 : 1500;
    (function fill() {
      if (S !== mine || !bar.isConnected) return;
      const q = Math.min(1, (performance.now() - from) / long);
      bar.style.width = q * 100 + '%';
      if (q < 1) return requestAnimationFrame(fill);
      sprung();
      const hit = finds(k, list);
      hit ? sfx.glitch() : sfx.up();
      if (first) {
        taskDone('old');
        S.was = { k, small: 'This list was last updated before your first mission.' };
        after = () => {
          send(); // at that very moment
          say('spool', 'It only looks for what is on its list.', 'The virus is not on it!');
          msg('null', 'it is only a little list. my virus is not on it :)');
        };
        return machine(
          k,
          '<b>Nothing found.</b>',
          'A scan looks for things it has on a list. “Nothing found” means nothing it <i>knows</i>.',
        );
      }
      if (last) {
        taskDone('last');
        after = () => say('spool', 'Clean, all three!', 'Now for the gateway’s own door.');
        S.was = { k, small: 'This list was updated today.' };
        return machine(
          k,
          '<b>Nothing found.</b> And this time, the list is new.',
          'That is the best a scan can say. Nothing that it <i>knows</i>.',
        );
      }
      S.scan[k] = hit ? 'yes' : 'no';
      if (!S.cured?.includes(k)) learn(`new:${k}:${S.scan[k]}`);
      machine(
        k,
        hit ? `<b>The virus is on ${the(k)}.</b>` : '<b>Nothing found.</b> And this list is new.',
        'The memory stick has a new list on it. It came by hand, because nothing on this shuttle can be trusted to fetch it.',
      );
    })();
  }
  function remove(k) {
    S.sick = without(S.sick, k);
    S.near[k] = 0;
    S.scan[k] = 'no'; // it looks again by itself, once it has finished
    sfx.up();
    if (S.updated.includes(k)) return done(k);
    list();
    sprung();
    machine(
      k,
      now().catching.includes(k)
        ? 'The virus is gone. But look what is at the other end of the cable!'
        : 'Good. The virus is gone. But the way in is still open. Update it.',
      UPDATE,
    );
  }
  const UPDATE =
    'An <b>update</b> is a newer version of a program. It mends the weak spots that a virus gets in by. Null’s virus got in through one of those.';
  function update(k) {
    S.updated.push(k);
    S.near[k] = 0;
    sfx.up();
    if (!S.sick.includes(k) && S.proved === k) return done(k);
    list();
    sprung();
    machine(
      k,
      S.sick.includes(k)
        ? 'That stops it getting in. It does not get it out.'
        : 'An <b>update</b> mends the weak spots that a virus gets in by. Null’s virus cannot get in here now.',
      S.sick.includes(k)
        ? UPDATE
        : 'It is a newer version of a program. Null’s virus got in through one of those weak spots.',
    );
  }
  function done(k) {
    const left = cured();
    sprung();
    after = () =>
      left
        ? say('spool', 'One clean computer!', 'Now find the next one.')
        : waiting().length
          ? say('spool', 'The virus is off them all!', 'Can it get back in?')
          : say('spool', 'All clean! Run the scan', 'on the pilot computer again.');
    if (!left) sfx.win();
    machine(k, '✓ Clean, and it has the <b>update</b>. It stays that way, whatever it is plugged into.', UPDATE);
    list();
  }
  /* the first scan again, with the new list. Not while there is still a way in */
  function lastScan() {
    const open = waiting();
    if (!open.length) return scan('pilot', 1);
    const k = open[0];
    guess('One more thing', `${cap(the(k))} is clean. Could it catch the virus tomorrow?`, ['Yes', 'No'], (i) => {
      sprung();
      show(
        `${head(i ? 'It could' : 'Yes, it could')}<p class="tip">“It is clean today. But the way in is still open. Give ${list3(open)} the <b>update</b> first.”</p>${OK('Got it')}`,
      );
      botIcon($('#pic'), 'spool');
      $('#ok').onclick = shut;
      keysFor('#ok');
    });
  }

  /* ---- the gateway: its cables, and later its door ---- */
  function gateway() {
    cablePanel({
      title: 'The gateway',
      refuse: (k) =>
        k === 'line' && !S.tasks.door
          ? toClean() || waiting().length || !S.tasks.last
            ? '“Not yet! Not while there is a virus on board.”'
            : '“Set its door first. The virus came in that way.”'
          : '',
      moved(k) {
        if (k === 'line' && !ports().line && !S.tasks.cut) {
          taskDone('cut');
          after = () => {
            S.stick = 1;
            say('spool', 'Here, take this memory stick.', 'It has a new scan on it.');
          };
        }
      },
      words() {
        const { joined, sends, out } = now();
        return (
          {
            old: 'All the cables meet here. Little grey messages keep coming in. Nobody wrote them.',
            cut: `${!S.again && joined.length < 2 ? 'That cuts off one computer. The others can still get out. ' : ''}“Which cable goes outside? You know this one.” Press it to pull it out.`,
            door: 'All clean. Now set the gateway’s own door.',
            line: out
              ? 'The outside line is in. Plug the laptop in too.'
              : 'The door is set. Plug the outside line back in.',
            hello: 'Joined up again, and nothing leaves by itself.',
          }[stage()] ||
          (sends.length || toClean()
            ? joined.length > 1
              ? 'Careful! A clean computer can catch the virus from another one. Try them one at a time.'
              : joined.length
                ? `Only ${the(joined[0])} is plugged in. Nobody is typing. Does anything come?`
                : `${S.own.pilot || S.own.cargo || S.own.laptop ? '' : 'Now it cannot bother anybody else. '}Every computer is unplugged. Plug in just one, and watch.`
            : 'Quiet. Nothing is sending by itself.')
        );
      },
      row: () =>
        (stage() === 'door' ? btn('door', 'Set the door', 1) : '') +
        btn('ok', stage() === 'find' && now().joined.length < 2 ? 'Watch' : 'Close<kbd>E</kbd>', stage() !== 'door'),
      wire() {
        $('#ok').onclick = shut;
        if ($('#door')) $('#door').onclick = door;
      },
    });
  }
  /* the same three choices as on the Star Cruiser */
  const LETS = { all: 'Everything', none: 'Nothing', answers: 'Answers to us, and nothing else' };
  function door() {
    sprung();
    show(
      `${head('The gateway’s door')}<p>This gateway has a <b>firewall</b> too. What may come in from outside?</p><div class="picks nets">${Object.entries(
        LETS,
      )
        .map(
          ([k, s]) =>
            `<button data-let="${k}" aria-pressed="false"><span>${s}</span>${k === S.wall ? '<span class="has">Now</span>' : ''}</button>`,
        )
        .join('')}</div><p class="tip" id="log" aria-live="polite">Pick one.</p>${more(
        'A firewall is a guard on the door between two networks. It remembers who we wrote to, so it can tell an answer from a stranger.',
      )}<div class="row">${btn('ok', 'Back to the cables')}${READ()}</div>`,
    );
    gearPic('box', 0.62, 58);
    const back = () => (after = null) || gateway();
    $('#ok').onclick = back;
    panel.querySelectorAll('[data-let]').forEach((b) => {
      b.onclick = () => {
        if (S.tasks.door) return;
        panel.querySelectorAll('[data-let]').forEach((e) => e.setAttribute('aria-pressed', e === b));
        const k = b.dataset.let;
        $('#log').textContent = {
          all: 'That is how it is now. It lets in anybody at all.',
          none: 'Very safe. But then no answer can ever reach us.',
          answers:
            '“So that is how the virus got in. We were docked with the cargo ship, and our door was open. Nobody did anything wrong. Nobody had looked.”',
        }[k];
        $('#log').scrollIntoView({ block: 'nearest' });
        if (k !== 'answers') return tone(95, 0.16, 0, 'sine', 0.3, 60);
        S.wall = k;
        taskDone('door');
        sfx.up();
        sprung();
        $('#ok').classList.add('go');
        $('#ok').focus({ preventScroll: true });
      };
    });
    choices('[data-let], #ok');
    keysFor();
  }

  /* ---- the end: hello goes out, the answer comes back, and nothing comes in behind it ---- */
  function hello() {
    S.tasks.hello = true;
    bank();
    shut();
    greet();
  }
  function greet() {
    const mine = S,
      path = [...lead('laptop'), ...rev(lead('line')), BEAM(), BEAM_FAR()], // out by the dish, to Earth
      then = (f, ms) => setTimeout(() => S === mine && f(), still ? 400 : ms);
    follow(
      path,
      () =>
        then(
          () =>
            follow(
              rev(path),
              () =>
                then(() => {
                  settle();
                  sprung();
                  const line = `Hello, ${me().name}. Loud and clear.`;
                  if (!S.chat.some((m) => m.text === line)) msg('juno', line);
                  show(
                    `${head('An answer!')}<p class="tip">“${esc(line)}”</p><p>The answer came in. Nothing came in behind it, and nothing is leaving by itself.</p>${OK('We did it')}`,
                    { close: false },
                  );
                  botIcon($('#pic'), 'juno');
                  keysFor('#ok');
                  $('#ok').onclick = () => {
                    canClose = true;
                    finish('desk');
                  };
                }, 800),
              { size: 1.2 },
            ),
          700,
        ),
      { size: 1.2 },
    );
  }

  /* ---- Spool ---- */
  const ASKS = {
    ship: [
      'What about the cargo ship?',
      'I cleaned that one yesterday. The docking radio took me all day.',
      'The virus was in the autopilot and the docking radio. Everything with a computer in it has been cleaned.',
    ],
    us: [
      'Did we bring it here?',
      'It came here by itself. We are the ones sending it away.',
      'It copied itself. That is all it does. Any ship that had docked with that one would have got it.',
    ],
  };
  const line = () => {
    const step = stage(),
      joined = now().joined.length;
    if (step === 'find' && !S.leads) return 'I do not like how that box is blinking.';
    if (step === 'find' && S.leads === 1 && S.again && !S.c.first.includes('laptop'))
      return 'That laptop takes ages to wake up. Suspicious.';
    return {
      old: 'There is a scan on the pilot computer already. Try that first.',
      cut: 'Which cable goes outside? You know this one.',
      find:
        joined > 1
          ? 'Try them one at a time. Just like a swap test.'
          : 'Try each one on its own. Then run the new scan on it.',
      clean: S.sick.includes(S.proved)
        ? 'It is on there, all right. Let’s get it off.'
        : 'Good. But the way in is still open. Update it.',
      update: 'They are clean. Will they stay clean?',
      last: 'Now run the first scan again. Its list is new.',
      door: 'This gateway has a door as well. What is it set to?',
      line: 'Plug the outside line back in. And the laptop.',
      hello: 'Say hello to Juno, from the laptop!',
    }[step];
  };
  function spool(q) {
    const s = q ? ASKS[q][1] : line();
    if (q) msg('you', ASKS[q][0]);
    if (!S.chat.some((m) => m.text === s)) msg('spool', s);
    if (!q && stage() === 'find') {
      const lead = s.includes('blinking') ? 'blink' : s.includes('ages') ? 'slow' : '';
      if (lead) {
        learn(lead);
        S.leads = (S.leads || 0) + 1;
      }
    }
    show(
      `${head('Spool')}<p class="tip">“${s}”</p>${S.tasks.cut && !q ? table() : ''}${more(q && ASKS[q][2])}<div class="row">${btn('ok', 'Close<kbd>E</kbd>', 1)}${Object.entries(
        ASKS,
      )
        .filter(([k]) => k !== q)
        .map(([k, a]) => `<button data-q="${k}">${a[0]}</button>`)
        .join('')}${READ()}</div>`,
    );
    botIcon($('#pic'), 'spool');
    $('#ok').onclick = shut;
    panel.querySelectorAll('[data-q]').forEach((b) => {
      b.onclick = () => {
        sfx.key();
        spool(b.dataset.q);
      };
    });
    keysFor('#ok');
  }

  MISSIONS.sweep = {
    name: 'Clean Sweep',
    line: 'The shuttle needs a good clean.',
    words: ['virus scan', 'update'],
    remind: ['virus', 'firewall', 'lan', 'wan'],
    place: 'shuttle',
    night: 0.1,
    judge: 'spool',
    places: { spool: [3220, 1222] },
    get hacked() {
      return !!S?.sick?.length;
    },
    state() {
      const again = record(me(), 'sweep').plays > 0,
        sick = again ? mix(COMPUTERS.slice()).slice(0, 1 + rnd(2)) : ['pilot', 'cargo'],
        homes = { pilot: 'lan4', laptop: 'lan2', cargo: 'lan1', line: 'wan' };
      return {
        x: 2820, // clear of the door
        y: 1165,
        c: { ...healthy(), culprit: [...sick], first: [...sick] },
        sick: [...sick],
        updated: [],
        wall: 'all',
        homes,
        /* The laptop has just been carried back, so its cable is still out: beside the other two it would have caught Null by now.
           When it is played again, Spool has pulled out all three, so what is plugged in gives nothing away */
        ports: { pilot: again ? null : 'lan4', laptop: null, cargo: again ? null : 'lan1', line: 'wan' },
        own: {},
        scan: {},
        near: {},
        alone: { who: '', for: 0 },
        tasks: { old: false, cut: false, last: false, door: false, hello: false },
      };
    },
    open() {
      opening({
        name: 'Time to tidy up',
        speaker: 'spool',
        say: `${esc(me().name)}! Spool here. Null’s <b>virus</b> is on our shuttle.`,
        problem: 'Null’s virus is on our shuttle.',
        mission: 'Get it off, and put everything back as it was.',
        extra: '<li><b>A virus</b> is a program that copies itself from one computer to another.</li>',
        ok: 'Let’s clean',
      });
    },
    todo: () => [
      [S.tasks.old, 'Run the scan that is already here'],
      [S.tasks.cut, 'Cut the shuttle off from everybody else'],
      [S.tasks.cut && (!toClean() || (culprits().length < 2 && !!S.proved)), 'Find out which computers have the virus'],
      [S.tasks.last, 'Clean them, and make sure they stay clean'],
      [S.tasks.hello, 'Join up again, and say hello'],
    ],
    mark: (id) => ({ old: 'pilot', cut: 'box', door: 'box', last: 'pilot', hello: 'desk' })[stage()] === id,
    label: (id) => id === 'desk' && 'Laptop',
    action: (id) =>
      ({
        pilot: 'Use the pilot computer',
        cargo: 'Use the cargo computer',
        desk: 'Use the laptop',
        box: 'Open the gateway',
        hatch: 'Open the door',
      })[id],
    use(id) {
      if (id === 'spool') {
        if (ready()) return false; // he hears the proof
        spool();
      } else if (id === 'hatch')
        talk('spool', S.sick.length ? 'Not yet. Nobody leaves with a virus on board.' : 'Not yet. We are nearly done!');
      else if (id === 'box') gateway();
      else if (id === 'desk') machine('laptop');
      else if (COMPUTERS.includes(id)) machine(id);
      else return false;
      return true;
    },
    /* a page loaded again while the hello was on its way sends it again */
    step(dt) {
      if (S.tasks.hello) return S.fixed ? 0 : greet();
      if (S.tasks.cut && !S.stick) {
        S.stick = 1;
        msg('spool', 'Here, take this memory stick. It has a new scan on it.');
      }
      tick(dt);
    },
    among(L) {
      if (game !== S || S.tasks.hello) return;
      if (still) {
        // nothing moves: one waits beside each computer that is sending
        const { sends } = now();
        return sends.forEach((k) => {
          const [x, y] = along(lead(k), span(lead(k)) * 0.45);
          L.push({ y: 1002, f: () => envelope(g, x, y, 0.9, '#9aa5a0', '?') });
        });
      }
      for (const s of strays) {
        const [x, y] = along(s.path, s.d);
        L.push({ y: 1002, f: () => envelope(g, x, y, 0.9, '#9aa5a0', '?') });
      }
    },
    crew: () => ({}),
    clue(id) {
      const [test, k, r] = id.split(':');
      if (test === 'own')
        return r === 'yes'
          ? `On its own, ${the(k)} sent messages that nobody wrote.`
          : `On its own, ${the(k)} did not make a sound.`;
      if (test === 'new')
        return r === 'yes' ? `New scan: the virus is on ${the(k)}.` : `New scan: nothing found on ${the(k)}.`;
      return {
        old: 'Old scan: nothing found on the pilot computer.',
        gate: 'With every computer unplugged, the gateway went quiet.',
        blink: 'Spool: the gateway is blinking all the time.',
        slow: 'Spool: the laptop takes ages to wake up.',
      }[id];
    },
    hints: () => [
      ['clean', 'update'].includes(stage()) || S.c.culprit.length > S.c.first.length
        ? 'If it keeps coming back, where is it coming from? Look at what is still plugged in.'
        : stage() === 'find'
          ? 'Leave only one computer plugged in. Then shut the panel, and watch what it sends.'
          : 'Start at the pilot computer. Then go to the gateway, and look for the cable that goes outside.',
    ],
    debrief: {
      ask: 'Which computer has it?',
      names: NAME,
      suspects: () => [...COMPUTERS, 'box'].filter((k) => !S.cured?.includes(k)),
      need: () =>
        S.proved
          ? []
          : !toClean()
            ? ['finish cleaning, and join up again']
            : [
                !S.tasks.old && 'run the scan on the pilot computer',
                !S.tasks.cut && 'pull out the outside line',
                !provable() && 'test a computer on its own, and run the new scan on it',
              ].filter(Boolean),
      problem: () =>
        S.cured?.length
          ? 'One is clean. Something is still sending messages that nobody wrote.'
          : 'Something on board is sending messages that nobody wrote.',
      alibi: (d) =>
        d === 'box'
          ? S.clues.includes('gate')
            ? 'With every computer unplugged, it went quiet. It only passes things on.'
            : 'It only passes things on. Unplug every computer, and see if it goes quiet.'
          : S.own[d] && S.scan[d]
            ? 'On its own, it did not make a sound. And the new scan found nothing.'
            : 'You have not done both tests on that one yet. Try it on its own, and scan it.',
      weak(p, d) {
        if (p.includes('old')) return 'That one says nothing is there. It would! The virus is not on its list.';
        if (p.some((c) => ['blink', 'slow'].includes(c))) return 'I did say that. But it is not a test.';
        if (p.includes('gate')) return 'So it is not the gateway. That does not say which computer it is.';
        if (p.some((c) => !c.includes(`:${d}:`))) return `One of those is not about ${the(d)}.`;
        return '';
      },
      solved: () => 'It is on there, all right. Let’s get it off.',
      more: () => 'One test could be wrong. When two different tests agree, you can be sure.',
      fix(d) {
        sprung();
        show(
          `${head(`Clean ${the(d)}`)}<p class="tip">“Two jobs, and either can come first. <b>Remove the virus</b>, and do the <b>update</b>. And mind what is plugged in while you do it!”</p>${more(UPDATE)}${OK('On my way')}`,
        );
        botIcon($('#pic'), 'spool');
        keysFor('#ok');
        $('#ok').onclick = shut;
        list();
      },
    },
    card: () => ({
      badge: 'Spotless',
      learned:
        'To get rid of a <b>virus</b>: cut the computer off, <b>scan</b> it, <b>update</b> it, then join it up again. A scan only finds what is on its list, so the list has to be new.',
      own: 'Really, the newest list usually comes by itself, if you let a computer update.',
      more: [
        'Cut it off so it cannot spread, remove it, mend the way it got in with an <b>update</b>, and only then join it up again. Clean one without an update, beside one that has it, and it is back.',
        'A <b>scan</b> can only find what it knows, so “nothing found” is good news and not a promise. A real virus can hide from a scan, or turn it off. So experts often wipe the whole computer and put everything back from a copy that was saved earlier.',
        'Here a scan and an update are two buttons. Really they are lots of small jobs, and a home box needs updates too.',
      ],
      home: 'With a parent, see if a phone, tablet or computer has an update waiting. Let them decide when to do it.',
      by: 'null',
      last: 'i never liked that shuttle. too tidy.',
    }),
  };
}
