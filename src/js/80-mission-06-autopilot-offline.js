/* ---------- mission: Autopilot Offline. Every part works, and the ship still will not fly: Null changed a setting ---------- */
{
  /* S.set says how the helm sends its orders and where the autopilot listens for them: 'cable', or a Wi-Fi from CARGO_NETS ('ship' is
     ours, 'other' is not_null, 'karaoke' is killbot 3's). S.c.culprit is the setting Null changed: 'aset' (the autopilot's) or
     'hset' (the helm's). S.c.net is the Wi-Fi it was changed to */
  const OWN = { aset: 'autopilot', hset: 'chelm' }, // whose setting each one is
    NAMES = { apcable: 'autopilot’s cable', aset: 'autopilot’s setting', hset: 'helm’s setting' },
    SHORT = { autopilot: 'autopilot', chelm: 'helm' },
    SPOT = { autopilot: [CX + 1490, 380], chelm: [CX + 1530, 640] }, // where each one's radio is
    wrong = () => OWN[S.c.culprit], // the device with the wrong setting
    netName = (k) => CARGO_NETS[k].name,
    /* what a setting says on the screen */
    value = (k, id) =>
      k === 'cable' ? (id === 'chelm' ? 'Cable to the router' : 'Cable from the router') : `Wi-Fi: ${netName(k)}`,
    later = (f, ms, keep) => {
      const game = S; // the player may have gone back to base by then
      setTimeout(() => S === game && f(), still && !keep ? Math.min(ms, 500) : ms); // `keep`: time to look, even standing still
    };

  /* An order from the helm, to 'autopilot' or 'cargo': the way it goes, as far as it gets, how many legs at each end are radio,
     whether it arrives and whether it is heard. It asks the cables (cargoTrip) and the two settings. The helm, the autopilot's
     screen, the message on its way and the ending all ask here, and nowhere else */
  function order(to) {
    const how = S.set.chelm,
      top = CWIRE.helm[0], // where the helm's cable leaves it
      air = CARGO_RADIO.aerial;
    let trip,
      radio = 0,
      tail = 0;
    if (how === 'cable') trip = cargoTrip('helm', to);
    else if (how === 'ship' && signal(...SPOT.chelm)) {
      trip = cargoTrip([top, air, [CX + 1240, 400]], to); // by radio to the router's aerials, then on by cable
      radio = 1;
    } else {
      // to somebody else's radio. It never gets to the router
      const f = (CARGO_NETS[how] || CARGO_NETS.ship).from || { x: CX + 1240, y: 330 };
      trip = { path: [top, how === 'karaoke' ? [f.x, f.y - 70] : [f.x - 30, f.y - 30]], ok: false };
      radio = 1;
    }
    let { path, ok: arrives } = trip;
    const hears = S.set.autopilot;
    if (to === 'autopilot' && arrives && hears === 'ship' && signal(...SPOT.autopilot)) {
      // it listens to our Wi-Fi, so the router passes the order on by radio instead of down its cable
      path = [...path.slice(0, path.length - CWIRE.autopilot.length), [CX + 1240, 400], air, SPOT.autopilot];
      tail = 1;
    }
    // listening to any other Wi-Fi, it lets the order sit at its socket. Nobody else's radio carries our orders
    const heard = arrives && (to === 'cargo' || hears === 'cable' || tail === 1);
    return { path, radio, tail, arrives, heard };
  }

  /* ---- drawings: the suspects that are not things on board ---- */
  GEAR.apcable = (g, t, o) => {
    const wire = (f) => {
      for (const [w, k] of [
        [11, INK],
        [6, RHUE.autopilot],
      ])
        f(w, k);
    };
    wire((w, c) => {
      C(g, 0, -58, 48, null, w, c);
      C(g, 3, -55, 39, null, w, c);
    });
    wire((w, c) => P(g, 'M40 -30C58 -14 20 -8 30 -4', null, w, c));
    R(g, 22, -12, 24, 16, 3, '#dfe9dd', 3.5);
    if (o.face) face(g, 2, -56, t, o.face);
  };
  /* a setting: a little screen with a cog on it */
  const setting = (hue) => (g, t, o) => {
    R(g, -50, -118, 100, 100, 12, '#37433e');
    R(g, -40, -108, 80, 60, 5, '#123a44', 3);
    R(g, -40, -40, 80, 12, 4, hue, 3);
    if (o.face) return face(g, 0, -78, t, o.face);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      P(
        g,
        `M${Math.cos(a) * 14} ${-78 + Math.sin(a) * 14}L${Math.cos(a) * 21} ${-78 + Math.sin(a) * 21}`,
        null,
        6,
        '#f5a92f',
      );
    }
    C(g, 0, -78, 13, null, 5, '#f5a92f');
  };
  GEAR.aset = setting(RHUE.autopilot);
  GEAR.hset = setting(RHUE.helm);
  GEAR.apcable.fit = [130, 40];
  GEAR.aset.fit = GEAR.hset.fit = [150, 52];

  const lamp = (on) =>
    `<i class="lamp${on ? ' on' : ''}" role="img" aria-label="Link light ${on ? 'on' : 'off'}"></i>${on ? 'On' : 'Off'}`;
  const who = (id, s) => `<div class="says"><canvas data-who="${id}"></canvas>${s}</div>`,
    quote = (s, kind) => `<div ${kind}><p>“${s}”</p></div>`,
    /* what is said now, over a hidden copy of everything that might be said, so that the panel keeps its size */
    speech = (id, first, ...rest) =>
      who(
        id,
        `<div class="tip words">${quote(first, 'id="log" aria-live="polite"')}${[first, ...rest].map((s) => quote(s, 'class="most" aria-hidden="true"')).join('')}</div>`,
      ),
    faces = () =>
      panel.querySelectorAll('[data-who]').forEach((c) =>
        c.dataset.who !== 'pip'
          ? botIcon(c, c.dataset.who)
          : icon(c, (g, w, h) => {
              g.translate(w / 2, h / 2 + 2);
              g.scale(w / 84, w / 84);
              drone(g, { t: 0.02, color: COLORS[me().color][1] });
            }),
      ),
    tell = (s) => ($('#log').innerHTML = `<p>“${s}”</p>`);

  /* ---- the helm ---- */
  function helmPanel(note) {
    const on = cargoLinks().helm;
    sprung();
    show(
      `${head('Helm')}<dl class="facts"><dt>Link light</dt><dd>${lamp(on)}</dd>${
        S.tasks.go
          ? `<dt>Cargo computer</dt><dd>${S.inbox ? 'Got a message' : S.inbox === 0 ? 'Got nothing' : 'Not tried'}</dd>`
          : ''
      }</dl><p class="tip">${
        note ||
        (S.tasks.right
          ? both('Press Go. This time it should listen.', 'Press Go, and see if it listens now.')
          : !S.tasks.go
            ? both(
                'Press Go, and the autopilot does the rest.',
                'Go sends the order to the autopilot. It does the rest.',
              )
            : both(
                'Send a message to the cargo computer. Does the helm work?',
                'Test the helm: send a message to the cargo computer, through the router.',
              ))
      }</p><div class="picks">${btn('go', 'Go', 1)}${S.tasks.go && !S.tasks.right ? btn('send', 'Send a message to the cargo computer') + btn('look', 'Open the helm’s screen') : ''}</div>${OK()}`,
    );
    gearPic('chelm', 0.5, 60);
    $('#ok').onclick = shut;
    $('#go').onclick = goPress;
    if ($('#send')) {
      $('#send').onclick = send;
      $('#look').onclick = () => screenPanel('chelm');
    }
    choices('.picks button, #ok');
    keysFor(note ? '#ok' : '#go');
  }
  function send() {
    const o = order('cargo'),
      game = S;
    shut();
    S.inbox = null;
    follow(
      o.path,
      () => {
        S.inbox = o.heard ? 1 : 0;
        if (!S.tasks.right) learn('helm'); // what it says is about the setting as Null left it
        later(() => {
          settle();
          helmPanel(
            o.heard
              ? both(
                  'It got there. So the helm and the router both work.',
                  'Delivered. The helm works, and so does the router.',
                )
              : both('It never got there.', 'It never reached the cargo computer. It never even reached the router.'),
          );
        }, 1000);
      },
      { radio: o.radio, tail: o.tail, stuck: !o.heard, speed: 300, size: 1.15, lift: 66 },
    );
  }
  function goPress() {
    const o = order('autopilot'),
      game = S;
    shut();
    follow(
      o.path,
      () => {
        if (o.heard) return later(fly, 900);
        later(() => {
          settle();
          mode = 'play';
          if (!S.tasks.go) {
            taskDone('go');
            sfx.alarm();
            msg('null', 'going somewhere?', 0, 1); // nobody knows who yet
            sfx.glitch();
            say('beacon', 'Who is that?');
          } else if (S.swapped && !S.clues.includes('cable')) {
            learn('cable');
            say(
              'spool',
              'New cable, and still nothing.',
              both('So it is not the cable.', 'So it was never the cable.'),
            );
          } else say('beacon', 'Still nothing.');
        }, 1400);
      },
      { radio: o.radio, tail: o.tail, stuck: !o.heard, speed: 300, size: 1.15, lift: 66 },
    );
  }

  /* ---- the screens: what each one is set to. Tap a line to hear about it ---- */
  function screenPanel(id) {
    const ap = id === 'autopilot',
      k = S.set[id],
      air = k !== 'cable',
      n = air ? bars(signal(...SPOT[id], CARGO_NETS[k].from)) : 0,
      on = cargoLinks()[ap ? 'autopilot' : 'helm'],
      lines = [
        ['power', 'Power', 'On', 'That is fine.'],
        [
          'link',
          'Link light',
          on ? 'On' : 'Off',
          on ? 'The cable is alive. Something is awake at the other end.' : 'The cable is not alive.',
        ],
        ap && ['to', 'Flying to', 'Star Cruiser', 'That is where we want to go.'],
        ap && pro() && ['speed', 'Speed', 'Slow', 'Cargo ships are slow. That is normal.'],
        [
          'signal',
          'Signal',
          air ? COUNT[n] : 'Not in use',
          !air
            ? both('It uses the cable, so it does not need one.', 'No radio in use. It is on the cable.')
            : n >= 3
              ? 'A strong signal. But who from?'
              : `${COUNT[n]}. And who from?`,
        ],
        [
          'how',
          ap ? 'Listening to' : 'Sends orders by',
          value(k, id),
          k === 'cable'
            ? ap
              ? 'That is right. Our orders come down the cable.'
              : 'That is right. Orders go down the cable to the router.'
            : k === 'ship'
              ? 'Our own Wi-Fi. That works too.'
              : null, // the one that is wrong
        ],
      ].filter(Boolean),
      found = both(
        'That is not our Wi-Fi! Every part works. Somebody changed a <b>setting</b>. A setting is something you choose on a screen. You cannot see it by looking at the cable.',
        'Every part works, and it is still wrong. What is wrong is a <b>setting</b>: something chosen on a screen. A swap test would never find it.',
      ),
      start = ap
        ? both(
            'This is what the autopilot is set to. Does anything look wrong?',
            'What the autopilot is set to. Read every line.',
          )
        : both(
            'This is what the helm is set to. Does anything look wrong?',
            'What the helm is set to. Read every line.',
          );
    if (ap) S.seen.screen = 1;
    else S.seen.hscreen = 1;
    sprung();
    show(
      `<h2 style="padding-right:54px">The ${SHORT[id]}’s screen</h2><div class="slate"><div class="picks nets lines">${lines
        .map(
          ([key, name, v]) => `<button data-line="${key}"><span>${name}</span><span class="has">${v}</span></button>`,
        )
        .join('')}</div></div>${speech('pip', start, found, ...lines.map((l) => l[3]).filter(Boolean))}${OK()}`,
    );
    faces();
    $('#ok').onclick = shut;
    panel.querySelectorAll('[data-line]').forEach((b) => {
      const [key, , , says] = lines.find((l) => l[0] === b.dataset.line);
      b.onclick = () => {
        sfx.key();
        if (says) {
          tell(says);
          if (key === 'signal' && k === S.c.net) learn('bars');
          if (key === 'how') learn(ap ? 'aok' : 'hok');
          return;
        }
        $('#log').innerHTML = `<p>${found}</p>`;
        b.classList.add('odd');
        if (S.tasks.find) return;
        learn(S.c.culprit);
        taskDone('find');
        taunt('hi. i’m null. i changed one setting. took me four seconds.');
      };
    });
    choices('[data-line], #ok');
    keysFor();
  }

  /* ---- Spool swaps the autopilot's cable for a new one. Its light goes off, then on again ---- */
  function swapPanel() {
    show(
      `${head('Spool')}<p class="tip">“${both(
        'Want a new cable on the autopilot? I can swap it. Then press Go and see.',
        'I can swap the autopilot’s cable for you. If the light is already on, I know what I would bet.',
      )}”</p><div class="row">${btn('swap', 'Swap it', 1)}${btn('ok', 'Not now')}${READ()}</div>`,
    );
    botIcon($('#pic'), 'spool');
    $('#ok').onclick = shut;
    $('#swap').onclick = () => {
      shut();
      swap();
    };
    choices('#swap, #ok');
    keysFor('#swap');
  }
  function swap() {
    S.pulled = { autopilot: 1 };
    S.swapping = 1;
    mode = 'watch';
    near = null;
    useBtn();
    sfx.down();
    say('spool', 'Old one out.');
    later(() => {
      delete S.pulled.autopilot;
      S.swapping = 0;
      S.swapped = 1;
      sfx.up();
      settle();
      mode = 'play';
      say('spool', 'New one in. The light is back on.', both('Now press Go and see.', 'Now try Go again.'));
      list();
    }, 1500);
  }

  /* ---- the debrief's last step: the setting, as a list to choose from ---- */
  function fix(d) {
    taskDone('tell');
    const id = OWN[d],
      ap = id === 'autopilot',
      opts = ['cable', 'ship', 'other', 'karaoke'],
      no = {
        other: 'That is Null’s choice. Not ours.',
        karaoke: ap
          ? 'It can hear killbot 3 singing. It cannot hear you.'
          : 'Killbot 3 would hear it. The autopilot would not.',
      },
      yes = {
        cable: ap ? 'It can hear us!' : 'It sends down the cable again!',
        ship: 'That works too. But it never moves, so I would use the cable.',
      },
      start = ap
        ? both('Where should the autopilot listen for its orders?', 'Pick where the autopilot takes its orders from.')
        : both('How should the helm send its orders?', 'Pick how the helm sends its orders.');
    sprung();
    show(
      `<h2 style="padding-right:54px">The ${SHORT[id]}’s setting</h2><div class="slate"><div class="picks nets">${opts
        .map(
          (k) =>
            `<button data-set="${k}"><span>${value(k, id)}</span>${k === S.set[id] ? '<span class="has">Now</span>' : ''}</button>`,
        )
        .join(
          '',
        )}</div></div>${speech('spool', start, ...Object.values(no), ...Object.values(yes))}<div class="row">${btn('ok', 'Done', 1)}${READ()}</div>`,
      { close: false },
    );
    faces();
    const ok = $('#ok'),
      ready = (on) => {
        ok.disabled = !on; // kept in its place, so that the panel never changes height
        ok.style.visibility = on ? '' : 'hidden';
      };
    ready(false);
    ok.onclick = () => {
      canClose = true;
      shut();
    };
    panel.querySelectorAll('[data-set]').forEach((b) => {
      const k = b.dataset.set;
      b.onclick = () => {
        if (S.tasks.right) return;
        if (no[k]) {
          tell(no[k]);
          b.classList.add('tried');
          return tone(95, 0.16, 0, 'sine', 0.3, 60);
        }
        S.set[id] = k;
        cured();
        taskDone('right');
        tell(yes[k]);
        sfx.up();
        panel.querySelectorAll('[data-set]').forEach((e) => (e.disabled = e !== b));
        ready(true);
        sprung();
        ok.focus({ preventScroll: true });
      };
    });
    choices('[data-set], #ok');
    keysFor();
  }

  /* ---- away it goes: the engines to full, the stars streaming past, and the Star Cruiser ahead ---- */
  const AHEAD = { x: CX + 1820, y: 560 }; // between the nose and the Star Cruiser
  function fly(again) {
    S.flying = 1;
    taskDone('fly');
    settle();
    mode = 'watch';
    near = null;
    useBtn();
    sfx.up();
    if (!again) say('beacon', both('We are moving!', 'And we are moving.'));
    focus = AHEAD; // after say(), which would turn the camera to Beacon. On a phone, where the camera follows, look ahead
    later(dock, again ? 1500 : still ? 3500 : 5000, true);
  }
  function dock() {
    const line = 'Cargo ship, this is Commander Juno on the Star Cruiser. You are clear to dock. Bring my killbots.';
    settle();
    focus = AHEAD;
    if (!S.chat.some((m) => m.text === line)) {
      msg('juno', line);
      msg('crumb', 'My killbots, they said.');
    }
    sprung();
    show(
      `${head('Commander Juno, on the radio')}<p class="tip">“${line}”</p><p>Crumb, quietly: “<i>My</i> killbots, they said.”</p>${OK('Dock')}`,
    );
    botIcon($('#pic'), 'juno');
    after = () => finish('autopilot');
    $('#ok').onclick = shut;
    keysFor('#ok');
  }

  MISSIONS.autopilot = {
    name: 'Autopilot Offline',
    level: 6,
    learn: 'The ship will not fly itself, and every part of it looks fine. Find out why.',
    words: ['setting'],
    remind: ['router', 'light', 'wifi', 'swap'],
    place: 'cargo',
    night: 0.15,
    judge: 'beacon', // who hears the proof, by the captain's chair
    /* Null is about from the first Go until the setting is put right, and signs the win card */
    get hacked() {
      return !!S?.tasks?.go && (!S.tasks.right || S.phase === 'won');
    },
    state() {
      const first = !record(me(), 'autopilot').plays, // everybody starts with the same one
        culprit = first ? 'aset' : pick(['aset', 'hset']),
        net = first ? 'other' : pick(['other', 'karaoke']);
      return {
        x: CX + 1232,
        y: 700, // in the cockpit, just out of Spool's reach
        dir: 1,
        c: { culprit, net },
        set: { autopilot: culprit === 'aset' ? net : 'cable', chelm: culprit === 'hset' ? net : 'cable' },
        pulled: {},
        tasks: { go: false, find: false, tell: false, right: false, fly: false },
      };
    },
    places: {
      beacon: [CX + 1370, 640],
      spool: [CX + 1250, 610],
      crumb: [CX + 980, 545], // where he stood in No Strings
      ledger: [CX + 700, 590],
    },
    open() {
      show(
        `${head(both('Ready to go', 'Ready when it is'))}<p class="tip">“${both(
          'I’m Beacon. Five killbots, all packed. The Star Cruiser is waiting. Press Go at the helm!',
          'I’m Beacon. The engines are warm, the crates are tied down, and we are two days late. Press Go at the helm and the autopilot will do the rest.',
        )}”</p><ul class="clues">${CONTROLS}</ul>${START('Let’s fly')}`,
        { play: 1 },
      );
      botIcon($('#pic'), 'beacon');
      $('#ok').onclick = shut;
    },
    todo: () => [
      [S.tasks.go, 'Press Go at the helm, in the cockpit'],
      [
        S.tasks.find,
        both(
          'Find out why the autopilot will not fly. The helm, the autopilot and Spool are all in the cockpit',
          'Find out why the autopilot will not fly',
        ),
      ],
      [S.tasks.tell, 'Tell Beacon, at the captain’s chair'],
      [S.tasks.right, 'Put it right'],
      [S.tasks.fly, 'Press Go'],
    ],
    mark(id) {
      if (!S.tasks.go || S.tasks.right) return id === 'chelm';
      if (S.tasks.find) return id === 'beacon' && !S.tasks.tell;
      return { chelm: !S.clues.includes('helm'), autopilot: !S.seen.screen, spool: !S.swapped }[id] || false;
    },
    action: (id) =>
      ({
        chelm: 'Use the helm',
        autopilot: S.tasks.go ? 'Open its screen' : 'Look at the autopilot',
        spool: S.tasks.go && !S.swapped && !S.tasks.right ? 'Ask for a new cable' : '',
      })[id] || undefined,
    use(id) {
      if (id === 'chelm') helmPanel();
      else if (id === 'autopilot' && !S.tasks.go) {
        // nothing to see until it has had an order
        show(
          `${head('Autopilot')}<p class="tip">${both('Asleep until it gets an order. Press Go at the helm first.', 'Asleep. It wakes up when the helm sends it an order. Press Go first.')}</p>${OK()}`,
        );
        gearPic('autopilot', 0.8, 48);
        $('#ok').onclick = shut;
      } else if (id === 'autopilot') screenPanel('autopilot');
      else if (id === 'spool' && S.tasks.go && !S.swapped && !S.tasks.right) swapPanel();
      else if (id === 'cargo') {
        show(
          `${head('Cargo computer')}<dl class="facts"><dt>Network</dt><dd>${cargoLinks().cargo ? 'Connected' : 'Not connected'}</dd><dt>Last message</dt><dd>${S.inbox ? 'From the helm' : 'None yet'}</dd></dl><p class="tip">${both('It knows what is in every crate.', 'It knows what is in every crate, and it hears whatever the helm sends it.')}</p>${OK()}`,
        );
        gearPic('cargo', 0.8, 46);
        $('#ok').onclick = shut;
      } else {
        if (id === 'crumb' || (pro() && id === 'ledger')) learn(id);
        return false;
      }
      return true;
    },
    /* a page loaded again half way through Spool's swap, or the flight, carries on from there */
    step() {
      if (S.flying && !S.fixed) fly(true);
      else if (S.swapping) swap();
    },
    /* the autopilot's own screen, on the wall: 80 by 56, centred on 0, -90 */
    screen(g) {
      const c = '#6fe3ff';
      if (S.flying) {
        T(g, 'Flying', 0, -100, 12, c);
        P(g, 'M-18 -80H14M6 -87L14 -80L6 -73', null, 3.5, c);
      } else {
        T(g, 'Waiting', 0, -98, 12, c);
        T(g, 'for orders', 0, -82, 11, c);
      }
    },
    crew: () => ({
      beacon: !S.tasks.go
        ? both(
            'Five killbots, all packed. Press Go at the helm!',
            'The helm is by the window. Press Go and the autopilot does the rest.',
          )
        : S.tasks.right
          ? both(
              'Press Go! Quick, before anything else changes.',
              'Press Go. I would like to leave before anything else changes.',
            )
          : both(
              'It worked before. Then it stopped. Nobody dropped it.',
              'Nothing is broken, and nothing works. I find that very annoying.',
            ),
      spool: !S.tasks.go
        ? 'Press Go first. Then we will know what we are fixing.'
        : S.tasks.right
          ? 'Go on, press Go.'
          : both('New cable, light on. So that is not it.', 'New cable, same result. I lost the bet, and I am glad.'),
      crumb: 'I bumped that cable yesterday. Gently. It was like that when I bumped it.',
      ledger: pro()
        ? 'The helm is the oldest thing on this ship. I would start there.'
        : 'I wrote down every part of that autopilot. Nobody asked me to write down the settings.',
    }),
    clue(id) {
      const n = netName(S.c.net),
        b = COUNT[bars(signal(...SPOT[wrong()], CARGO_NETS[S.c.net].from))].toLowerCase();
      return {
        helm:
          S.c.culprit === 'hset'
            ? 'Helm: its message never reached the cargo computer.'
            : 'Helm: its message reached the cargo computer.',
        cable: 'Cable: a new one made no difference.',
        bars: `${cap(SHORT[wrong()])}: ${b}.`,
        aset: `Autopilot: listening to a Wi-Fi called ${n}. Ours is called Cargo Ship.`,
        hset: `Helm: sending its orders by Wi-Fi, to ${n}. Ours is called Cargo Ship.`,
        aok: 'Autopilot: listening to the cable from the router.',
        hok: 'Helm: sending its orders down the cable.',
        crumb: 'Crumb bumped the autopilot’s cable yesterday.',
        ledger: 'Ledger: the helm is the oldest thing on the ship.',
      }[id];
    },
    hints: () =>
      !S.tasks.go
        ? ['Press Go at the helm, in the cockpit.', 'Then watch where the order goes.']
        : S.tasks.find
          ? ['You have the proof. Tell Beacon, by the captain’s chair.', 'Pick the clue that says what is wrong.']
          : S.c.culprit === 'aset'
            ? [
                'The order got there, so the cable is fine. Is the autopilot listening?',
                'Read the name on the router, and the name on the autopilot’s screen.',
              ]
            : [
                'The order never got as far as the router. How is the helm sending it?',
                'Read the name on the router, and the name on the helm’s screen.',
              ],
    debrief: {
      clues: 1,
      ask: 'What is stopping the autopilot?',
      names: NAMES,
      suspects: () =>
        record(me(), 'autopilot').plays || S.c.culprit === 'hset'
          ? ['apcable', 'crouter', 'aset', 'hset']
          : ['apcable', 'crouter', 'aset', ...(pro() ? ['chelm'] : [])],
      need: () =>
        S.tasks.right
          ? ['press Go at the helm']
          : [!S.tasks.go && 'press Go at the helm', !S.tasks.find && 'find out why the autopilot will not fly'].filter(
              Boolean,
            ),
      problem: () => both('The autopilot will not fly.', 'Go was pressed, and the autopilot did nothing.'),
      alibi(d) {
        const helmFine = S.c.culprit !== 'hset';
        return {
          apcable: S.swapped
            ? 'Spool put a new one in. Did that help?'
            : 'My link light is on. Ask Spool for a new cable, and see if it helps.',
          crouter: !helmFine
            ? 'Every light on me is on. And the order never even reached me.'
            : S.clues.includes('helm')
              ? 'The cargo computer heard us. That went through the router.'
              : 'Every light on me is on. Send a message from the helm to the cargo computer. It goes through me.',
          chelm: S.clues.includes('helm')
            ? 'The cargo computer got its message. The helm sent it.'
            : 'Send a message from me to the cargo computer, and see.',
          aset: 'I am listening to the cable, as I should. Nothing came down it.',
          hset: 'I send down the cable, as I should. The order got all the way to the autopilot.',
        }[d];
      },
      weak([id], d) {
        if (id === d) return '';
        const n = COUNT[bars(signal(...SPOT[wrong()], CARGO_NETS[S.c.net].from))];
        return (
          {
            bars: `${n} from whom?`,
            cable: 'So it is not the cable. Then what is it?',
            helm:
              S.c.culprit === 'hset'
                ? 'So the cargo computer did not get it either. Why not?'
                : 'So the helm and the router work. Then what is it?',
            aok: 'That one is set right. So what is wrong?',
            hok: 'That one is set right. So what is wrong?',
            crumb: 'Bumping a cable does not change what anything listens to. Show me.',
            ledger: 'Old is not the same as wrong. Show me.',
          }[id] || 'That does not say what is wrong. Show me.'
        );
      },
      solved: (d) =>
        (d === 'aset'
          ? both(
              `Null told the autopilot to listen to a Wi-Fi called ${netName(S.c.net)}. Our orders went down the cable, and it was not listening.`,
              `Null changed one setting: the autopilot listened to a Wi-Fi called ${netName(S.c.net)}. Our orders came down the cable, and it ignored them.`,
            )
          : both(
              `Null told the helm to send its orders by Wi-Fi, to ${netName(S.c.net)}. They went the wrong way, and the autopilot never heard a thing.`,
              `Null changed one setting: the helm sent its orders by Wi-Fi, to ${netName(S.c.net)}. The autopilot never heard a thing.`,
            )) + (S.clues.includes('crumb') ? ' Crumb is in the clear.' : ''),
      fix,
    },
    card: () => {
      const ap = S.c.culprit === 'aset',
        n = bars(signal(...SPOT[wrong()], CARGO_NETS[S.c.net].from));
      return {
        badge: 'Back on course',
        learned: both(
          `Every part worked, but a <b>setting</b> was wrong. The ${ap ? 'autopilot was listening to' : 'helm was sending to'} somebody else’s Wi-Fi. ${n >= 3 ? 'A strong signal does not mean it is the right one.' : 'The bars do not say whose Wi-Fi it is.'}`,
          'When every part passes, look at the <b>settings</b>. The bars only tell you how strong a network is. They do not tell you whose it is.',
        ),
        ownEasy: 'Really, most machines with a cable and Wi-Fi use the cable without being told.',
        own: 'Most machines with both use the cable by themselves. A real autopilot would also check who an order came from before doing it. And joining a network with no password is never a good idea, for a ship or a phone.',
        home: 'With a parent, look at the name of the Wi-Fi your tablet or TV has joined. Is it yours?',
        last: 'fine. fly. i will find something else to press.',
      };
    },
  };
}
