/* ---------- mission: First Hello. On the shuttle: put the laptop on the table, plug it into the box, send Spool a hello ---------- */
{
  const CABLES = ['power', 'net'],
    joined = () => boxLinks().lit.laptop, // both ends of the Ethernet cable are in
    allIn = () => CABLES.every((k) => S.plugs[k]) && joined();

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
      `<h2 style="padding-right:54px">Your laptop</h2><div class="lap${tried ? ' stuck' : ''}"><div class="status">${battery()}${S.tried || joined() ? link() : ''}</div><div class="mail"><svg viewBox="0 0 60 44" aria-hidden="true"><rect x="3" y="3" width="54" height="38" rx="5" fill="#fff6e0" stroke="#0c1210" stroke-width="4"/><path d="M5 7l25 19L55 7" fill="none" stroke="#0c1210" stroke-width="4" stroke-linejoin="round"/></svg><p>To: Spool<br><b>Hello!</b></p></div></div><p class="tip" id="log">${
        joined()
          ? 'Everything is plugged in. Your hello is ready to go.'
          : tried
            ? both(
                '<b>Not connected.</b> Nothing is plugged in, so your hello has no way out.',
                '<b>Not connected.</b> The laptop works, but nothing joins it to the shuttle. Your hello has no way out.',
              )
            : both(
                'It is running on its battery. Try sending Spool a hello.',
                'It is running on battery, 9% left. Try sending Spool a hello.',
              )
      }</p><div class="row">${tried ? btn('look', 'Find the cables', 1) : btn('send', 'Send hello', 1)}${READ()}</div>`,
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
  /* ---- behind the desk: two plugs, two sockets ---- */
  const bolt = (g, x, y, s) => {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    P(g, 'M4 -16L-10 3H-1L-4 16L10 -3H1Z', '#f5a92f', 3 / s);
    g.restore();
  };
  /* each plug points right, and is seen from a little above so its end shows the shape that has to match. 0, 0 is the middle */
  const PLUG = {
    power(g) {
      g.rotate(Math.PI / 2); // drawn pointing up
      R(g, -21, -2, 42, 60, 9, '#4c5952');
      P(g, 'M-21 48H21', null, 3);
      P(g, 'M-15 -46V0H15V-46Z', STEEL);
      P(g, 'M-11 -40V-3', null, 5, '#ffffff77');
      C(g, 0, -46, 16, '#dfe6da', 4, INK, 11);
      C(g, 0, -46, 6.5, INK, 0, INK, 4.5);
      g.rotate(-Math.PI / 2);
      bolt(g, -24, 0, 1.05);
    },
    net(g) {
      g.rotate(Math.PI / 2);
      P(g, 'M-15 36H15L10 66H-10Z', HUE.laptop);
      R(g, -29, -36, 58, 76, 4, '#dfe9dd');
      P(g, 'M-29 -36L-23 -58H23L29 -36Z', '#b9c6b6');
      for (let i = 0; i < 8; i++) P(g, `M${-18.5 + i * 5.3} -55V-40`, null, 3, '#c98a1c');
      R(g, -11, -22, 22, 56, 4, '#b9c6b6', 3.5); // the little clip
      P(g, 'M-11 -10H11', null, 3);
      P(g, 'M-24 -28V30', null, 4, '#ffffffaa');
    },
  };
  const TIP = 58, // from the middle of a plug to its end
    TAIL = 60; // and back to where its cable starts
  /* a plug that is pushed in: we see its back. The cable is drawn between the two halves of this */
  const PUSHED = {
    power: [
      (g) => {
        C(g, 0, 0, 22, '#6a756c', 3.5);
      },
      (g) => {
        C(g, 0, 0, 15, '#2f3a35', 3);
        bolt(g, 0, 0, 0.75);
      },
    ],
    net: [
      (g) => R(g, -27, -25, 54, 46, 4, '#dfe9dd'),
      (g) => {
        R(g, -14, -13, 28, 28, 5, HUE.laptop);
        P(g, 'M-9 -4H9M-9 5H9', null, 2.5, '#0006');
      },
    ],
  };
  /* where each cable comes from: a plate on the ship's wall that says what it brings */
  const PLATE = {
    power(g) {
      R(g, -31, -34, 62, 68, 9, '#f5a92f');
      R(g, -23, -26, 46, 52, 6, '#17130b', 3);
      bolt(g, 0, 0, 1.45);
      R(g, 25, -11, 17, 22, 5, '#4c5952');
    },
    net(g) {
      R(g, -31, -34, 62, 68, 9, HUE.laptop);
      R(g, -23, -26, 46, 52, 6, '#17130b', 3);
      envelope(g, 0, 0, 1.25, '#fff6e0');
      R(g, 25, -11, 17, 22, 5, '#4c5952');
    },
  };
  /* power is thick and black with a yellow stripe. Ethernet is the same green as on the deck */
  const WIRE = {
    power(g, d, on) {
      P(g, d, null, 17);
      P(g, d, null, 10, '#46524c');
      g.save();
      g.lineCap = 'butt';
      g.setLineDash([9, 11]);
      if (on && !still) g.lineDashOffset = -t * 45; // electricity, on its way to the battery
      P(g, d, null, 4, '#f5a92f');
      g.restore();
    },
    net(g, d) {
      P(g, d, null, 15);
      P(g, d, null, 8.5, HUE.laptop);
      P(g, d, null, 2.5, '#ffffff66');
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
  const NAME = {
    plug: { power: 'Power cable', net: 'Ethernet cable' },
    hole: { power: 'Round socket', net: 'Square socket' },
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
          'That is an <b>Ethernet cable</b>. It carries messages.',
          'That is an <b>Ethernet cable</b>. It carries messages.',
        ) +
        (lit
          ? both(
              ' See the green light? That is the <b>link light</b>. The cable works, and something is awake at the other end.',
              ' The green <b>link light</b> means the laptop can feel something turned on at the far end.',
            ) + (alone ? both(' Now the battery, before it runs out.', ' Now the power, before the battery dies.') : '')
          : both(
              ' Now the other end needs somewhere to go.',
              ' One end is in. The other end is loose, so there is still no light.',
            ));
  function plugPanel() {
    const part = { plug: null, hole: null }, // what is picked so far
      since = {}, // when each plug went in, or bumped against the wrong socket
      order = CABLES.filter((k) => S.plugs[k]); // what is in, first one first
    const lit = joined(); // only the box can light it, and the box has its own panel
    let bump = ''; // what to say about a wrong socket
    /* always worked out from what is in, so a quick player cannot get one cable's words mixed up with the other's */
    const words = (on, light) => on.map((k) => `<p>${about(k, on.length === 1, light)}</p>`).join('');
    const cards = [
      ['plug', 'power'],
      ['plug', 'net'],
      ['hole', 'net'],
      ['hole', 'power'],
    ];
    show(
      `<h2 style="padding-right:54px">Two plugs, two sockets</h2><div class="status" id="status"></div><div class="wires"><canvas aria-hidden="true"></canvas>${cards.map(([a, k]) => `<button data-${a}="${k}" aria-pressed="false"><span></span></button>`).join('')}</div><div class="tip words"><div id="log" aria-live="polite"></div><div class="most" aria-hidden="true">${[true, false].map((on) => words(CABLES, on)).reduce((a, b) => (b.length > a.length ? b : a))}</div></div><div class="row">${btn('box', 'Plug in the other end', 1)}${btn('send', 'Send hello', 1)}${READ()}</div>`,
      { wide: 1 },
    );
    const at = (a, k) => panel.querySelector(`[data-${a}="${k}"]`),
      label = (a, k) => (a === 'hole' && S.plugs[k] ? '✓ Plugged in' : NAME[a][k]),
      log = $('#log');
    $('#send').onclick = send;
    $('#box').onclick = boxPanel;

    function paint() {
      $('#status').innerHTML = battery() + link(lit);
      for (const [a, k] of cards) {
        const b = at(a, k),
          inn = S.plugs[k];
        b.setAttribute('aria-pressed', part[a] === k);
        b.setAttribute('aria-disabled', !!inn);
        b.className = inn ? 'in' : '';
        b.querySelector('span').textContent = label(a, k);
      }
      log.innerHTML =
        (bump && `<p>${bump}</p>`) ||
        words(order, lit) ||
        `<p>${both('Drag each plug across to the socket it fits.', 'Drag each plug across to its socket. Go by the shape.')}</p>`;
      $('#send').disabled = !allIn();
      $('#box').hidden = !S.plugs.net || lit;
      $('#send').hidden = !$('#box').hidden;
    }
    function choose(a, k, dropped) {
      if (S.plugs[k]) return;
      part[a] = k;
      sfx.key();
      const { plug, hole } = part;
      if (plug && hole) {
        part.hole = null;
        if (plug === hole) {
          part.plug = null;
          plugIn(plug, dropped);
        } else {
          since.bump = t;
          since.which = hole;
          since.plug = plug;
          tone(95, 0.16, still || dropped ? 0.03 : 0.2, 'sine', 0.3, 60); // a soft thud
          bump = both(
            'That does not fit. Look at the shapes.',
            'Wrong shape. Round goes to round, square goes to square.',
          );
        }
      }
      paint();
    }
    function plugIn(k, dropped) {
      S.plugs[k] = 1;
      order.push(k);
      bump = '';
      since[k] = t;
      const click = still ? 0 : dropped ? 0.07 : 0.26; // it still has to fly across if it was only tapped
      tone(1900, 0.03, click, 'square', 0.07);
      tone(950, 0.05, click + 0.045, 'square', 0.08);
      if (k === 'power') tone(110, 0.5, click + 0.1, 'triangle', 0.1, 220);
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
      else $(lit ? '#send' : '#box').focus({ preventScroll: true });
    }
    /* drag a plug to a socket. Or tap one and then the other, which is also how the keyboard does it */
    const box = panel.querySelector('.wires'),
      cv2 = box.querySelector('canvas');
    let drag = null, // { k, id, x, y, moved }
      dropped = -Infinity;
    const spot = (e) => {
      const r = box.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    /* anywhere on a socket's half of the laptop will do */
    const under = (p) =>
      p.x + p.lead > box.clientWidth * 0.56 && p.x < box.clientWidth + 40 && p.y > -30 && p.y < box.clientHeight + 30
        ? p.y < box.clientHeight / 2 + 15 // the headings take 30
          ? 'net'
          : 'power'
        : null;
    for (const [a, k] of cards) {
      const b = at(a, k);
      b.onclick = () => performance.now() - dropped > 150 && choose(a, k); // not the click that ends a drag
      if (a === 'hole') continue;
      b.onpointerdown = (e) => {
        if (S.plugs[k] || drag || e.button) return;
        drag = { k, id: e.pointerId, lead: e.pointerType === 'mouse' ? 0 : 34, from: spot(e), ...spot(e) }; // a finger must not cover the plug
        try {
          b.setPointerCapture(e.pointerId);
        } catch (_) {}
      };
      b.onpointermove = (e) => {
        if (drag?.id !== e.pointerId) return;
        Object.assign(drag, spot(e));
        if (drag.moved || Math.hypot(drag.x - drag.from.x, drag.y - drag.from.y) < 7) return;
        drag.moved = 1;
        part.plug = k;
        bump = '';
        sfx.key();
        paint();
      };
      b.onpointerup = (e) => {
        if (drag?.id !== e.pointerId) return;
        const d = drag,
          hole = d.moved && under(d);
        drag = null;
        if (d.moved) dropped = performance.now();
        if (hole) choose('hole', hole, 1);
      };
      b.onpointercancel = () => (drag = null);
    }
    box.onkeydown = (e) => {
      const i = cards.findIndex(([a, k]) => at(a, k) === document.activeElement),
        to = { ArrowRight: i % 2 ? 3 : 2, ArrowLeft: i % 2, ArrowDown: i | 1, ArrowUp: i & 2 }[e.key]; // two on the left, two on the right
      if (i < 0 || to === undefined) return;
      e.preventDefault();
      at(...cards[to]).focus({ preventScroll: true });
    };
    paint();
    keysFor(`[data-plug=${S.plugs.power ? 'net' : 'power'}]`);

    const ease = (from, secs) => (still ? 1 : Math.max(0, Math.min(1, (t - from) / secs)));
    const pos = {}; // where each plug is now. It is always on its way to somewhere
    function scene(g, w, h, secs) {
      const s = Math.max(0.7, Math.min(1.15, w / 560, h / 250)),
        top = 30, // room for the two headings
        row = (h - top) / 2,
        y = {
          plug: { power: top + row * 0.38, net: top + row * 1.38 },
          hole: { net: top + row * 0.38, power: top + row * 1.38 },
        },
        wall = 88 * s,
        keys = w > 480 ? 62 * s : 0, // room to see a bit of the keyboard
        hx = w - keys - 96 * s,
        face = hx - 62 * s,
        held = part.plug && !S.plugs[part.plug] && part.plug,
        over = drag?.moved && under(drag),
        draw = (x, y, f) => {
          g.save();
          g.translate(x, y);
          g.scale(s, s);
          f(g);
          g.restore();
        };
      // the ship's wall
      R(g, -10, -10, wall + 10, h + 20, 0, '#3a4641', 4);
      P(g, `M${wall - 7} 0V${h}`, null, 3, '#ffffff1c');
      T(g, 'Shuttle', wall / 2, 18, 15, '#b9c6b6');
      // the laptop: its side, with the sockets in, and the edge of its keys
      R(g, face, 4, w - face + 30, h - 8, 16, '#59665f', 5);
      if (keys) {
        P(g, `M${w - keys} 6H${w + 9}V${h - 6}H${w - keys}Z`, '#75837b', 4);
        for (let i = 0; i < 12; i++)
          R(
            g,
            w - keys + 13 * s + (i % 2) * 27 * s,
            18 + ((i >> 1) * (h - 30)) / 6,
            21 * s,
            (h - 30) / 6 - 7,
            4,
            '#232c28',
            2.5,
          );
      }
      P(g, `M${face + 16} 12H${w}`, null, 4, '#ffffff22');
      T(g, 'Your laptop', (face + w - keys) / 2, 23, 15, '#e6ece2');
      for (const k of CABLES) {
        const open = !S.plugs[k],
          yy = y.hole[k];
        draw(hx, yy, (g) => {
          if (held && open) {
            const a = over === k ? 1 : still ? 0.6 : 0.45 + 0.3 * Math.sin(t * 5);
            R(g, -48, -44, 96, 88, 14, over === k ? '#f5a92f33' : null, over === k ? 6 : 4, `rgba(255,196,92,${a})`);
          }
          HOLE[k](g);
          if (k === 'net') linkLight(g, 64, -20, lit ? ease(since.lit ?? -9, 0.25) : 0, t);
        });
      }
      /* the names go over the wires, but under the plug that is held. The buttons carry the same words for screen readers */
      const names = () => {
        for (const [a, k] of cards) {
          const inn = S.plugs[k],
            size = keys ? 17 : 14.5,
            x = a === 'plug' ? wall + 94 * s : keys ? hx + 8 * s : (face + w) / 2,
            yy = y[a][k] + 46 * s + 11,
            text = label(a, k);
          if (a === 'plug') {
            g.font = '600 ' + size + 'px "Chakra Petch","Trebuchet MS",sans-serif';
            const wide = g.measureText(text).width + 14;
            R(g, x - wide / 2, yy - 13, wide, 25, 7, '#0c1210', 0);
          }
          T(g, text, x, yy, size, a === 'hole' && inn ? '#8ff0a0' : a === 'plug' && k === held ? '#ffd257' : '#eef2e6');
        }
      };
      // plugs and wires: the one being held goes on top
      for (const k of [...CABLES].sort((a, b) => (a === held) - (b === held))) {
        if (k === held) names();
        const yy = y.plug[k],
          rest = { x: Math.max(w * 0.43, wall + (30 + TIP + TAIL) * s) - TIP * s, y: yy },
          near = (hole) => ({ x: hx - (TIP + 8) * s, y: y.hole[hole] }),
          bumping = since.plug === k && t - since.bump < (still ? 0 : 0.42),
          to = S.plugs[k]
            ? { x: hx - TIP * 0.6 * s, y: y.hole[k] }
            : drag?.moved && drag.k === k
              ? {
                  x: Math.max(wall + 20 * s, Math.min(near('net').x, drag.x + drag.lead)), // its head stops at the socket
                  y:
                    over && !S.plugs[over]
                      ? y.hole[over] + (drag.y - y.hole[over]) * 0.25
                      : Math.max(30, Math.min(h - 30, drag.y)),
                }
              : bumping
                ? near(since.which)
                : rest;
        const q = (pos[k] ??= { ...to }),
          e = still ? 1 : 1 - Math.exp(-secs * (drag?.k === k ? 40 : S.plugs[k] || bumping ? 18 : 11));
        q.x += (to.x - q.x) * e;
        q.y += (to.y - q.y) * e;
        const home = S.plugs[k] && (still || Math.hypot(to.x - q.x, to.y - q.y) < 5 || t - (since[k] ?? -9) > 0.5),
          idle = !S.plugs[k] && !drag && !bumping && !still,
          // a little pull to the right, to say which way they go. The one that is picked bobs instead
          dx = idle && held !== k ? Math.max(0, Math.sin(t * 2.2 + (k === 'net' ? 2 : 0))) ** 3 * 9 * s : 0,
          dy = idle && held === k ? Math.sin(t * 5) * 4 * s : 0,
          [ax, ay] = [wall - 4 * s, yy],
          [bx, by] = home ? [hx, y.hole[k]] : [q.x + dx - TAIL * s, q.y + dy],
          slack = Math.max(10, Math.min(44, (w * 0.62 - Math.hypot(bx - ax, by - ay)) * 0.3)) * s,
          reach = Math.max(72 * s, (bx - ax) * 0.4), // when it hangs slack, this makes a loop
          d = home
            ? `M${ax} ${ay}C${ax + reach} ${ay + slack} ${bx - reach * 0.7} ${by + 64 * s} ${bx} ${by}`
            : `M${ax} ${ay}C${ax + reach} ${ay + slack} ${bx - reach} ${by + slack} ${bx} ${by}`;
        if (home) draw(bx, by, PUSHED[k][0]);
        WIRE[k](g, d, home);
        if (k === 'net' && !ports().laptop)
          draw(wall / 2 + 8 * s, yy, (g) => {
            g.rotate(Math.PI); // its far end, loose, waiting for the box
            g.scale(0.7, 0.7);
            PLUG.net(g);
          });
        else draw(wall / 2 - 2 * s, yy, PLATE[k]);
        if (home) draw(bx, by, PUSHED[k][1]);
        else draw(q.x + dx, q.y + dy, PLUG[k]);
      }
      if (!held) names();
    }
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
      redraw(cv2, (g, w, h) => scene(g, w, h, secs));
      requestAnimationFrame(animate);
    })();
  }

  /* ---- the box: the other end of the Ethernet cable ---- */
  const LIGHT = () =>
      both(
        'Click! Two lights came on. That is the <b>link light</b>. The cable works, and something is awake at the other end.',
        'Click. The <b>link light</b> is on at both ends. Each end can feel something turned on at the other.',
      ),
    LAN = () =>
      both(
        'See the letters? <b>LAN</b> means <b>Local Area Network</b>. That is the small network, here on board. You are part of it now.',
        'The label says <b>LAN</b>, for <b>Local Area Network</b>. Local means nearby: everything joined together on board.',
      );
  function boxPanel() {
    socketPanel({
      title: 'The gateway',
      cable: 'laptop',
      ask: both(
        'This is the gateway. Every cable on board ends here. Find an empty socket.',
        'This is the gateway. Every cable on board ends here. Any empty socket on this side will do.',
      ),
      most: [`${LIGHT()}</p><p>${LAN()}`],
      refuse: (k) => k === 'wan' && 'That is a job for another day.',
      said() {
        S.tags.lan = 1;
        after = () => (S.tags.lan = 2); // the word goes on the floor too, once the panel is shut
        if (allIn()) taskDone('cables');
        return { text: `${LIGHT()}</p><p>${LAN()}`, end: true };
      },
      done: () => (S.plugs.power ? btn('send', 'Send hello', 1) : btn('back', 'Back to your laptop', 1)),
      wire() {
        if ($('#send')) $('#send').onclick = send;
        else $('#back').onclick = plugPanel;
      },
    });
  }

  /* ---- the hello ---- */
  function send() {
    const name = me().name;
    shut();
    msg(
      'pip',
      both('There it goes, along the cable!', 'Along your cable, through the gateway, and along Spool’s cable.'),
    );
    follow(boxTrip('laptop', 'pilot').path, () => {
      S.tasks.hello = true;
      bank();
      list();
      say('spool', `Hello, ${name}.`, 'Loud and clear.', ...(pro() ? ['Welcome to the network.'] : []));
      setTimeout(() => finish('pilot'), 2200);
    });
  }
  function spoolPanel(asked) {
    const line = asked
      ? 'Devices joined together so they can send each other messages. We have a small one in here.'
      : S.tasks.desk
        ? both(
            'See a little light next to a plug? If it is on, that cable is alive.',
            'First rule of fixing anything: look for the little light by the plug. No light? Start with the cable.',
          )
        : both(
            'You could just say hello. But I want to see it on my screen.',
            'I know you are standing right there. Send it anyway. That is the test.',
          );
    if (asked) msg('you', 'What is a network?');
    msg('spool', line);
    show(
      `${head('Spool')}<p class="tip">“${line}”</p><div class="row">${asked ? '' : '<button id="q">What is a network?</button>'}</div>${OK()}`,
    );
    botIcon($('#pic'), 'spool');
    if (!asked) $('#q').onclick = () => spoolPanel(1);
    $('#ok').onclick = shut;
    keysFor('#ok');
  }

  MISSIONS.welcome = {
    name: 'First Hello',
    level: 1,
    line: 'Plug in a cable. Say hello.',
    words: ['network', 'message', 'cable', 'LAN', 'gateway'],
    place: 'shuttle',
    night: 0.1,
    places: { spool: [3086, 1112] },
    state: () => ({
      x: 2790, // just inside the door, and out of reach of everything
      y: 1150,
      dir: 1,
      carry: 'laptop',
      plugs: { power: 0, net: 0 },
      ports: { pilot: 'lan1', cargo: 'lan4', line: 'wan' },
      door: 'shut', // over the WAN end of the box: that is for mission 2
      tags: { lan: 0, wan: 0 },
      charge: 9,
      tasks: { desk: false, cables: false, hello: false },
    }),
    open() {
      show(
        `${head(`Welcome aboard, ${esc(me().name)}`)}<p class="tip">“${both(
          'I’m Spool. I look after the cables. Put your laptop on the table, plug it in, and send me a hello!',
          'I’m Spool, and I look after the cables. Put that laptop on the table and join it to our network. Then send me a hello.',
        )}”</p><ul class="clues">${CONTROLS}</ul>${OK('Let’s go')}`,
        { play: 1 },
      );
      botIcon($('#pic'), 'spool');
      after = () => msg('pip', 'I’m Pip, your drone. Anything people tell you is kept here, in Intel.');
      $('#ok').onclick = shut;
    },
    todo: () => [
      [S.tasks.desk, 'Put your laptop on the table'],
      [S.tasks.cables, both('Plug in two cables', 'Plug in both cables')],
      [S.tasks.hello, 'Send Spool a hello'],
    ],
    guide: () => 'desk',
    label: (id) => id === 'desk' && 'Your table',
    action: (id) =>
      ({
        desk: S.carry ? 'Put it down' : 'Use your laptop',
        box: 'Look at the gateway',
        pilot: 'Look at the screen',
        cargo: 'Look at the screen',
        hatch: 'Open the door',
      })[id],
    use(id) {
      if (id === 'spool') spoolPanel();
      else if (id === 'hatch') talk('spool', 'Sealed. There is nothing out there but space.');
      else if (id === 'cargo')
        talk('spool', 'This one keeps the list of what we carry. Today that is you and a laptop.');
      else if (id === 'pilot')
        talk(
          'spool',
          S.tasks.hello
            ? `Hello, ${me().name}.`
            : both(
                'This is my screen. Your hello will show up here.',
                'My screen. That is where your hello has to land.',
              ),
        );
      else if (id === 'box')
        talk(
          'spool',
          both(
            'This is the gateway. Every cable on board ends here.',
            'This is the gateway. Every cable on board ends here. Ours go in the sockets on the left.',
          ),
          'The end with the little metal door is a job for another day.',
        );
      else if (id !== 'desk') return false;
      else if (S.carry) {
        S.carry = '';
        near = null;
        useBtn();
        taskDone('desk');
        tone(150, 0.14, 0, 'sine', 0.25, 80);
        puffs.push({ x: DESK.x, y: DESK.y - 60, a: 0 });
        mode = 'watch'; // a moment to see it land on the table
        setTimeout(
          () => {
            tapped = performance.now();
            laptopPanel();
          },
          still ? 0 : 700,
        );
      } else if (S.plugs.net && !joined()) boxPanel();
      else if (S.tried && !allIn()) plugPanel();
      else laptopPanel();
      return true;
    },
    step(dt) {
      if (!S.carry) return;
      S.idle = moving ? 0 : (S.idle || 0) + dt;
      if (S.idle > 8 && !S.told) {
        S.told = 1;
        msg('pip', 'Tap the floor where you want to go. Arrow keys work too.');
      }
    },
    card: () => ({
      badge: 'First hello',
      learned: both(
        'Your laptop joined a <b>network</b>: devices joined together so they can send each other messages. An <b>Ethernet cable</b> carried your hello. The small network on board is the <b>LAN</b>, which means Local Area Network.',
        'A <b>network</b> is two or more devices joined so they can pass messages. The one on board is the <b>LAN</b>, the Local Area Network. The <b>link light</b> proves the cable reaches something that is turned on. It does not prove your hello arrived. Spool’s answer did that.',
      ),
      own: 'The gateway did more than join two cables: it chose which cable to use. And at home the sockets may only have numbers, with no “LAN” at all.',
      home: 'With a parent, look at the back of your TV or games console. Can you find a square socket like your laptop’s? Is a cable in it? Look, but do not unplug anything.',
    }),
  };
}
