/* ---------- mission: Welcome Aboard. Carry the laptop to your desk, plug it in, send Juno a hello ---------- */
{
  const both = (easy, full) => (pro() ? full : easy); // Recruit words, Operator words
  const CABLES = ['power', 'net'],
    joined = () => !!S.plugs.net,
    allIn = () => CABLES.every((k) => S.plugs[k]);

  /* ---- the laptop's screen ---- */
  const battery = () => {
    const n = Math.floor(S.charge);
    return `<span><svg viewBox="0 0 46 24" aria-hidden="true"><rect x="2" y="2" width="38" height="20" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><rect x="41" y="8" width="5" height="8" rx="1.5" fill="currentColor"/><rect x="6" y="6" width="${Math.max(3, (30 * n) / 100)}" height="12" fill="${n < 15 ? '#f5a92f' : '#8ff0a0'}"/>${S.plugs.power ? '<path d="M25 1L13 14h8l-3 9 13-14h-8z" fill="#ffe3ae" stroke="#0c1210" stroke-width="2"/>' : ''}</svg>Battery ${n}%</span>`;
  };
  const link = (on = joined()) =>
    on ? '<span class="yes">✓ Connected</span>' : '<span class="not">✕ Not connected</span>';

  function laptopPanel() {
    const tried = S.tried && !joined();
    show(
      `<h2 style="padding-right:54px">Your laptop</h2><div class="lap${tried ? ' stuck' : ''}"><div class="status">${battery()}${S.tried || joined() ? link() : ''}</div><div class="mail"><svg viewBox="0 0 60 44" aria-hidden="true"><rect x="3" y="3" width="54" height="38" rx="5" fill="#fff6e0" stroke="#0c1210" stroke-width="4"/><path d="M5 7l25 19L55 7" fill="none" stroke="#0c1210" stroke-width="4" stroke-linejoin="round"/></svg><p>To: Juno<br><b>Hello!</b></p></div></div><p class="tip" id="log">${
        joined()
          ? 'Everything is plugged in. Your hello is ready to go.'
          : tried
            ? both(
                '<b>Not connected.</b> Nothing is plugged in, so your hello has no way out.',
                '<b>Not connected.</b> The laptop works, but nothing joins it to the ship. Your hello has no way out.',
              )
            : both(
                'It is running on its battery. Try sending Juno a hello.',
                'It is running on battery, 9% left. Try sending Juno a hello.',
              )
      }</p><div class="row">${tried ? btn('look', 'Look behind the desk', 1) : btn('send', 'Send hello', 1)}${READ()}</div>`,
    );
    if (tried) $('#look').onclick = plugPanel;
    else
      $('#send').onclick = () => {
        if (joined()) return send();
        S.tried = 1;
        sfx.no();
        laptopPanel();
      };
    keysFor(tried ? '#look' : '#send');
  }
  /* start the keyboard on the useful button, and do not let a held Enter press one button after another */
  function keysFor(first) {
    $(first).focus({ preventScroll: true });
    panel.querySelectorAll('button').forEach((b) =>
      b.addEventListener('keydown', (e) => {
        if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault();
      }),
    );
  }

  /* ---- behind the desk: two plugs, two sockets ---- */
  const bolt = (g, x, y, s) => {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    P(g, 'M4 -16L-10 3H-1L-4 16L10 -3H1Z', '#f5a92f', 3 / s);
    g.restore();
  };
  /* each plug is seen from a little above, so its end shows the shape that has to match */
  const PLUG = {
    power(g) {
      P(g, 'M0 50C0 84 8 80 8 120', null, 17);
      P(g, 'M0 50C0 84 8 80 8 120', null, 9, '#6a756c');
      R(g, -21, -2, 42, 60, 9, '#4c5952');
      P(g, 'M-21 48H21', null, 3);
      P(g, 'M-15 -46V0H15V-46Z', STEEL);
      P(g, 'M-11 -40V-3', null, 5, '#ffffff77');
      C(g, 0, -46, 16, '#dfe6da', 4, INK, 11);
      C(g, 0, -46, 6.5, INK, 0, INK, 4.5);
      bolt(g, 0, 25, 1.05);
    },
    net(g) {
      P(g, 'M0 50C0 84 -8 80 -8 120', null, 17);
      P(g, 'M0 50C0 84 -8 80 -8 120', null, 9, HUE.laptop);
      P(g, 'M-15 36H15L10 66H-10Z', HUE.laptop);
      R(g, -29, -36, 58, 76, 4, '#dfe9dd');
      P(g, 'M-29 -36L-23 -58H23L29 -36Z', '#b9c6b6');
      for (let i = 0; i < 8; i++) P(g, `M${-18.5 + i * 5.3} -55V-40`, null, 3, '#c98a1c');
      R(g, -11, -22, 22, 56, 4, '#b9c6b6', 3.5); // the little clip
      P(g, 'M-11 -10H11', null, 3);
      P(g, 'M-24 -28V30', null, 4, '#ffffffaa');
    },
  };
  /* the end of a plug that is pushed in: we see its back, and the cable hanging down */
  const PUSHED = {
    power(g) {
      P(g, 'M0 6C0 60 8 60 8 110', null, 17);
      P(g, 'M0 6C0 60 8 60 8 110', null, 9, '#6a756c');
      C(g, 0, 0, 25, '#4c5952');
      C(g, 0, 0, 17, null, 2.5, '#0005');
      bolt(g, 0, 0, 0.85);
    },
    net(g) {
      R(g, -27, -25, 54, 46, 4, '#dfe9dd');
      P(g, 'M0 6C0 60 -8 60 -8 110', null, 17);
      P(g, 'M0 6C0 60 -8 60 -8 110', null, 9, HUE.laptop);
      R(g, -14, -13, 28, 30, 5, HUE.laptop);
      P(g, 'M-9 -4H9M-9 5H9', null, 2.5, '#0006');
    },
  };
  const HOLE = {
    power(g) {
      C(g, 0, 0, 31, '#dfe6da');
      C(g, 0, 0, 22, '#0b1110', 3.5);
      C(g, 0, 0, 6, STEEL, 2.5);
    },
    net(g) {
      P(g, 'M-36 -33H36V29H15V40H-15V29H-36Z', '#dfe6da');
      P(g, 'M-28 -25H28V21H9V31H-9V21H-28Z', '#0b1110', 3.5);
      for (let i = 0; i < 8; i++) P(g, `M${-18.5 + i * 5.3} -23V-9`, null, 2.5, '#c98a1c');
    },
  };
  /* the little light beside the square socket. on goes from 0 to 1 */
  function light(g, x, y, on, t) {
    if (on) {
      const q = g.createRadialGradient(x, y, 2, x, y, 62);
      q.addColorStop(0, `rgba(120,255,160,${0.75 * on})`);
      q.addColorStop(1, 'rgba(120,255,160,0)');
      C(g, x, y, 62, q, 0);
      const a = still ? 1 : (t * 0.8) % 1;
      if (!still) C(g, x, y, 14 + a * 26, null, 3, `rgba(170,255,190,${(1 - a) * 0.8 * on})`);
      for (let i = 0; i < 8; i++) {
        const c = Math.cos((i * Math.PI) / 4),
          s = Math.sin((i * Math.PI) / 4);
        P(
          g,
          `M${(x + c * 17).toFixed(1)} ${(y + s * 17).toFixed(1)}l${(c * 8).toFixed(1)} ${(s * 8).toFixed(1)}`,
          null,
          3.5,
          '#c9ffd6',
        );
      }
    }
    R(g, x - 10, y - 10, 20, 20, 4, on ? '#5dff92' : '#1b2a23', 4);
    if (on) R(g, x - 5, y - 6, 6, 6, 1, '#ffffffdd', 0);
  }

  /* like icon(), but for every frame: the canvas keeps its size, which costs far less */
  function redraw(cv, fn) {
    const d = Math.min(devicePixelRatio || 1, 2),
      w = cv.clientWidth,
      h = cv.clientHeight,
      g = cv.getContext('2d');
    if (cv.width !== Math.round(w * d)) {
      cv.width = Math.round(w * d);
      cv.height = Math.round(h * d);
    }
    g.lineCap = g.lineJoin = 'round';
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, w, h);
    fn(g, w, h);
  }
  const NAME = {
    plug: { power: 'Round plug', net: 'Square plug' },
    hole: { power: 'Round socket', net: 'Square socket' },
    fitted: { power: 'Power cable', net: 'Ethernet cable' },
  };
  /* what a cable does. `alone` is true while the other one is not in yet, `lit` once the link light is on */
  const about = (k, alone, lit) =>
    k === 'power'
      ? both(
          'That is the <b>power cable</b>. It brings electricity. The battery is filling up.',
          'That is the <b>power cable</b>. It brings electricity and nothing else.',
        ) +
        (alone
          ? both(
              ' Still not connected, though.',
              ' The battery is charging, but the laptop still says “Not connected”.',
            )
          : '')
      : both(
          'Click! That is an <b>Ethernet cable</b>. It carries messages.',
          'Click. That is an <b>Ethernet cable</b>. It carries messages. This one runs all the way to the server bay.',
        ) +
        (lit
          ? both(
              ' See the green light? That is the <b>link light</b>. The cable works, and something is awake at the other end.',
              ' The green <b>link light</b> means the laptop can feel something turned on at the far end.',
            ) + (alone ? both(' Now the battery, before it runs out.', ' Now the power, before the battery dies.') : '')
          : '');
  function plugPanel() {
    const part = { plug: null, hole: null }, // what is picked so far
      since = {}, // when each plug went in, or bumped against the wrong socket
      order = CABLES.filter((k) => S.plugs[k]); // what is in, first one first
    let lit = joined(), // the light comes on a moment after the click
      bump = ''; // what to say about a wrong socket
    /* always worked out from what is in, so a quick player cannot get one cable's words mixed up with the other's */
    const words = (on, light) => on.map((k) => `<p>${about(k, on.length === 1, light)}</p>`).join('');
    const cards = [
      ['plug', 'power'],
      ['plug', 'net'],
      ['hole', 'net'],
      ['hole', 'power'],
    ];
    show(
      `<h2 style="padding-right:54px">Two plugs, two sockets</h2><div class="status" id="status"></div><div class="cards four plugs">${cards.map(([a, k]) => `<button data-${a}="${k}" aria-pressed="false"><canvas></canvas><span></span></button>`).join('')}</div><div class="tip words"><div id="log" aria-live="polite"></div><div class="most" aria-hidden="true">${words(CABLES, true)}</div></div><div class="row">${btn('send', 'Send hello', 1)}${READ()}</div>`,
      { wide: 1 },
    );
    const at = (a, k) => panel.querySelector(`[data-${a}="${k}"]`),
      log = $('#log');
    $('#send').onclick = send;

    function paint() {
      $('#status').innerHTML = battery() + link(lit);
      for (const [a, k] of cards) {
        const b = at(a, k),
          inn = S.plugs[k];
        b.setAttribute('aria-pressed', part[a] === k);
        b.setAttribute('aria-disabled', !!inn);
        b.className = inn ? (a === 'plug' ? 'used' : 'in') : '';
        b.querySelector('span').textContent = !inn ? NAME[a][k] : a === 'plug' ? 'Plugged in' : NAME.fitted[k];
      }
      log.innerHTML =
        bump ||
        words(order, lit) ||
        both('Tap a plug, then the socket it fits.', 'Match each plug to its socket. Go by the shape.');
      $('#send').disabled = !allIn() || !lit;
    }
    function choose(a, k) {
      if (S.plugs[k]) return;
      part[a] = k;
      sfx.key();
      const { plug, hole } = part;
      if (plug && hole) {
        part.hole = null;
        if (plug === hole) {
          part.plug = null;
          plugIn(plug);
        } else {
          since.bump = t;
          since.which = hole;
          tone(95, 0.16, 0.12, 'sine', 0.3, 60); // a soft thud
          bump = both(
            'That does not fit. Look at the shapes.',
            'Wrong shape. Round goes to round, square goes to square.',
          );
        }
      }
      paint();
    }
    function plugIn(k) {
      S.plugs[k] = 1;
      order.push(k);
      bump = '';
      since[k] = t;
      const click = still ? 0 : 0.16;
      tone(1900, 0.03, click, 'square', 0.07);
      tone(950, 0.05, click + 0.045, 'square', 0.08);
      if (k === 'power') tone(110, 0.5, click + 0.1, 'triangle', 0.1, 220);
      else {
        delete S.off.laptop;
        setTimeout(
          () => {
            if (!log.isConnected) return;
            lit = true;
            since.lit = t;
            [880, 1319].forEach((f, i) => tone(f, 0.6, i * 0.12, 'triangle', 0.13));
            paint();
            next();
          },
          still ? 0 : 900,
        );
      }
      if (allIn()) taskDone('cables');
      list();
      paint(); // before next(), which cannot move to a button that is still disabled
      next();
    }
    /* keep the keyboard somewhere useful once a button is finished with */
    function next() {
      if (!panel.contains(document.activeElement) || document.activeElement === panel) return;
      const k = CABLES.find((c) => !S.plugs[c]);
      if (k) at('plug', k).focus({ preventScroll: true });
      else if (lit) $('#send').focus({ preventScroll: true });
    }
    for (const [a, k] of cards) at(a, k).onclick = () => choose(a, k);
    panel.querySelector('.plugs').onkeydown = (e) => {
      const i = cards.findIndex(([a, k]) => at(a, k) === document.activeElement),
        d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (i < 0 || !d) return;
      e.preventDefault();
      at(...cards[(i + d + 4) % 4]).focus({ preventScroll: true });
    };
    paint();
    keysFor(`[data-plug=${S.plugs.power ? 'net' : 'power'}]`);

    const ease = (from, secs) => (still ? 1 : Math.max(0, Math.min(1, (t - from) / secs)));
    let before = t;
    (function animate() {
      if (!log.isConnected || shade.hidden) return;
      const secs = t - before;
      before = t;
      if (S.plugs.power && S.charge < 100) {
        const was = Math.floor(S.charge);
        S.charge = Math.min(100, S.charge + secs * 1.5);
        if (Math.floor(S.charge) !== was) $('#status').innerHTML = battery() + link(lit);
      }
      for (const [a, k] of cards)
        redraw(at(a, k).querySelector('canvas'), (g, w, h) => {
          const s = Math.min(w / 150, h / 150),
            p = S.plugs[k] ? ease(since[k] ?? -9, 0.16) : 0;
          g.translate(w / 2, h / 2);
          g.scale(s, s);
          if (a === 'plug') {
            if (S.plugs[k]) return P(g, 'M-26 2L-8 22L30 -22', null, 12, '#7fd08a');
            g.translate(0, part.plug === k && !still ? Math.sin(t * 5) * 4 - 4 : 0);
            PLUG[k](g);
            return;
          }
          R(g, -90, -62, 180, 124, 0, '#59665f', 5); // the edge of the laptop
          P(g, 'M-90 -52H90', null, 4, '#ffffff22');
          g.save();
          if (k === 'net') g.translate(-16, 0); // room for the light
          HOLE[k](g);
          if (p === 1) PUSHED[k](g);
          else if (p || since.which === k) {
            // sliding in, or stopping short because it is the wrong shape
            const b = since.which === k && !p ? (t - since.bump) / 0.45 : p;
            if (b < 1 && !(still && !p)) {
              g.save();
              g.translate(0, p ? 120 - p * 80 : 120 - Math.sin(b * Math.PI) * 62);
              PLUG[p ? k : CABLES.find((c) => c !== k)](g);
              g.restore();
            }
          }
          g.restore();
          if (k === 'net') light(g, 46, -20, lit ? ease(since.lit ?? -9, 0.25) : 0, t);
        });
      requestAnimationFrame(animate);
    })();
  }

  /* ---- the hello ---- */
  function send() {
    const name = me().name;
    shut();
    msg(
      'pip',
      both('There it goes, along the cable!', 'Along your cable, through the server bay, and down the helm’s cable.'),
    );
    const [from, to] = [CABLE.laptop[0], CABLE.helm[0]]; // it goes up into the box in the server bay and comes out of another socket
    follow([...rev(CABLE.laptop), [from[0], 170], [to[0], 170], ...CABLE.helm], () => {
      S.tasks.hello = true;
      list();
      say('juno', `Hello, ${name}.`, 'Loud and clear.', ...(pro() ? ['Welcome to the network.'] : []));
      setTimeout(() => finish('helm'), 2200);
    });
  }

  MISSIONS.welcome = {
    name: 'Welcome Aboard',
    level: 1,
    shuttle: true,
    night: 0.16,
    places: { juno: [2270, 420] },
    state: () => ({
      x: 2540, // just inside the outer door
      y: 1115,
      dir: -1,
      carry: 'laptop',
      off: { laptop: 1 },
      plugs: { power: 0, net: 0 },
      charge: 9,
      tasks: { desk: false, cables: false, hello: false },
    }),
    open() {
      show(
        `${head(`Welcome aboard, ${esc(me().name)}`)}<p class="tip">“${both(
          'I’m Juno. Your bunk is in the barracks. Put that laptop on the desk, then send me a hello. I’ll be at the helm.',
          'I’m Juno. Your bunk is in the barracks, at the far left. Set that laptop up and send me a hello over the ship’s network. I’ll be at the helm.',
        )}”</p><ul class="clues">${CONTROLS}</ul>${OK('Let’s go')}`,
        { play: 1 },
      );
      botIcon($('#pic'), 'juno');
      after = () => msg('pip', 'I’m Pip, your drone. Anything people tell you is kept here, in Intel.');
      $('#ok').onclick = shut;
    },
    todo: () => [
      [S.tasks.desk, both('Carry the laptop to your desk, far left', 'Take the laptop to your desk in the barracks')],
      [S.tasks.cables, both('Plug in two cables', 'Plug in both cables')],
      [S.tasks.hello, 'Send Juno a hello'],
    ],
    guide: () => 'laptop',
    label: (id) => id === 'laptop' && 'Your desk',
    action: (id) => id === 'laptop' && (S.carry ? 'Put it down' : 'Use your laptop'),
    use(id) {
      if (id !== 'laptop') return false;
      if (S.carry) {
        S.carry = '';
        near = null;
        useBtn();
        taskDone('desk');
        tone(150, 0.14, 0, 'sine', 0.25, 80);
        puffs.push({ x: DEV.laptop.x, y: DEV.laptop.y - 60, a: 0 });
        mode = 'watch'; // a moment to see it land on the desk
        setTimeout(
          () => {
            tapped = performance.now();
            laptopPanel();
          },
          still ? 0 : 700,
        );
      } else if (S.tried && !allIn()) plugPanel();
      else laptopPanel();
      return true;
    },
    step(dt) {
      if (!S.carry) return;
      S.idle = moving ? 0 : (S.idle || 0) + dt;
      S.walk = (S.walk || 0) + dt;
      const tip = (k, line) => {
        if (S[k]) return;
        S[k] = 1;
        msg('pip', line);
      };
      if (S.idle > 8) tip('told', 'Tap the floor where you want to go. Arrow keys work too.');
      if (S.walk > 40) tip('told2', 'Follow the orange arrow. Your desk is at the far left.');
    },
    crew: () => ({
      juno: both(
        'You found me. Now do it the clever way. Go to your desk and send me a hello.',
        'You walked all the way here to say hello? The network is quicker. Desk. Laptop. Hello.',
      ),
      spool: both(
        'See a little light next to a plug? If it is on, that cable is alive.',
        'First rule of fixing anything: look for the little light by the plug. No light? Start with the cable.',
      ),
      ledger: both(
        `${me().name}. Barracks. One laptop. You are now officially on my list.`,
        `One laptop, two cables, one ${me().name}. I like it when things add up.`,
      ),
      latch: both(
        'New face. I have my eye on you.',
        'Four minutes aboard and you are already carrying our equipment. Noted.',
      ),
      beacon: both(
        'You made it! Your desk is at the far left.',
        'Nearly there. Desk at the far left. Two cables behind it.',
      ),
      crumb: both(
        'I did not scratch that laptop. It came like that.',
        'If anything here is broken, it was like that when I got here.',
      ),
      core: `Welcome aboard, ${me().name}. I am Vega, the ship’s AI. Ask me anything. Except about the airlock.`,
    }),
    asks: [
      [
        'What is a network?',
        () =>
          'Devices joined together so they can send each other messages. This ship has one. Plug your laptop in and it will be part of it.',
      ],
      ['Can I keep a killbot?', () => 'No. You have only been here a few minutes.'],
    ],
    card: () => ({
      patch: 'First hello',
      learned: both(
        'Your laptop joined the ship’s <b>network</b>: devices joined together so they can send each other messages. An <b>Ethernet cable</b> carries the messages. The <b>link light</b> shows the cable is alive.',
        'A <b>network</b> is two or more devices joined so they can pass messages. An <b>Ethernet cable</b> is one way to join them. The <b>link light</b> proves the cable reaches something that is turned on. It does not prove your hello arrived. Juno’s answer did that.',
      ),
      own: 'Your hello went through a box in the server bay that chose which cable to use. You will meet it in level 5.',
      home: 'With a parent, look at the back of your TV or games console. Can you find a square socket like your laptop’s? Is a cable in it? Look, but do not unplug anything.',
    }),
  };
}
