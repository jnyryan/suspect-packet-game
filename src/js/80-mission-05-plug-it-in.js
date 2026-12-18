/* ---------- mission: Plug It In. A device has dropped off the network. Swap one part at a time to find the broken one ---------- */
{
  /* S.c.device is the one that is cut off, and S.c.culprit the part that is broken: that device, its 'cable' or its 'socket' */
  const SLOTS = ['device', 'cable', 'socket'], // the places on the test bench, from left to right
    NAMES = { cargo: 'cargo computer', chelm: 'helm', autopilot: 'autopilot', laptop: 'your laptop' },
    WIRE = { cargo: 'cargo', chelm: 'helm', autopilot: 'autopilot' }, // its cable, in cargoLinks()
    dev = () => S.c.device,
    name = () => NAMES[dev()],
    part = (k) => (k === 'device' ? dev() : k), // the suspect that belongs in a slot
    called = (d) => NAMES[d] || d, // what people call a suspect
    spare = () => 'laptop', // the laptop from the shuttle, which works, to test with
    linked = (d) => cargoLinks()[WIRE[d]],
    hue = (d = dev()) => RHUE[WIRE[d]];
  /* S.bench says which slots have a part that works in them. The link light is on if nothing in the line is broken, and this is
     the only place that decides it */
  const changed = () => SLOTS.filter((k) => S.bench[k]),
    lit = () => SLOTS.every((k) => S.bench[k] || part(k) !== S.c.culprit),
    proves = (id) => id === 't:' + S.c.culprit || id === 'only:' + S.c.culprit;

  /* each device, and a stretch of its cable on the floor, where the player can look at it */
  const TALE = {
    cargo: {
      head: ['The missing list', 'What is in the box?'],
      open: [
        'I’m Spool. The cargo computer has gone quiet, so nobody knows what is in the crates. One part is broken. Let’s find out which!',
        'I’m Spool. The cargo computer has dropped off the network, and one of those crates is ticking. One part is broken. I want to know which, not which might be.',
      ],
      short: 'computer',
      why: 'Nobody knows what is in the crates!',
      back: 'Its list is back. The ticking crate is full of alarm clocks.',
      cable: [CX + 1110, 486],
      crumb: [CX + 1060, 600],
    },
    chelm: {
      head: ['Hands off', 'Nobody at the wheel'],
      short: 'helm',
      why: 'Nobody can steer.',
      back: 'Beacon can steer again. Not that we are going anywhere yet.',
      cable: [CX + 1430, 510],
      crumb: [CX + 1330, 600],
    },
    autopilot: {
      head: ['Lights out', 'Lights out'],
      short: 'autopilot',
      why: 'Its link light is out. It is asleep most of the time, but it should at least have a light.',
      back: 'The autopilot has its light back. It is still asleep.',
      cable: [CX + 1310, 488],
      crumb: [CX + 1200, 600],
    },
  };
  const tale = () => TALE[dev()],
    short = () => tale().short,
    where = () => (dev() === 'cargo' ? 'in the cargo bay' : 'in the cockpit'),
    /* Operators hear about one more thing that has nothing to do with it: the old socket, or the device if it is the socket that is broken */
    gossip = () => (S.c.culprit === 'socket' ? 'spool' : 'ledger');

  const SPARE = '#b58be0'; // the new cable, unlike any of the old ones
  const lamp = (on) =>
    `<i class="lamp${on ? ' on' : ''}" role="img" aria-label="Link light ${on ? 'on' : 'off'}"></i>${on ? 'On' : 'Off'}`;

  /* ---- drawings. GEAR has one of everything that can be a suspect ---- */
  const contacts = (g, x, y) => {
    for (let i = 0; i < 4; i++) P(g, `M${x} ${y - 9 + i * 6}h9`, null, 2.5, '#c98a1c');
  };
  /* the square end of a cable, pointing right, with its tip at 0, 0 */
  function plug(g, hue) {
    R(g, -44, -7, 14, 14, 3, hue, 3.5);
    R(g, -34, -14, 34, 28, 3, '#dfe9dd', 3.5);
    R(g, -30, -5, 20, 10, 2, '#b9c6b6', 2.5);
    contacts(g, -9, 0);
  }
  /* a length of cable, `half` long each way, with a loop in the middle so that it looks like one wherever it is */
  function lead(g, hue, half) {
    const e = half - 40;
    for (const [w, c] of [
      [13, INK],
      [7, hue],
      [2, '#ffffff66'],
    ]) {
      g.beginPath();
      g.moveTo(-e, 0);
      g.bezierCurveTo(e * 0.5 + 12, 0, 30, -44, 0, -44);
      g.bezierCurveTo(-30, -44, -e * 0.5 - 12, 0, e, 0);
      g.lineWidth = w;
      g.strokeStyle = c;
      g.stroke();
    }
    for (const s of [-1, 1]) {
      g.save();
      g.scale(s, 1);
      g.translate(half, 0);
      plug(g, hue);
      g.restore();
    }
  }
  GEAR.cable = (g, t, o) => {
    const c = S?.c?.device ? hue() : RHUE.cargo,
      wire = (f) => {
        for (const [w, k] of [
          [11, INK],
          [6, c],
        ])
          f(w, k);
      };
    if (o.face) {
      // hung up in a ring, with a face in the middle
      wire((w, c) => {
        C(g, 0, -58, 48, null, w, c);
        C(g, 3, -55, 39, null, w, c);
      });
      wire((w, c) => P(g, 'M40 -30C58 -14 20 -8 30 -4', null, w, c));
      R(g, 22, -12, 24, 16, 3, '#dfe9dd', 3.5);
      return face(g, 2, -56, t, o.face);
    }
    wire((w, c) => C(g, 0, -4, 34, null, w, c, 13)); // what was left over, in a loop on the floor
    wire((w, c) => C(g, 3, -11, 29, null, w, c, 11));
    wire((w, c) => C(g, -2, -18, 25, null, w, c, 9));
  };
  /* one square socket on its own. Its link light is off unless o.on */
  GEAR.socket = (g, t, o) => {
    R(g, -44, -108, 88, 108, 8, '#4c5952');
    R(g, -36, -100, 72, 92, 5, '#3c4742', 3);
    P(g, 'M-24 -58H24V-20H10V-12H-10V-20H-24Z', '#0b1110', 3.5);
    for (let i = 0; i < 6; i++) P(g, `M${-15 + i * 6} -57v10`, null, 2.5, '#c98a1c');
    if (o.face) face(g, 0, -80, t, o.face);
    else {
      R(g, 14, -90, 14, 14, 3, o.on ? '#5dff92' : '#1b2a23', 3);
      R(g, -28, -90, 34, 14, 2, '#fff6e0', 2.5);
      P(g, 'M-22 -83H0', null, 2.5, '#6a756c');
    }
  };
  TALL.cable = 30;
  TALL.bench = 84;
  GEAR.bench = (g, t) => {
    P(g, 'M-44 -34V0M44 -34V0', null, 10);
    P(g, 'M-44 -34V0M44 -34V0', null, 4.5, '#6a756c');
    R(g, -56, -46, 112, 14, 4, '#b5672c');
    R(g, -46, -70, 40, 24, 4, '#333d3a'); // the tester
    const on = S && S.tasks.test;
    for (const x of [-37, -26, -15]) C(g, x, -58, 3.6, on ? '#8dffab' : '#26443a', 2);
    for (const [w, c] of [
      [8, INK],
      [4, SPARE],
    ]) {
      P(g, 'M-6 -56C10 -70 6 -50 18 -54', null, w, c);
      C(g, 32, -53, 13, null, w, c, 6);
    }
    P(g, 'M-50 -46V-82H50V-46', null, 5); // the shelf over it
    R(g, -54, -86, 108, 8, 2, '#8a6f3a', 3.5);
  };
  /* what goes into a device whose own socket has had it */
  const board = (g, works) => {
    R(g, -40, -30, 70, 60, 4, works ? '#2f8f4e' : '#4c5952');
    R(g, -28, -16, 26, 24, 2, '#1d2623', 3);
    P(g, 'M-34 18H4M-34 24H-6M8 -22V8', null, 2.5, '#c98a1c');
    R(g, 16, -14, 26, 28, 3, '#dfe6da', 3.5);
    R(g, 30, -8, 13, 16, 1, '#0b1110', 2.5);
  };

  /* ---- looking at the three parts ---- */
  function devicePanel(id) {
    const on = linked(id);
    if (id === dev()) learn('d:' + id);
    show(
      `${head(cap(NAMES[id]))}<dl class="facts"><dt>Power</dt><dd>On</dd><dt>Network</dt><dd>${on ? 'Connected' : 'Not connected'}</dd><dt>Link light</dt><dd>${lamp(on)}</dd></dl><p class="tip">${
        on
          ? both('This one works.', 'Link light on. Nothing wrong here.')
          : both(
              `It has power, so it is awake. But its link light is off. ${tale().why}`,
              `It has power. It has no link light, so no message gets in or out. ${tale().why}`,
            )
      }</p>${on ? '' : SAVED('d:' + id)}${OK()}`,
    );
    devIcon($('#pic'), id, '', !on);
    $('#ok').onclick = shut;
  }
  function cablePanel() {
    learn('cable');
    show(
      `<h2 style="padding-right:54px">The ${short()}’s cable</h2><canvas class="scene" role="img" aria-label="The cable, under a magnifying glass"></canvas><p class="tip">No cuts, no kinks. Looks fine.</p>${SAVED('cable')}${OK()}`,
    );
    icon(panel.querySelector('.scene'), (g, w, h) => {
      const s = h / 150,
        c = hue(),
        run = (k) => {
          for (const [a, q] of [
            [26, INK],
            [18, c],
            [5, '#ffffff66'],
          ])
            P(g, 'M-900 22C-560 22 -420 -18 0 0S560 26 900 -10', null, a * k, q);
        };
      g.translate(w / 2, h / 2);
      g.scale(s, s);
      run(1);
      P(g, 'M38 36L88 74', null, 20); // the glass, and the same cable through it, larger
      P(g, 'M38 36L88 74', null, 11, '#b5672c');
      C(g, 0, 0, 55, '#33403a', 0);
      g.save();
      g.beginPath();
      g.arc(0, 0, 52, 0, 7);
      g.clip();
      g.scale(2.1, 2.1);
      run(1);
      g.restore();
      C(g, 0, 0, 54, null, 13);
      C(g, 0, 0, 54, null, 6, STEEL);
      P(g, 'M-34 -24Q-24 -38 -8 -40', null, 5, '#ffffff88');
    });
    $('#ok').onclick = shut;
  }
  function socketPanel() {
    learn('socket');
    show(
      `<h2 style="padding-right:54px">The ${short()}’s socket</h2><canvas class="scene" role="img" aria-label="The router’s row of sockets with a cable in each. One has its link light off"></canvas><p class="tip">${both(
        `Every cable on board ends here, in the router. The ${short()}’s socket is clean, and nothing is stuck in it. But its link light is off.`,
        `Every cable on board ends at the router, each in a socket of its own. This one is clean, with nothing stuck in it. Its link light is off, like the one on the ${short()}.`,
      )}</p>${SAVED('socket')}${OK()}`,
    );
    icon(panel.querySelector('.scene'), (g, w, h) => {
      const s = h / 150,
        L = cargoLinks(),
        row = ['cargo', 'helm', 'autopilot', 'wan'];
      g.translate(w / 2, h / 2 + 42 * s);
      g.scale(s, s);
      row.forEach((k, i) => {
        g.save();
        g.translate((i - 1.5) * 94, 0);
        GEAR.socket(g, 1, { on: L[k] });
        for (const [a, c] of [
          [15, INK],
          [9, RHUE[k]],
        ])
          P(g, 'M0 -30V80', null, a, c);
        R(g, -17, -54, 34, 34, 4, '#dfe9dd', 3.5);
        if (k === WIRE[dev()]) {
          R(g, -50, -114, 100, 120, 12, null, 5, '#f5a92f');
          R(g, -38, 10, 76, 22, 6, '#f5a92f', 3);
          T(g, cap(short()), 0, 22, 16, '#1a1405');
        }
        g.restore();
      });
    });
    $('#ok').onclick = shut;
  }
  /* ---- the test bench. With `fixing` it is the same three slots, and the new part stays in ---- */
  /* What Spool says about `n` parts changed. Until they are plugged in (`o.plugged`) nobody knows what the light will do. After that
     it is `on` or not. `k` is the part that was changed if there was only one, `o.known` is true once the bench has shown which part
     is broken, and `o.ruled` counts the ones it has shown to be fine */
  function says(n, on, k, o) {
    const x = k && called(part(k)),
      old = k === 'device' ? short() : 'old ' + x;
    if (!o.plugged)
      return n
        ? `${['', 'One part', 'Two parts', 'Three parts'][n]} changed. Plug it in, and watch the light.`
        : 'The old parts are all back. Change one, then plug it in.';
    if (o.fixing)
      return [
        both(
          'Swap the broken part for a new one, then plug it in. Only that one!',
          'Fit one new part, and plug it in. Leave the two that work alone.',
        ),
        on
          ? `That is it! The ${name()} is back. ${tale().back}`
          : `No light. The ${x} was fine. Put it back, and change the broken part.`,
        on
          ? 'It works. But one of those old parts was fine as well. Put that one back.'
          : 'No light. Those two were fine. Put them back, and change the broken part.',
        'It works. But two of those old parts were fine as well. Put them back.',
      ][n];
    if (!n)
      return o.tested
        ? `That is how we found it. No light. ${o.known ? 'Go and tell Beacon which part is broken.' : 'Now change one part.'}`
        : both(
            'This is how we found it. No light. Swap <b>one</b> part for one with a ✓. Those all work. Then plug it in.',
            'Three old parts, no light. Time for a <b>swap test</b>: change one part for one you know works, and see if that fixes it. Everything with a ✓ works.',
          );
    if (n === 1 && on)
      return both(
        'The light is on! And you changed only one part. So now you know which one. Go and tell Beacon.',
        'One change, and the light came on. That is proof. Take it to Beacon.',
      );
    if (n === 1)
      return (
        both(`No light. So it is not the ${x}. `, `No light, so the ${x} is not the problem. `) +
        (o.known
          ? 'But you already know which part it is. Go and tell Beacon.'
          : o.ruled === 2
            ? both('That leaves one. Try it, to be sure.', 'That leaves one. Test it before you tell Beacon.')
            : both(
                `Put the ${old} back, then try another part.`,
                `Put the ${old} back before you change anything else.`,
              ))
      );
    if (n === 2 && !on)
      return both(
        'Two good parts, and still no light. So it has to be the old one. Go and tell Beacon.',
        'Two parts that work, and still no light. That leaves one. Take it to Beacon.',
      );
    if (o.known) return 'It works. But you already know which part was broken. Go and tell Beacon.';
    return n === 2
      ? both(
          'Good! Which one was it? You changed two parts. Put one back, and plug it in again.',
          'Good! Which one was it? You changed two parts, and the light cannot say which. Put one back, and test again.',
        )
      : 'Three good parts. Of course it works! Put the old ones back, one at a time.';
  }
  function bench(fixing) {
    S.bench = { device: 0, cable: 0, socket: 0 }; // Spool puts the old parts back every time
    let started = false,
      plugged = true, // both ends of the cable are in, and the light has had its say
      due = 0, // the timer between the click of the plugs and the light
      shown = false; // what the light is doing
    const tested = () => S.clues.filter((c) => /^(t|only):/.test(c)),
      now = () => ({
        fixing,
        plugged: plugged && !due,
        known: S.tasks.test,
        tested: started || tested().length,
        ruled: tested().filter((c) => !proves(c)).length,
      }),
      quote = (s, kind) => `<div ${kind}><p>“${s}”</p></div>`,
      every = [false, true].flatMap((known) =>
        [0, 2].flatMap((ruled) => {
          const o = { fixing, known, ruled, plugged: 1 };
          return [
            says(0, false, '', o),
            says(0, false, '', { ...o, tested: 1 }),
            ...SLOTS.map((k) => says(1, false, k, o)),
            says(1, true, '', o),
            says(2, true, '', o),
            says(2, false, '', o),
            says(3, true, '', o),
          ];
        }),
      ); // the panel is as tall as the longest of them, so it never jumps
    show(
      `<h2 style="padding-right:54px">${fixing ? `Fix the ${name()}` : 'Test bench'}</h2><div class="status"><span id="light"></span><span id="many"></span></div><div class="bench"><canvas aria-hidden="true"></canvas>${SLOTS.map((k) => `<button data-swap="${k}"></button>`).join('')}</div><div class="says"><canvas id="pic"></canvas><div class="tip words"><div id="log" aria-live="polite"></div>${every.map((s) => quote(s, 'class="most" aria-hidden="true"')).join('')}</div></div><div class="row">${btn('plug', 'Plug it in')}${btn('ok', '')}${READ()}</div>`,
      { wide: 1, close: !fixing },
    );
    botIcon($('#pic'), 'spool');
    const log = $('#log'),
      ok = $('#ok'),
      plugs = $('#plug'),
      box = panel.querySelector('.bench'),
      cv2 = box.querySelector('canvas'),
      at = (k) => panel.querySelector(`[data-swap=${k}]`),
      /* what is written under a part. i is 1 for the one that works. Mending a device means a new part inside it */
      label = (k, i, up) =>
        k !== 'device'
          ? { cable: ['Old cable', 'New cable'], socket: ['Old socket', 'Good socket'] }[k][i]
          : !fixing
            ? cap(i ? 'Your laptop' : name())
            : up
              ? cap(name())
              : i
                ? `New ${short()} part`
                : `Old ${short()} part`,
      game = S,
      lock = {}; // a part that has just been swapped is left alone for a moment, however fast somebody taps
    let since = -9; // when it was plugged in
    const fixed = () => fixing && shown && changed().length === 1;

    function paint() {
      const n = changed().length,
        o = now(),
        light = $('#light');
      light.className = !o.plugged ? '' : shown ? 'yes' : 'not';
      light.textContent = !o.plugged ? 'Not plugged in' : shown ? '✓ Link light on' : '✕ Link light off';
      $('#many').textContent = `Parts changed: ${n}`;
      for (const k of SLOTS) {
        const i = S.bench[k];
        at(k).setAttribute('aria-label', `${label(k, i, 1)} on the bench. Swap it for: ${label(k, 1 - i)}`);
      }
      log.innerHTML = `<p>“${says(n, shown, changed()[0], o)}”</p>`;
      plugs.setAttribute('aria-disabled', plugged);
      plugs.className = fixing || !o.known ? 'go' : '';
      plugs.hidden = fixed();
      ok.innerHTML = fixing ? 'Done' : (o.known ? 'Tell Beacon' : 'Leave the bench') + '<kbd>E</kbd>';
      ok.className = fixing || o.known ? 'go' : '';
      ok.hidden = !!fixing && !fixed();
    }
    function swap(k) {
      if (performance.now() < (lock[k] || 0) || fixed()) return;
      land();
      lock[k] = performance.now() + 450;
      S.bench[k] = S.bench[k] ? 0 : 1;
      started = true;
      plugged = shown = false;
      tone(1300, 0.04, 0, 'square', 0.05);
      paint();
    }
    plugs.onclick = () => {
      if (plugged) return;
      plugged = true;
      since = t;
      for (const w of [0.1, 0.18]) tone(1900, 0.03, still ? 0 : w, 'square', 0.07); // one click for each end
      due = setTimeout(land, still ? 0 : 600);
      plugs.setAttribute('aria-disabled', true);
    };
    /* the light has its say. If the next swap, or closing the panel, comes too soon to have seen it, the test still counts */
    function land() {
      if (!due || S !== game) return;
      clearTimeout(due);
      due = 0;
      shown = lit();
      const mine = changed(),
        test =
          mine.length === 1
            ? 't:' + part(mine[0])
            : mine.length === 2 && !shown && 'only:' + part(SLOTS.find((k) => !S.bench[k]));
      if (!fixing && test) {
        if (proves(test)) S.tasks.test = true;
        learn(test);
        list();
      }
      if (shown) [880, 1319].forEach((f, i) => tone(f, 0.6, i * 0.12, 'triangle', 0.13));
      else tone(140, 0.22, 0, 'sine', 0.2, 90);
      if (!log.isConnected) return;
      const here = document.activeElement === plugs;
      if (fixed()) sprung(); // whoever is still tapping meant the button that was there
      paint();
      if (fixed() || (here && S.tasks.test)) ok.focus({ preventScroll: true });
    }

    /* drag a part to the other half of its own column. Or tap the column, which is also how the keyboard does it */
    let drag = null, // { k, i: which of the two parts, id, x, y, from, moved }
      dropped = -Infinity;
    const spot = (e) => {
        const r = box.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
      },
      half = () => box.clientHeight * 0.56,
      col = (x) => SLOTS[Math.max(0, Math.min(2, Math.floor((x / box.clientWidth) * 3)))];
    for (const k of SLOTS) {
      const b = at(k);
      b.onclick = () => performance.now() - dropped > 150 && swap(k); // not the click that ends a drag
      b.onpointerdown = (e) => {
        if (drag || e.button || fixed()) return;
        const p = spot(e),
          up = p.y < half();
        drag = { k, up, i: up ? S.bench[k] : 1 - S.bench[k], id: e.pointerId, from: p, ...p };
        try {
          b.setPointerCapture(e.pointerId);
        } catch (_) {}
      };
      b.onpointermove = (e) => {
        if (drag?.id !== e.pointerId) return;
        Object.assign(drag, spot(e));
        if (drag.moved || Math.hypot(drag.x - drag.from.x, drag.y - drag.from.y) < 7) return;
        drag.moved = 1;
        sfx.key();
      };
      b.onpointerup = (e) => {
        if (drag?.id !== e.pointerId) return;
        const d = drag,
          now = d.y < half();
        drag = null;
        if (!d.moved) return;
        dropped = performance.now();
        if (now === d.up) return; // let go where it came from: it goes back
        if (!now || col(d.x) === k) return swap(k);
        tone(95, 0.16, 0, 'sine', 0.3, 60); // a soft thud
        log.innerHTML = `<p>“That does not go there. The ${{ device: 'device goes on the left', cable: 'cable goes in the middle', socket: 'socket goes on the right' }[k]}.”</p>`;
      };
      b.onpointercancel = () => (drag = null);
    }
    ok.onclick = () => {
      if (!fixing) return shut();
      cured();
      delete S.off[dev()];
      if (dev() === 'cargo') say('crumb', 'I KNEW it was clocks.');
      finish(dev());
    };
    if (fixing) sprung();
    else after = land;
    choices('[data-swap], #plug, #ok');
    paint();
    keysFor();

    /* ---- the picture ---- */
    const pos = {}; // where each part is now. It is always on its way to somewhere
    const art = {
      device(g, i, up) {
        if (fixing && !up) return board(g, i);
        const d = i && !fixing ? spare() : dev(),
          off = up && !shown;
        if (d === 'laptop') {
          g.translate(0, 96);
          g.scale(1.4, 1.4);
          return laptop(g, t, { down: off });
        }
        const s = { cargo: up ? 0.8 : 0.66, chelm: up ? 0.5 : 0.42, autopilot: up ? 0.7 : 0.58 }[d];
        g.translate(0, up ? 50 : 42);
        g.scale(s, s);
        GEAR[d](g, t, { down: off });
      },
      socket(g, i, up) {
        g.translate(0, 46);
        g.scale(0.84, 0.84);
        GEAR.socket(g, 1, { on: up && shown });
        if (!i) P(g, 'M-40 -8L-26 -8M26 -104H40', null, 3, '#2b3531'); // it has been there a while
      },
    };
    function scene(g, w, h, secs) {
      const s = Math.max(0.6, Math.min(1.2, w / 500, h / 330)),
        x = { device: w / 6, cable: w / 2, socket: (w * 5) / 6 },
        line = h * 0.56,
        top = 24 * s + (line - 58 * s) / 2 + 4,
        low = line + 10 + (h - line - 34 * s) / 2 + 4,
        plugY = top + 18 * s, // how high the cable runs
        left = x.device + 62 * s,
        right = x.socket - 14 * s,
        held = drag?.moved ? drag : null,
        over = held && held.y < half() && col(held.x) === held.k,
        ease = (from, n) => (still ? 1 : Math.max(0, Math.min(1, (t - from) / n)));
      // the bench, and the shelf under it
      R(g, -10, -10, w + 20, line + 10, 0, '#33403a', 0);
      R(g, -10, line, w + 20, h, 0, '#1a211e', 0);
      R(g, -10, line - 5, w + 20, 11, 0, '#b5672c', 3.5);
      g.textAlign = 'left';
      for (const [s1, y] of [
        ['On the bench', 15],
        ['On the shelf', line + 20],
      ]) {
        g.font = '600 14px "Chakra Petch","Trebuchet MS",sans-serif';
        g.textBaseline = 'middle';
        g.fillStyle = '#b9c6b6';
        g.fillText(s1, 10, y);
      }
      if (held && !held.up)
        R(g, x[held.k] - w / 6 + 6, 26, w / 3 - 12, line - 36, 12, over ? '#f5a92f33' : null, over ? 6 : 4, '#ffc45c');
      const gone = held?.up && held.k;
      /* the socket on the side of the device */
      const port = () => {
        g.save();
        g.translate(left + 6 * s, plugY);
        g.scale(s, s);
        R(g, -40, -22, 40, 44, 5, '#59665f', 4);
        R(g, -26, -13, 28, 26, 2, '#0b1110', 3);
        g.restore();
      };
      const bright = !gone && shown ? ease(since + 0.6, 0.25) : 0;
      const draw = (k, i) => {
        const mine = held && held.k === k && held.i === i,
          up = S.bench[k] === i,
          rest = {
            x: k === 'cable' && up ? (left + right) / 2 : x[k],
            y: up ? (k === 'cable' ? plugY : top) : low,
            half: k === 'cable' && up ? (right - left) / 2 / s + (plugged ? 18 : -6) : Math.min(78, w / 6 / s - 8),
          },
          to = mine ? { ...rest, x: held.x, y: held.y, half: Math.min(78, w / 6 / s - 8) } : rest,
          q = (pos[k + i] ??= { ...to }),
          e = still ? 1 : 1 - Math.exp(-secs * (mine ? 40 : 13));
        for (const a of ['x', 'y', 'half']) q[a] += (to[a] - q[a]) * e;
        // a little jump from a part that works, to say where it goes
        const idle = !started && !fixing && !drag && !still && i && !up,
          dy = idle ? -(Math.max(0, Math.sin(t * 2.4 - SLOTS.indexOf(k) * 0.9)) ** 4) * 14 * s : 0;
        g.save();
        g.translate(q.x, q.y + dy);
        g.scale(s, s);
        k === 'cable' ? lead(g, i ? SPARE : hue(), q.half) : art[k](g, i, up && !mine);
        g.restore();
      };
      for (const k of SLOTS)
        for (const i of [0, 1]) if (S.bench[k] === i && !(held?.k === k && held.i === i) && k !== 'cable') draw(k, i);
      if (gone !== 'device') port();
      for (const i of [0, 1]) if (S.bench.cable === i && !(held?.k === 'cable' && held.i === i)) draw('cable', i);
      /* a link light at each end */
      for (const [k, px, py] of [
        ['device', left - 14 * s, plugY - 36 * s],
        ['socket', x.socket + 18 * s, top - 24 * s],
      ])
        if (gone !== k) {
          g.save();
          g.translate(px, py);
          g.scale(s * 0.8, s * 0.8);
          linkLight(g, 0, 0, bright, t);
          g.restore();
        }
      /* and inside the loop of the cable, whether it works */
      if (plugged && !due && !gone) {
        const [mx, my] = [pos['cable' + S.bench.cable].x, plugY - 27 * s];
        C(g, mx, my, 11 * s, shown ? '#2f8f4e' : '#e5482f', 3);
        sign(g, mx, my, shown, s * 0.9);
      }
      for (const k of SLOTS)
        for (const i of [0, 1]) if (S.bench[k] !== i && !(held?.k === k && held.i === i)) draw(k, i);
      /* a name under each, with a tick if it is known to work */
      for (const k of SLOTS)
        for (const i of [0, 1]) {
          const up = S.bench[k] === i,
            y = up ? line - 20 : h - 15,
            text = label(k, i, up);
          let size = 16;
          g.font = `600 ${size}px "Chakra Petch","Trebuchet MS",sans-serif`;
          const wide = g.measureText(text).width;
          size = Math.min(16, (size * (w / 3 - 34)) / wide);
          const real = (wide * size) / 16;
          R(g, x[k] - real / 2 - 21, y - 12, real + 42, 25, 7, '#0c1210', 0);
          const bx = x[k] - real / 2 - 9;
          C(g, bx, y, 8.5, i ? '#2f8f4e' : '#f5a92f', 0);
          if (i) sign(g, bx, y, 1, 0.75);
          else T(g, '?', bx, y + 1, 14, '#1a1405');
          T(g, text, x[k] + 9, y + 1, size, '#eef2e6');
        }
      if (held) draw(held.k, held.i);
    }
    /* a tick or a cross */
    const sign = (g, x, y, yes, s) => {
      g.save();
      g.translate(x, y);
      g.scale(s, s);
      P(g, yes ? 'M-6 0L-2 5L6 -5' : 'M-5 -5L5 5M5 -5L-5 5', null, 3.5, '#fff');
      g.restore();
    };
    let before = t;
    (function animate() {
      if (!log.isConnected || shade.hidden) return;
      const secs = t - before;
      before = t;
      redraw(cv2, (g, w, h) => scene(g, w, h, secs));
      requestAnimationFrame(animate);
    })();
  }

  const BENCH = [CX + 930, 440]; // Spool's test bench, against the back wall of the cargo bay

  MISSIONS.plug = {
    name: 'Plug It In',
    level: 5,
    learn: 'How to find a fault: change one part at a time for one you know works.',
    words: ['swap test', 'hardware'],
    remind: ['network', 'cable', 'light', 'router'],
    place: 'cargo',
    night: 0.15,
    judge: 'beacon', // who hears the proof, by the captain's chair
    state() {
      const first = !record(me(), 'plug').plays, // everybody starts with the same one
        device = first ? 'cargo' : pick(Object.keys(TALE));
      return {
        x: CX + 1090,
        y: 700,
        c: { device, culprit: first ? 'cable' : pick([device, 'cable', 'socket']) },
        off: { [device]: 1 },
        bench: {},
        tasks: { test: false }, // the bench has shown which part it is
      };
    },
    get places() {
      return {
        crumb: tale().crumb,
        spool: [BENCH[0] - 60, 570], // by the bench
        beacon: [CX + 1370, 640],
        ledger: [CX + 700, 590],
      };
    },
    things: () => ({
      cable: { name: 'Ethernet cable', x: tale().cable[0], y: tale().cable[1], hw: 34, kind: 'spot', flat: true },
      bench: { name: 'test bench', x: BENCH[0], y: BENCH[1], hw: 48, kind: 'spot', solid: true },
    }),
    open() {
      const t = tale();
      show(
        `${head(both(...t.head))}<p class="tip">“${
          t.open
            ? both(...t.open)
            : both(
                `I’m Spool. The ${name()} says “Not connected”. ${t.why} One part is broken. Help me find out which.`,
                `I’m Spool. The ${name()} has dropped off the network. ${t.why} It is the ${short()}, its cable or its socket. Find out which, and prove it.`,
              )
        }”</p><ul class="clues">${CONTROLS}<li><b>Solve it:</b> look at all three parts, then try them on my test bench. What you find out is saved in Intel.</li></ul>${START('Let’s go')}`,
        { play: 1 },
      );
      botIcon($('#pic'), 'spool');
      $('#ok').onclick = shut;
    },
    todo() {
      const n = (S.seen[dev()] ? 1 : 0) + (S.seen.cable ? 1 : 0);
      return [
        [n === 2, `Look at the ${name()} and its cable ${where()} (${n} of 2)`],
        [S.seen.crouter, 'Look at its socket on the router in the cockpit'],
        [S.tasks.test, 'Find the broken part at the test bench in the cargo bay'],
        [S.fixed, 'Prove it to Beacon by the captain’s chair'],
      ];
    },
    mark: (id) => ([dev(), 'cable', 'crouter'].includes(id) ? !S.seen[id] : id === 'bench' && !S.tasks.test),
    label: (id) => ({ cable: `${cap(short())}’s cable` })[id],
    action: (id) =>
      ({
        [dev()]: `Look at the ${short()}`,
        cable: 'Look at the cable',
        crouter: 'Look at the socket',
        bench: 'Use the test bench',
      })[id],
    use(id) {
      if (NAMES[id]) devicePanel(id);
      else if (id === 'cable') cablePanel();
      else if (id === 'crouter') socketPanel();
      else if (id === 'bench') bench();
      else {
        if (id === 'crumb' || (pro() && id === gossip())) learn(id);
        return false;
      }
      return true;
    },
    crew: () => ({
      beacon: both(
        `I hear plenty from the crates. Nothing from the ${short()}. Find the broken part, then prove it to me.`,
        'Bring me one test I can believe. I do not need a theory.',
      ),
      spool:
        pro() && gossip() === 'spool'
          ? `Somebody moved that ${short()} yesterday. I do not like it when things get moved.`
          : both(
              `Three parts: the ${short()}, its cable and its socket. One of them is broken. Try them on my test bench.`,
              'My spares all work. I checked them this morning. So change one thing, and watch the light.',
            ),
      ledger:
        pro() && gossip() === 'ledger'
          ? 'That is the oldest socket on the router. I have the receipt.'
          : 'I have counted the spare parts. I want them all back.',
      crumb: 'I know how this looks. I drove past that cable. I did not drive over it.',
    }),
    clue(id) {
      const [test, d] = id.split(':'),
        it = called(d || '');
      if (test === 'only') return `Test bench: good parts everywhere except the ${it}. Still no light.`;
      if (test === 't' && d === S.c.culprit) return `Test bench: with only the ${it} changed, the link light came on.`;
      if (id === 't:' + dev())
        return `Test bench: your laptop on the ${short()}’s cable. No light, so it is not the ${short()}.`;
      return {
        't:cable': `Test bench: a new cable for the ${short()}. No light, so it is not the cable.`,
        't:socket': `Test bench: the ${short()}’s cable in a socket that works. No light, so it is not the socket.`,
        ['d:' + dev()]: `${cap(name())}: turned on, but not connected. Its link light is off.`,
        cable: 'The cable: no cuts, no kinks. Looks fine.',
        socket: 'The socket: clean, and nothing stuck in it. Its link light is off.',
        crumb: 'Crumb was seen near the cable.',
        ledger: 'Ledger: that is the oldest socket on the router.',
        spool: `Spool: somebody moved the ${short()} yesterday.`,
      }[id];
    },
    hints: () =>
      S.tasks.test
        ? [
            'You have the proof. Take it to Beacon by the captain’s chair.',
            'Pick the clue from the test bench that points at one part.',
          ]
        : [
            'Use the test bench. Change one part at a time, and watch the link light.',
            `Looks can fool you. Try changing only the ${called(S.c.culprit)}.`,
          ],
    debrief: {
      clues: 1,
      ask: 'Which part is broken?',
      names: { socket: 'socket' },
      suspects: () => [dev(), 'cable', 'socket'],
      need: () => [!S.tasks.test && 'find the broken part at the test bench in the cargo bay'].filter(Boolean),
      problem: () => `The ${name()} is not connected. ${tale().why}`,
      alibi: (d) =>
        ({
          cable: 'Put a working part at each end of me and look at the light. I carry messages just fine.',
          socket: 'Plug something that works into me and look at my light. I am old, not broken.',
        })[d] || 'Give me a cable and a socket that work, and look at my light. I am wide awake.',
      weak([id], d) {
        if (proves(id)) return '';
        const [test, x] = id.split(':');
        if (test === 't') return `That shows it is not the ${called(x)}. Now show me that it is the ${called(d)}.`;
        return (
          {
            cable:
              d === 'cable'
                ? 'It looks fine? Then why did you pick it? Show me a test.'
                : 'That is about the cable. Show me a test.',
            crumb: 'Driving past a cable does not break it. Show me a test.',
            ledger: 'Old is not the same as broken. Show me a test.',
            spool: 'Moving a thing does not mean you broke it. Show me a test.',
          }[id] || 'That is what went wrong. It does not say which part did it. Show me a test.'
        );
      },
      solved: (d) =>
        (({
          cable: both(
            'A wire has snapped inside the cable, where nobody can see it. That happens to old cables.',
            'One of the thin wires inside the cable has snapped. From the outside it looks perfect. Cables get bent in the same place for years, and one day a wire gives up.',
          ),
          socket: both(
            'A tiny metal strip inside the socket has worn out. You cannot see it from the front.',
            'One of the tiny metal strips inside the socket has worn out and no longer touches the plug. From the front it looks perfect.',
          ),
        })[d] ||
          both(
            `The part of the ${short()} that the cable plugs into has stopped working. The rest of it is fine.`,
            `The ${short()} works, but the part inside it that talks to the cable has burnt out. Nobody needs a new ${short()}, only a new part.`,
          )) + (S.clues.includes('crumb') ? ' Crumb is in the clear.' : ''),
      fix: () => bench(true),
    },
    card: () => ({
      badge: 'Fault found',
      learned: both(
        `You changed <b>one part at a time</b> for one you knew worked. That is a <b>swap test</b>. The ${short()}, the cable and the socket are <b>hardware</b>: the parts you can touch.`,
        'A <b>swap test</b>: change one part for one you know works, and see if that fixes it. Change two at once and you cannot tell which one it was. <b>Hardware</b> is the parts you can touch, and it can break without looking broken.',
      ),
      ownEasy: 'Some broken cables still light the link light, but messages go missing on the way.',
      own: 'A damaged cable can leave the link light on while messages go missing. And really, you carry the spares to the fault, not the parts to a bench.',
      home: 'With a parent, find something at home that you could fix by swapping one part. A torch with a flat battery will do.',
      last: `nice ${NAMES[S.c.culprit] ? 'part' : S.c.culprit}.`,
    }),
  };
}
