/* ---------- mission: House Numbers. Two lines in the list of who has which address were swapped, so the star map goes to the wrong
   screen. Unplug a device, ping the number, and see whether the list is telling the truth ---------- */
{
  /* S.c.a is meant to get the star map and S.c.b gets it. S.c.addr is the truth, and S.labels what the label list says. They differ in
     two lines until the player puts them right. S.map: who is showing the map. S.heard: numbers that have answered a ping.
     S.quiet: numbers that did not while one device was unplugged, and which device that was */
  const name = (d) => DEV[d].name,
    pulled = () => Object.keys(S.off)[0], // one at a time
    swapped = (d) => d === S.c.a || d === S.c.b,
    listed = (n) => IDS.find((d) => S.labels[d] === n), // whose number it is, if you believe the list
    right = () => IDS.every((d) => S.labels[d] === S.c.addr[d]),
    TESTS = ['off', 'still'], // the two kinds of proof that a line is wrong
    tested = () => S.clues.some((c) => TESTS.includes(c.split(':')[0]));

  /* ---- drawings ---- */
  /* the star map, on a little stand beside whatever is showing it */
  const starMap = (g, x, y) => {
    g.save();
    g.translate(x, y);
    P(g, 'M0 -30V0M-14 0H14', null, 5);
    R(g, -36, -84, 72, 54, 6, '#0d1a2b', 4);
    P(g, 'M-24 -44L-8 -66L8 -52L24 -72', null, 2, '#6fe3ff');
    for (const [a, b, r] of [
      [-24, -44, 3],
      [-8, -66, 4],
      [8, -52, 3],
      [24, -72, 4],
      [14, -38, 2],
      [-26, -72, 2],
    ])
      C(g, a, b, r, '#ffe9bd', 0);
    g.restore();
  };
  /* the label list as a suspect: a sheet with a line for each device, two of them marked with arrows */
  GEAR.labels = (g, t, o) => {
    R(g, -46, -116, 92, 112, 6, '#333d3a');
    R(g, -38, -106, 76, 94, 3, '#eef2e6', 2.5);
    R(g, -18, -122, 36, 14, 4, STEEL, 3);
    for (let i = 0; i < 5; i++) {
      R(g, -31, -96 + i * 17, 20, 9, 2, '#f5a92f', 0);
      R(g, -4, -94 + i * 17, i % 2 ? 26 : 34, 5, 1, '#5b6962', 0);
    }
    if (o.face) face(g, 0, -58, t, o.face);
  };
  GEAR.labels.fit = [140, 62];

  /* ---- Vega sends the star map to the number the list gives for S.c.a. Whoever really has that number gets it ---- */
  function send() {
    const n = S.labels[S.c.a],
      to = answers(n)[0],
      s = STUFF[to],
      game = S,
      path = [...rev(CABLE.server), ...run(wire(to)), ...(wireless(to) ? [[s.x, s.y - 50]] : [])];
    S.map = null;
    sfx.key();
    follow(
      path,
      () => {
        S.map = to;
        if (to === S.c.a) {
          settle();
          finish(to);
          return;
        }
        S.sent = 1;
        msg('juno', both('That is the wrong screen!', `That is not ${The(S.c.a)}.`));
        setTimeout(
          () => {
            if (S !== game || mode !== 'watch' || S.fixed) return;
            settle();
            mode = 'play';
          },
          still ? 900 : 1700,
        );
      },
      { n, speed: 900, tail: wireless(to) ? 1 : 0 },
    );
  }

  /* ---- a device: what its label says, and a plug to pull ---- */
  function device(d) {
    const out_ = pulled();
    show(
      `${head(cap(name(d)))}<dl class="facts">${fact('Label', ipH(S.labels[d]), '', 'num')}${fact(
        'Showing',
        !linked(d)
          ? 'Nothing. It is unplugged'
          : S.map === d
            ? 'The star map'
            : d === S.c.a
              ? 'No star map'
              : 'Nothing odd',
      )}${fact('Settings', 'Locked for the night')}</dl><p class="tip">${
        out_ === d
          ? both(
              `Unplugged. Now ping <b>.${S.labels[d]}</b> on the terminal. Does it still answer?`,
              `Unplugged. If the label is right, nothing answers at .${S.labels[d]} now. The terminal can ping it.`,
            )
          : out_
            ? `${cap(The(out_))} is still unplugged. Change one thing at a time.`
            : both(
                'The label comes from the label list. Is it true? Unplug this, then ping the number and see.',
                'The label is only a copy of the label list. To find out which number is really its own, unplug it and ping.',
              )
      }</p>${SAVED('d:' + d)}<div class="row">${
        out_ === d
          ? btn('back', 'Plug it back in', 1)
          : out_
            ? btn('back', `Plug ${The(out_)} back in`, 1)
            : btn('pull', 'Unplug it', 1)
      }${btn('ok', 'Close<kbd>E</kbd>')}${READ()}</div>`,
    );
    devIcon($('#pic'), d, undefined, !linked(d));
    $('#ok').onclick = shut;
    const again = () => {
      sprung(); // the other button comes up in the same place
      list();
      device(d);
      keysFor('#pull, #back');
    };
    if ($('#pull'))
      $('#pull').onclick = () => {
        S.off = { [d]: 1 };
        packs = packs.filter((p) => p.to !== d);
        sfx.down();
        again();
      };
    if ($('#back'))
      $('#back').onclick = () => {
        S.off = {};
        sfx.up();
        again();
      };
  }

  /* ---- the label list, on the terminal ---- */
  const line = (n, who) => `<dt class="num">${ipH(n)}</dt><dd>${who}</dd>`,
    byNumber = () => [...IDS].sort((a, b) => S.labels[a] - S.labels[b]);
  function labels(first) {
    if (!S.tasks.list) taskDone('list');
    show(
      `${head('Label list')}<p class="tip">${both(
        'An <b>IP address</b> is a number that says where to find a device. It is like a house number. This list says whose is whose.',
        'Every device on the network has an <b>IP address</b>, a number that says where to find it. Vega looks up a name in this list and sends to the number beside it.',
      )}</p><dl class="facts">${line(1, 'The router')}${line(3, 'Vega')}${byNumber()
        .map((d) => line(S.labels[d], cap(The(d))))
        .join(
          '',
        )}</dl>${SAVED('list')}<div class="row">${btn('go', first ? 'Use the terminal' : 'Back to the terminal', 1)}${btn('ok', 'Close<kbd>E</kbd>')}${READ()}</div>`,
    );
    gearPic('labels', 0.8, 46);
    $('#ok').onclick = shut;
    $('#go').onclick = () => {
      sprung();
      term();
    };
    keysFor('#go');
  }

  /* ---- once it is proved: swap the two lines back ---- */
  function fix() {
    let one = null;
    sprung();
    const paint = (note, bad) => {
      show(
        `${head('Put the list right')}<p class="tip${bad ? ' bad' : ''}" id="log" aria-live="polite">${note}</p><div class="picks">${byNumber()
          .map(
            (d) =>
              `<button data-line="${d}" aria-pressed="${d === one}"><b class="num">.${S.labels[d]}</b> ${cap(name(d))}</button>`,
          )
          .join('')}</div>${READ() ? `<div class="row">${READ()}</div>` : ''}`,
        { close: false },
      );
      gearPic('labels', 0.8, 46);
      choices('[data-line]');
      keysFor();
      panel.querySelectorAll('[data-line]').forEach(
        (b) =>
          (b.onclick = () => {
            const d = b.dataset.line;
            sfx.key();
            if (!one || one === d) {
              one = one ? null : d;
              paint(one ? `Swap the ${name(d)} with which line?` : START_);
            } else {
              const was = one;
              one = null;
              swap(was, d);
              if (right()) {
                cured();
                bank();
                S.off = {}; // nothing is left unplugged
                canClose = true;
                shut();
                send();
                return;
              }
              swap(was, d); // and back again
              sfx.no();
              paint(
                `That does not fit your test. ${cap(The(was))} and ${The(d)} are not the two that are mixed up.`,
                true,
              );
            }
            panel.querySelector(`[data-line="${d}"]`)?.focus({ preventScroll: true });
          }),
      );
    };
    const START_ = both(
      'Two lines are the wrong way round. Press one, then the other, to swap them.',
      'Two names have each other’s number. Pick the two lines to swap.',
    );
    paint(START_);
  }
  const swap = (a, b) => ([S.labels[a], S.labels[b]] = [S.labels[b], S.labels[a]]);

  MISSIONS.numbers = {
    name: 'House Numbers',
    level: 9,
    line: 'Every device has a number.',
    words: ['IP address', 'packet', 'terminal', 'ping'],
    remind: ['switch', 'wifi', 'swap', 'setting'],
    get hacked() {
      return !!S?.tasks?.test; // nobody knows it was Null until a test shows that the list is wrong
    },
    state() {
      const first = !record(me(), 'numbers').plays, // everybody starts with the same one
        c = healthy(),
        [a, b] = first ? ['tv', 'console'] : mix(IDS);
      if (first) {
        c.addr = { tv: 12, console: 20, laptop: 15, fridge: 23 };
        c.street = [12, 15, 17, 20, 23, 28];
      }
      return {
        x: 640,
        y: 700,
        c: { ...c, a, b, culprit: 'labels' },
        labels: { ...c.addr, [a]: c.addr[b], [b]: c.addr[a] },
        heard: {},
        quiet: {},
        map: null,
        tasks: { list: false, test: false },
      };
    },
    places: { ledger: [490, 1110] },
    /* the map goes out as soon as the player has read what it is about, and again if the page was loaded half way through putting it right */
    step() {
      if (!S.sent || (S.cured?.length && !S.fixed)) send();
    },
    open() {
      show(
        `${head(both('Wrong screen', 'Wrong address'))}<p class="tip">“${both(
          `I am sending the star map to ${The(S.c.a)}. It keeps going somewhere else. Watch!`,
          `Every time I send the star map to ${The(S.c.a)}, it turns up on something else. Watch where it goes.`,
        )}”</p><ul class="clues">${CONTROLS}<li><b>Solve it:</b> ${both(
          'find out why, then bring Juno two pieces of proof.',
          'find out why, then take two pieces of proof to Juno at the ops table.',
        )}</li></ul>${START('Send it')}`,
        { play: 1 },
      );
      botIcon($('#pic'), 'juno');
      $('#ok').onclick = shut;
    },
    todo: () => [
      [S.seen[S.c.a] && S.seen[S.c.b], `Look at ${The(S.c.a)} and ${The(S.c.b)}`],
      [S.tasks.list, 'Read the label list on the terminal'],
      [S.tasks.test, both('Unplug one of the two, then ping a number', 'Test who really has which number')],
      [S.fixed, 'Prove it to Juno'],
    ],
    mark: (id) => (id === 'scanner' ? !S.tasks.list : swapped(id) && !S.seen[id]),
    action: (id) => (IDS.includes(id) ? `Look at ${The(id)}` : undefined),
    among(L) {
      const s = STUFF[S.map];
      if (s && linked(S.map)) L.push({ y: s.y + 1, f: () => starMap(g, s.x - (s.hw + 44), s.y + 4) });
    },
    use(id) {
      if (IDS.includes(id)) {
        learn('d:' + id);
        device(id);
      } else if (id === 'scanner' && !S.tasks.list) labels(true);
      else if (id === 'plates') {
        learn('plates');
        swInfo(
          `<p>${both(
            `The star map was sent to <b>.${S.labels[S.c.a]}</b>. It went down the cable for .${S.labels[S.c.a]}, and no other.`,
            `The packets with the star map say .${S.labels[S.c.a]} on the front. Every one of them went down the cable for .${S.labels[S.c.a]}, and no other.`,
          )}</p>${SAVED('plates')}`,
        );
      } else {
        if (id === 'latch' && pro()) learn('latch');
        return false;
      }
      return true;
    },
    desk: [['labels', 'Label list', () => (sprung(), labels())]],
    /* a ping that says something about a line in the list. It takes both halves: an answer with everything plugged in, and what happens
       with one device unplugged, in either order */
    pinged(n, w) {
      const d = pulled(),
        who = listed(n),
        save_ = (id) => {
          const fresh_ = learn(id);
          if (!S.tasks.test) taskDone('test');
          return [
            'g',
            fresh_
              ? 'Pip saved that. It does not fit the list.'
              : 'You have that one already. It does not fit the list.',
          ];
        };
      if (FIXED[n]) return;
      if (w.length) {
        S.heard[n] = 1;
        if (d && who === d) return swapped(d) ? save_('still:' + d) : undefined;
        if (!d && swapped(S.quiet[n])) return save_('off:' + S.quiet[n]);
        if (!d && who) return ['', `The list says that is ${The(who)}. Is it?`];
        return;
      }
      if (!d || S.c.addr[d] !== n) return;
      S.quiet[n] = d;
      if (!swapped(d)) return ['', `${cap(The(d))} is unplugged and .${n} is silent. The list has that one right.`];
      if (S.heard[n]) return save_('off:' + d);
      return ['', 'Silent. Did it answer before? Plug everything in and ping it again.'];
    },
    taskDone(k) {
      if (k === 'test') after = () => taunt('you called them? nobody ever calls them.');
    },
    crew: () => {
      const n = S.labels[S.c.a];
      return {
        juno: both(
          `The star map belongs on ${The(S.c.a)}. Find out why it goes to ${The(S.c.b)}. Two pieces of proof, please.`,
          `I sent it to ${The(S.c.a)}, by name, and it went to ${The(S.c.b)}. Bring me two pieces of proof.`,
        ),
        ledger: both(
          'Every device has a number, like a house. My label list on the terminal says whose is whose. I wrote it myself.',
          'One device, one number. My label list on the terminal says whose is whose. I wrote every line myself, and I do not make mistakes.',
        ),
        spool: both(
          'All the cables are fine. I checked every one.',
          'Every link light is on, and nothing is in the wrong socket. It is not the cables.',
        ),
        latch: both(
          `${cap(The(S.c.b))} took the star map. I say lock it up.`,
          `${cap(The(S.c.b))} got new software last night. Now it has our star map. I do not believe in luck.`,
        ),
        beacon: both(
          'Use ping on the terminal. It calls a number to see if anything answers. Like knocking on a door.',
          'ping a number and whatever has it will reply. Or it will not, and that tells you something too.',
        ),
        crumb: both(
          'I did not send anybody a map. I do not even have a map.',
          'For once nobody has asked me if I did it. I find that suspicious.',
        ),
        core: both(
          `I look up the name in the label list. Then I send to the number beside it. The list says .${n}.`,
          `Juno gives me a name. I look it up in the label list and send to the number beside it, which is .${n}. I cannot see who picks it up.`,
        ),
      };
    },
    asks: [
      [
        'How do you send a star map?',
        () =>
          'In pieces. I cut it into packets, and each one has the address on the front. At the other end they are put back together.',
      ],
    ],
    about: (id) =>
      id === 'core'
        ? { status: `Everything works. Even so, the star map for ${The(S.c.a)} goes to ${The(S.c.b)}.` }
        : id === 'scanner'
          ? {
              tip: S.tasks.test
                ? 'You have your proof. Take it to Juno.'
                : pulled()
                  ? `${cap(The(pulled()))} is unplugged. Ping its number, and see if anything still answers.`
                  : both(
                      'ping calls a number. Try one now. Then unplug a device, and ping again.',
                      'Type ping and a number, such as ping .' +
                        S.c.street[0] +
                        '. Then unplug one device and see which number goes quiet.',
                    ),
            }
          : {},
    clue(id) {
      const [k, d] = id.split(':'),
        n = S.c.addr[d];
      if (k === 'off') return `With ${The(d)} unplugged, .${n} stopped answering.`;
      if (k === 'still') return `With ${The(d)} unplugged, .${S.c.addr[d === S.c.a ? S.c.b : S.c.a]} still answered.`;
      // what the list said before it was put right
      const said = { ...S.c.addr, [S.c.a]: S.c.addr[S.c.b], [S.c.b]: S.c.addr[S.c.a] };
      if (k === 'd')
        return `${cap(name(d))}: ${d === S.c.b ? 'got the star map. Its' : d === S.c.a ? 'never got the star map. Its' : 'its'} label says .${said[d]}.`;
      return {
        list: `Label list: .${said[S.c.a]} is ${The(S.c.a)}, and .${said[S.c.b]} is ${The(S.c.b)}.`,
        plates: `Switch: the star map said .${said[S.c.a]} on the front, and went down the cable for .${said[S.c.a]}.`,
        latch: `Latch: ${The(S.c.b)} got new software last night.`,
      }[k];
    },
    hints: () =>
      S.tasks.test
        ? [
            'You have it. The list says one thing, and your ping says another.',
            'Show Juno what the list says, and what happened when you unplugged something.',
          ]
        : [
            `Unplug ${The(S.c.b)}. Then go to the terminal and ping .${S.labels[S.c.a]}, where the map was sent.`,
            'If a number goes quiet when you unplug something, that number is its own. Is that what the list says?',
          ],
    debrief: {
      ask: 'Why does the star map go to the wrong screen?',
      names: { plates: 'switch', labels: 'label list' },
      suspects: () => [S.c.a, S.c.b, 'plates', 'labels'],
      need: () =>
        [
          !S.tasks.list && 'read the label list on the terminal',
          !S.tasks.test && 'unplug a device, ping a number, and see if the list is right',
        ].filter(Boolean),
      problem: () => `The star map was sent to ${The(S.c.a)}. It went to ${The(S.c.b)}.`,
      alibi: (d) =>
        d === 'plates'
          ? `The packets said .${S.labels[S.c.a]}, so I sent them to .${S.labels[S.c.a]}. I read numbers. I do not read minds.`
          : d === S.c.a
            ? 'I have been waiting all night. Nothing came. I work perfectly. Unplug me and see.'
            : 'I never asked for a map. It had my number on the front, so I opened it.',
      /* one clue for what the list claims, and one for what is true */
      weak(p) {
        const said = p.some((x) => x === 'list' || (x.startsWith('d:') && swapped(x.slice(2)))),
          truth = p.some((x) => TESTS.includes(x.split(':')[0]));
        if (said && truth) return '';
        if (truth) return 'That is what is true. Now show me what the list says.';
        if (said) return 'That is what the list says. Now show me that it is wrong.';
        return 'That does not tell me who has which number. Try another pair.';
      },
      solved: () =>
        both(
          `Null swapped two lines in the label list. Vega looked up ${The(S.c.a)}, found .${S.labels[S.c.a]}, and sent the map there. But .${S.labels[S.c.a]} is really ${The(S.c.b)}.`,
          `Null swapped two lines in the label list, and that is all. The list gave .${S.labels[S.c.a]} for ${The(S.c.a)}, and the packets went exactly where the number said: to ${The(S.c.b)}.`,
        ),
      fix,
    },
    card: () => ({
      badge: 'Right address',
      learned: both(
        'Every device has an <b>IP address</b>, like a house number. Messages travel as <b>packets</b>, with that number on the front. <b>ping</b> calls a number to see if anything answers.',
        'A <b>packet</b> goes to the <b>IP address</b> on its front, whatever anybody calls the device. A list of names can be wrong. <b>ping</b> asks the network itself.',
      ),
      ownEasy: 'Really, you could also look up a device’s number in its own settings. Ours were locked for the night.',
      own: 'Really, you could read the address off the device, but our settings were locked for the night. And silence does not always mean nobody is there: some devices are set to ignore ping.',
      home: 'With a parent, find the IP address of a phone or laptop in its Wi-Fi settings. Does it start with 192.168 or 10?',
      last: 'two numbers, swapped. you would not believe how easy that was.',
    }),
  };
}
