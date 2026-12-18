/* ---------- mission: Noisy Neighbours. Somebody moved the Wi-Fi access point into the mess for film night, right beside something
   that makes a racket on the same radio. Find it, prove it, and put the access point where it belongs ---------- */
{
  /* S.c.noisy: the microwave, or (on a replay) an old baby monitor that listens to killbot 5 sleeping. S.apAt: where the access
     point is, 'mess' or, once it is put right, 'cargo'. S.mw: seconds the noisy thing has still to run, S.next: until it next starts.
     S.test: what the tablet found, with it on and with it off */
  const NOISY = { micro: ['microwave', 'Microwave'], monitor: ['baby monitor', 'Baby monitor'] },
    BUZZ = [1290, 975], // where the noisy thing stands, on the mess counter
    SHELF = [1200, 975], // and the shelf beside it, where the access point was put for film night
    FILM = [1100, 1020], // where the film is watched
    noisy = () => NOISY[S.c.noisy][0],
    Noisy = () => NOISY[S.c.noisy][1],
    on = () => S.mw > 0;
  /* walls between each room and the mess, and between each room and the rec deck. WALLS (34-radio.js) counts them from the
     cargo bay, where the access point lives on every other mission */
  const MESS_WALLS = {
      Mess: 0,
      'Passage down': 1,
      'Cargo bay': 1,
      'Shuttle dock': 2,
      Airlock: 2,
      'Ops deck': 1,
      Barracks: 2,
      'Passage up': 2,
      'Server bay': 2,
      'Rec deck': 3,
      'Front passage': 2,
      Bridge: 3,
      'Vega’s server bay': 3,
    },
    REC_WALLS = {
      'Rec deck': 0,
      'Passage up': 1,
      'Ops deck': 1,
      'Server bay': 2,
      'Vega’s server bay': 2,
      Barracks: 2,
      'Passage down': 2,
      Mess: 2,
      'Front passage': 2,
      Bridge: 3,
      'Cargo bay': 3,
      'Shuttle dock': 3,
      Airlock: 3,
    };
  /* the four places the access point could go. extra is metal in the way */
  const SPOTS = {
      mess: { name: 'Mess shelf', x: SHELF[0], y: SHELF[1], walls: MESS_WALLS, extra: 0 },
      fridge: { name: 'Behind the fridge', x: 915, y: 940, walls: MESS_WALLS, extra: 3 },
      rec: { name: 'Rec deck', x: 480, y: 330, walls: REC_WALLS, extra: 0 },
      cargo: { name: 'Cargo bay wall', x: ORIGIN.ap.x, y: ORIGIN.ap.y, walls: WALLS, extra: 0 },
    },
    BOTS_AT = [ORIGIN.bots.x, ORIGIN.bots.y];
  /* how well a spot on the ship hears the access point if it were at spot k. signal() does the same for where it really is */
  const heard = (k, x, y) => {
      const p = SPOTS[k];
      return Math.max(
        0,
        Math.round(100 - SHIP_RADIO.fade * Math.hypot(x - p.x, y - p.y) - 17 * (p.walls[roomAt(x, y)] + p.extra)),
      );
    },
    /* how loud the noisy thing is at a spot, from 0 to 100, while it runs. Walls take a bite out of it too */
    din = (x, y) =>
      Math.max(0, Math.round(100 - 0.25 * Math.hypot(x - BUZZ[0], y - BUZZ[1]) - 25 * MESS_WALLS[roomAt(x, y)])),
    /* how many of ten messages to the killbots go missing, with the access point at k and the noisy thing running or not. Noise at the
       access point drowns out what it hears, and a weak signal loses some on its own */
    lost = (k, running) => {
      const p = SPOTS[k],
        loud = running ? Math.max(0, Math.min(1, (din(p.x, p.y) - 45) / 65)) : 0,
        s = heard(k, ...BOTS_AT),
        weak = s < 30 ? 1 - s / 30 : 0;
      return Math.round(10 * Math.max(loud, weak));
    },
    now = () => lost(S.apAt, on());

  /* ---- drawings ---- */
  const squiggle = (g, x, y, r, a) => {
    g.globalAlpha = a;
    P(
      g,
      `M${x - r} ${y}l${r * 0.25} ${-r * 0.3}l${r * 0.25} ${r * 0.6}l${r * 0.25} ${-r * 0.6}l${r * 0.25} ${r * 0.6}l${r * 0.25} ${-r * 0.6}l${r * 0.25} ${r * 0.6}l${r * 0.25} ${-r * 0.3}`,
      null,
      3,
      '#ff7a5c',
    );
    g.globalAlpha = 1;
  };
  GEAR.micro = (g, t, o) => {
    const running = o.face ? false : !!S && S.mission === 'noisy' && on();
    R(g, -44, -40, 88, 40, 4, '#5b6962'); // a little cupboard
    P(g, 'M0 -36V-4', null, 3);
    if (S?.c?.noisy === 'monitor') {
      R(g, -20, -86, 40, 46, 8, '#e9ecdf');
      P(g, 'M12 -86V-104', null, 4);
      C(g, 12, -106, 3.5, '#ff7a5c', 2);
      for (let i = 0; i < 3; i++) P(g, `M-10 ${-74 + i * 8}h20`, null, 2.5, '#8b9a92');
      C(g, 0, -48, 3.5, running ? '#8dffab' : '#3a4a42', 1.5);
    } else {
      R(g, -42, -92, 84, 52, 6, '#c9d3c4');
      R(g, -34, -84, 50, 36, 3, running ? '#ffd257' : '#26312d', 3);
      if (running) C(g, -9, -58, 14, '#f5a92f', 2, INK, 4); // the plate going round
      R(g, 22, -84, 14, 36, 2, '#8b9a92', 2.5);
      T(g, running ? '0:' + String(Math.ceil(S.mw)).padStart(2, '0') : '--', 29, -76, 9, '#1a1405');
    }
    if (running)
      for (let i = 0; i < 3; i++) {
        const a = still ? 0.5 : (t * 1.3 + i / 3) % 1;
        squiggle(g, 0, -110 - a * 50, 22 + a * 24, still ? 0.9 : 1 - a);
      }
    if (o.face) face(g, 0, -64, t, o.face);
  };
  GEAR.micro.fit = [130, 40];
  /* the killbots' batteries, for the debrief */
  GEAR.batt = (g, t, o) => {
    R(g, -30, -100, 60, 98, 8, '#59625d');
    R(g, -12, -110, 24, 12, 3, '#8b9a92');
    for (let i = 0; i < 4; i++) R(g, -20, -24 - i * 18, 40, 13, 2, '#7fd08a', 2);
    if (o.face) face(g, 0, -60, t, o.face);
  };
  GEAR.batt.fit = [130, 40];

  /* ---- the tablet: ten messages to the killbots, and how many go missing ---- */
  function test() {
    const s = signal(S.x, S.y),
      close = s >= 50;
    let note = '';
    if (close) {
      const n = now(),
        was = on() ? 'on' : 'off';
      S.test[was] = { n };
      if (was === 'on' && n) {
        learn('on');
        if (bars(s) >= 3) learn('bars');
      } else if (was === 'off' && !n) learn('off');
      if (S.test.on?.n && S.test.off && !S.test.off.n) learn('proof');
      list();
      note = `<div class="tens" role="img" aria-label="${10 - n} of 10 arrived">${Array.from({ length: 10 }, (_, i) => `<span class="${i < 10 - n ? 'ok' : 'bad'}">${i < 10 - n ? '✓' : '✗'}</span>`).join('')}</div><p class="tip ${n ? 'bad' : 'ok'}">${n ? `${n} of 10 went missing.` : 'All 10 arrived.'} The ${noisy()} is ${on() ? 'on' : 'off'}.</p>`;
    }
    show(
      `${head('Tablet')}<dl class="facts"><dt>Signal</dt><dd>${barsPic(bars(s))} ${strong(s)}</dd><dt>Noise here</dt><dd>${NOISE.find(([least]) => (on() ? din(S.x, S.y) : 0) >= least)[1]}</dd><dt>The ${noisy()}</dt><dd>${on() ? 'On' : 'Off'}</dd></dl>${
        close
          ? note
          : `<p class="tip bad">${both('Your own signal is too weak here. Go closer to the access point.', 'Your own signal is too weak to trust the test. Stand where you have three bars or more.')}</p>`
      }<p class="tip">${both(
        `Send ten messages to the killbots. Try it with the ${noisy()} on, and with it off.`,
        `Ten messages to the killbots, by radio. Test with the ${noisy()} on and with it off: change one thing, and compare.`,
      )}</p>${SAVED(on() ? 'on' : 'off')}<div class="row">${btn('send', 'Send ten messages', 1)}${btn('ok', 'Close<kbd>E</kbd>')}${READ()}</div>`,
    );
    icon($('#pic'), (g, w, h) => {
      g.translate(w / 2, h / 2);
      g.scale(w / 80, w / 80);
      tablet(g, { bars: bars(s) });
    });
    $('#ok').onclick = shut;
    $('#send').onclick = () => {
      sfx.key();
      test();
    };
    keysFor('#send');
  }

  /* ---- the noisy thing, which the player can start and stop ---- */
  function buzz() {
    show(
      `${head(Noisy())}<dl class="facts">${fact('Status', on() ? `On, ${Math.ceil(S.mw)} seconds left` : 'Off')}${fact('Next to it', STUFF.ap.x === SHELF[0] ? 'The Wi-Fi access point' : 'Nothing')}</dl><p class="tip">${
        S.c.noisy === 'micro'
          ? both(
              'Crumb keeps making popcorn in it.',
              'Crumb keeps making popcorn. It runs for a few seconds at a time.',
            )
          : both(
              'It listens to killbot 5 sleeping, and sends the snores to Crumb by radio.',
              'An old baby monitor. It sends killbot 5’s snores to Crumb, by radio.',
            )
      }</p><div class="row">${btn('go', on() ? 'Turn it off' : 'Turn it on', 1)}</div>${OK()}`,
    );
    gearPic('micro', 0.85, 30);
    $('#ok').onclick = shut;
    $('#go').onclick = () => {
      if (on()) {
        S.mw = 0;
        S.next = 60;
        sfx.down();
      } else {
        S.mw = 20;
        sfx.up();
      }
      shut();
    };
  }

  /* the noise on the map, from din(), the same figures lost() uses. A wash shows how loud. Stripes show it is noise
     even without the colour. din() over 45 is where messages start to go missing, so those stripes pack together.
     The gap and the line are in screen pixels: on a phone the ship is drawn very small, and a hatch in ship sizes would vanish */
  const noiseShade = (g, cells, s) => {
    for (const [x, y, n] of cells)
      R(g, x - 15, y - 15, 30, 30, 0, `rgba(255,122,92,${(0.28 + (Math.min(n, 100) / 100) * 0.4).toFixed(3)})`, 0);
    const stripes = (least, gapPx) => {
      g.save();
      g.beginPath();
      let any = false;
      for (const [x, y, n] of cells) {
        if (n < least) continue;
        any = true;
        g.rect(x - 15, y - 15, 30, 30);
      }
      if (!any) return g.restore();
      g.clip();
      g.strokeStyle = '#1a1405';
      g.lineWidth = 2.4 / s;
      g.globalAlpha = 0.8;
      g.beginPath();
      const gap = gapPx / s;
      for (let i = -2000; i < 3600; i += gap) {
        g.moveTo(i, -200);
        g.lineTo(i + 2000, 1800);
      }
      g.stroke();
      g.restore();
    };
    stripes(8, 11);
    stripes(45, 5.5);
  };

  /* ---- where to put the access point: four spots, and a picture of where the signal and the noise reach ---- */
  function place() {
    let pick_ = null;
    sprung();
    const map = () =>
      icon($('#map'), (g, w, h) => {
        const x0 = 40,
          y0 = 40,
          s = Math.min(w / 1540, h / 1470);
        g.translate((w - 1540 * s) / 2, (h - 1470 * s) / 2);
        g.scale(s, s);
        g.translate(-x0, -y0);
        for (const q of ROOMS) {
          if (q.y < 0 || q.x > 1600 || q.plain) continue;
          q.poly
            ? P(g, 'M' + q.poly.map(([x, y]) => `${x} ${y}`).join('L') + 'Z', '#33403a', 8, '#5b6962')
            : R(g, q.x, q.y, q.w, q.h, 10, '#33403a', 8, '#5b6962');
        }
        const noise = [];
        for (let y = 70; y < 1490; y += 30)
          for (let x = 70; x < 1540; x += 30) {
            if (!WALK.some((r) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3])) continue;
            if (pick_) {
              const v = heard(pick_, x, y);
              if (v > 8) R(g, x - 15, y - 15, 30, 30, 0, `rgba(111,227,255,${(Math.min(v, 100) / 100) * 0.55})`, 0);
            }
            const n = din(x, y);
            if (n > 8) noise.push([x, y, n]);
          }
        if (noise.length) noiseShade(g, noise, s);
        for (let i = 0; i < 5; i++) C(g, BOTS_AT[0] + BOTS[i], BOTS_AT[1] - 30, 18, '#f5a92f', 4);
        T(g, 'Killbots', BOTS_AT[0], BOTS_AT[1] - 80, 40, '#f5a92f');
        R(g, BUZZ[0] - 30, BUZZ[1] - 50, 60, 44, 6, '#ff7a5c', 5);
        T(g, 'Film', FILM[0], FILM[1] + 60, 40, '#eef2e6');
        Object.entries(SPOTS).forEach(([k, p], i) => {
          C(g, p.x, p.y, 34, k === pick_ ? '#6fe3ff' : '#141b19', 6, k === pick_ ? '#fff' : '#6fe3ff');
          T(g, String(i + 1), p.x, p.y + 2, 38, k === pick_ ? '#141b19' : '#6fe3ff');
        });
      });
    const report = (k) => {
      const b = bars(heard(k, ...BOTS_AT)),
        f = bars(heard(k, ...FILM)),
        n = lost(k, true);
      return `<dl class="facts"><dt>Killbots</dt><dd>${barsPic(b)} ${COUNT[b]}</dd><dt>Lost with the ${noisy()} on</dt><dd>${n} of 10</dd><dt>Film in the mess</dt><dd>${barsPic(f)} ${COUNT[f]}</dd></dl><p class="tip ${k === 'cargo' ? 'ok' : 'bad'}">${
        {
          mess: both(
            `Right beside the ${noisy()}. The noise drowns it out.`,
            `Right beside the ${noisy()}: the access point cannot hear the killbots over the noise.`,
          ),
          fridge: both(
            'The fridge is a big metal box. The signal cannot get through it.',
            'Metal soaks up radio. Behind the fridge, the killbots barely hear it.',
          ),
          rec: both(
            'Too far from the killbots, with too many walls.',
            'Three walls and most of the ship away from the killbots.',
          ),
          cargo: both(
            `Strong for the killbots, and far from the ${noisy()}. The film still works.`,
            `Four bars for the killbots, well away from the ${noisy()}, and the film still gets three.`,
          ),
        }[k]
      }</p>`;
    };
    const paint = () => {
      show(
        `<h2 style="padding-right:54px">Where should the access point go?</h2><p class="tip">${both(
          `You cannot move the ${noisy()}. Move the access point instead. Pick a spot.`,
          `The ${noisy()} stays. The access point can go anywhere its cable reaches. Pick a spot and look at what it reaches.`,
        )}</p><div class="placing"><div><canvas id="map" class="scene" role="img" aria-label="Map of the ship. The fill is the signal. The stripes are the noise. Where the stripes pack together, it drowns the signal."></canvas><p class="mapkey"><span><i class="sig" aria-hidden="true"></i> Signal</span><span><i class="din" aria-hidden="true"></i> Noise</span></p><p class="tip">Where the stripes pack together, it drowns the signal.</p></div><div><div class="picks spots">${Object.entries(
          SPOTS,
        )
          .map(([k, p], i) => `<button data-spot="${k}" aria-pressed="${k === pick_}">${i + 1}. ${p.name}</button>`)
          .join(
            '',
          )}</div><div id="rep" aria-live="polite">${pick_ ? report(pick_) : ''}</div></div></div><div class="row">${btn('put', 'Put it here', 1)}${READ()}</div>`,
        { wide: 1, close: false },
      );
      map();
      $('#put').disabled = !pick_;
      panel.querySelectorAll('[data-spot]').forEach(
        (b) =>
          (b.onclick = () => {
            pick_ = b.dataset.spot;
            sfx.key();
            paint();
            panel.querySelector(`[data-spot="${pick_}"]`).focus({ preventScroll: true });
          }),
      );
      $('#put').onclick = () => {
        if (pick_ !== 'cargo') {
          sfx.no();
          $('#rep').insertAdjacentHTML(
            'beforeend',
            `<p class="tip bad">“${both('Not there. Look at the killbots’ row.', 'Not there. Look at how many go missing.')}”</p>`,
          );
          return;
        }
        cured();
        S.apAt = 'cargo';
        STUFF.ap = ORIGIN.ap;
        lay();
        canClose = true;
        finish('ap');
      };
      choices('[data-spot], #put');
      keysFor();
    };
    paint();
  }

  MISSIONS.noisy = {
    name: 'Noisy Neighbours',
    level: 8,
    line: 'The killbots keep freezing. Why?',
    words: ['interference', 'access point'],
    remind: ['wifi', 'signal', 'switch', 'router'],
    state() {
      const first = !record(me(), 'noisy').plays; // everybody starts with the same one
      return {
        x: 900,
        y: 1100,
        carry: 'tablet',
        joined: true,
        c: { ...healthy(), noisy: first ? 'micro' : pick(['micro', 'monitor']), culprit: 'micro' },
        apAt: 'mess',
        mw: 0,
        next: first ? 8 : 6 + rnd(10),
        test: {},
        tasks: {},
      };
    },
    cables: () =>
      S.apAt === 'mess'
        ? {
            ap: [
              [919, 205],
              [919, 816],
              [870, 816],
              [870, 1060],
              [SHELF[0], 1060],
              [SHELF[0], 980],
            ],
          }
        : {},
    things: () => ({
      micro: { name: noisy(), x: BUZZ[0], y: BUZZ[1], hw: 40, kind: 'spot', solid: true },
      ...(S.apAt === 'mess' ? { ap: { ...ORIGIN.ap, x: SHELF[0], y: SHELF[1] } } : {}),
    }),
    walls: () => (S.apAt === 'mess' ? MESS_WALLS : WALLS),
    places: { beacon: [1150, 1105], crumb: [1370, 1050] },
    night: 0.42, // film night
    noise: (x, y) => (on() ? din(x, y) : 0),
    loss: () => now() / 10,
    grounded: () => now() >= 3,
    step(dt) {
      if (S.mw > 0) {
        S.mw -= dt;
        if (S.mw <= 0) {
          S.mw = 0;
          S.next = 25 + rnd(10);
        }
      } else if ((S.next -= dt) <= 0) S.mw = 14;
      if (now() >= 3) down.bots = t + 0.3; // frozen
    },
    open() {
      show(
        `${head('Film night')}<p class="tip">“${both(
          'It is film night. Every so often the killbots freeze, and Pip drops to the floor. Then they are fine again. Find out why!',
          'Film night. Every so often the killbots freeze and Pip drops out of the air. A couple of minutes later, all fine. Something is going on.',
        )}”</p><ul class="clues">${CONTROLS}<li><b>The tablet:</b> press T or tap the meter. It shows the signal, and now the noise too.</li><li><b>Solve it:</b> ${both('test the Wi-Fi, then bring Juno one piece of proof.', 'test the Wi-Fi, then take one piece of proof to Juno at the ops table.')}</li></ul>${START('Let’s go')}`,
        { play: 1 },
      );
      botIcon($('#pic'), 'beacon');
      $('#ok').onclick = shut;
    },
    todo: () => [
      [!!S.seen.ap, 'Look at the access point in the mess'],
      [!!S.seen.bots, 'Check on the killbots in the cargo bay'],
      [!!S.test.on?.n, `Test the Wi-Fi with the ${noisy()} on, with the tablet`],
      [!!S.test.off && !S.test.off.n, `Test it again with the ${noisy()} off`],
      [S.fixed, 'Prove it to Juno at the ops table'],
    ],
    mark: (id) => (['ap', 'bots', 'micro'].includes(id) ? !S.seen[id] : false),
    label: (id) => ({ micro: Noisy() })[id],
    action: (id) => ({ micro: `Look at the ${noisy()}` })[id],
    tablet: test,
    calls: () => !!S.seen.ap && !S.clues.includes('proof'),
    use(id) {
      if (id === 'micro') buzz();
      else if (id === 'ap') {
        learn('ap');
        show(
          `${head('Wi-Fi access point')}<dl class="facts">${fact('Where', S.apAt === 'mess' ? `On the mess shelf, beside the ${noisy()}` : 'On the cargo bay wall')}${fact('Joined by', 'A cable, to the switch')}${fact('Signal', strong(signal(STUFF.ap.x, STUFF.ap.y + 40)))}</dl><p class="tip">${both(
            'This is an <b>access point</b>. Its only job is to join the Wi-Fi to the cables. On the cargo ship, the Wi-Fi came from inside the router. This ship is too big for that.',
            'An <b>access point</b>: a box whose only job is to join the Wi-Fi to the cables. On the cargo ship the radio was inside the router. This ship is too big for one radio in the server bay, so the radio has a box of its own, on a cable from the switch. You put it where it is needed.',
          )}${S.apAt === 'mess' ? ' Somebody moved it into the mess so the film would play better.' : ''}</p>${SAVED('ap')}${OK()}`,
        );
        gearPic('ap', 0.95, 44);
        $('#ok').onclick = shut;
      } else if (id === 'bots') {
        learn('batt');
        const frozen = now() >= 3;
        show(
          `${head('Killbots')}<dl class="facts">${fact('Status', frozen ? 'Frozen' : 'Ready')}${fact('Batteries', '90%')}${fact('Joined by', 'Wi-Fi')}</dl><p class="tip">${
            frozen
              ? 'Killbot 3 is stuck halfway through a wave.'
              : pick([
                  'Killbot 3 would like to know if the film has popcorn in it.',
                  'Killbot 1 has seen this film four times. It says the robot wins.',
                ])
          }</p>${SAVED('batt')}${OK()}`,
        );
        icon($('#pic'), (g, w, h) => {
          g.translate(w / 2, h * 0.94);
          g.scale(w / 160, w / 160);
          killbot(g, 1, { n: 3, face: 1, down: frozen });
        });
        $('#ok').onclick = shut;
      } else {
        if (id === 'crumb') learn('crumb');
        return false;
      }
      return true;
    },
    crew: () => ({
      juno: 'Find out what is freezing my killbots, and bring me one piece of proof. Then I want the access point back where it belongs.',
      beacon: both(
        'Flat batteries, I bet. Oh, and I made the Wi-Fi password easy tonight, for the visitors.',
        'My money is on flat batteries. Also, I changed the Wi-Fi password to something easy tonight. Visitors.',
      ),
      crumb:
        S.c.noisy === 'micro'
          ? both(
              'I only made popcorn. Three times. Maybe four.',
              'I made popcorn. That is all. Popcorn is not a crime.',
            )
          : both(
              'I only listen to killbot 5 snore. It helps me sleep.',
              'That baby monitor is how I know killbot 5 is asleep. Do not touch it.',
            ),
      spool: 'Somebody moved the access point into the mess for the film. Not me. I would have asked.',
      latch: 'Visitors on board for film night. I am watching all of them.',
      ledger: 'Ninety percent battery on every killbot. I checked. Twice.',
    }),
    asks: [
      [
        'Why do the killbots freeze?',
        () => 'They are on the Wi-Fi. When the radio fails, so do their orders. I would test the radio.',
      ],
    ],
    about: (id) =>
      id === 'core'
        ? {
            status:
              'The killbots and Pip keep dropping off the Wi-Fi, then coming back. Everything with a cable is healthy.',
          }
        : {},
    clue(id) {
      const n = S.test.on?.n;
      return {
        on: `${Noisy()} on: ${n} of 10 messages to the killbots went missing.`,
        off: `${Noisy()} off: none went missing.`,
        proof: `${Noisy()} on: ${n} of 10 messages go missing. ${Noisy()} off: none.`,
        bars: 'Tablet: three bars or more, even while messages went missing.',
        batt: 'Killbots: batteries at 90%.',
        ap: `Access point: moved to the mess shelf for film night, beside the ${noisy()}.`,
        crumb:
          S.c.noisy === 'micro'
            ? 'Crumb: made popcorn three or four times tonight.'
            : 'Crumb: listens to killbot 5 on a baby monitor.',
      }[id];
    },
    hints: () =>
      S.test.on?.n
        ? [
            `Now test again with the ${noisy()} off. You can turn it off yourself.`,
            'Compare the two tests. Which one changed?',
          ]
        : [
            `Open the tablet (T) while the ${noisy()} is on, and send ten messages.`,
            `You can turn the ${noisy()} on yourself, in the mess.`,
          ],
    debrief: {
      clues: 1,
      ask: 'What is freezing the killbots?',
      get names() {
        return { batt: 'killbots’ batteries', micro: noisy(), ap: 'access point' };
      },
      suspects: ['ap', 'batt', 'micro'],
      need: () => [!S.clues.includes('proof') && `test the Wi-Fi with the ${noisy()} on and off`].filter(Boolean),
      problem: () => 'Every so often the killbots freeze and Pip drops. Then they are fine again.',
      alibi: (d) =>
        d === 'ap'
          ? 'I am working perfectly. Look at the bars: strong, even now. Something else is shouting over me.'
          : 'We are at ninety percent. Read our panel.',
      weak([id]) {
        if (id === 'proof') return '';
        if (id === 'on' || id === 'off')
          return `One test is not enough. Try it with the ${noisy()} on, and with it off.`;
        if (id === 'bars')
          return 'Strong bars, and messages still go missing. So something is drowning them out. Test it.';
        if (id === 'crumb') return `Using a ${noisy()} is not a crime. Show me a test.`;
        if (id === 'ap') return 'Beside it, yes. Does that matter? Show me a test.';
        return 'That clears the batteries. It does not point at anything. Show me a test.';
      },
      solved: () =>
        both(
          `The ${noisy()} makes a racket on the same radio as the Wi-Fi. That is called <b>interference</b>. Right beside it, the access point cannot hear the killbots.`,
          `The ${noisy()} leaks a little radio on the same channels as the Wi-Fi. That is <b>interference</b>: the signal is strong, but the noise is louder, and the access point right beside it cannot hear the killbots.`,
        ),
      fix: place,
    },
    card: () => ({
      badge: 'Signal clear',
      learned: both(
        '<b>Interference</b> is other things making a racket on the same radio as the Wi-Fi. An <b>access point</b> is the box that joins the Wi-Fi to the cables, and where you put it matters.',
        '<b>Interference</b>: other things on the same radio, drowning the Wi-Fi out. Full bars do not mean messages get through. An <b>access point</b> joins the Wi-Fi to the cables, and it goes where the devices are and away from the noise.',
      ),
      ownEasy: 'A microwave leaks a tiny bit of radio. It is safe for people, but loud to Wi-Fi.',
      own: 'Microwave ovens and a lot of Wi-Fi share the same radio channels, around 2.4 GHz. The leak is tiny and safe for people, but loud to a radio. Most Wi-Fi can also use 5 GHz, well away from the microwave, and at home that is often the easiest fix.',
      home: 'With a parent, look at where your internet box lives. Is it in the open, or behind a TV or inside a cupboard? Is the microwave close by?',
      last: S.c.noisy === 'micro' ? 'mmm. popcorn.' : 'aww. it snores.',
      by: 'null',
    }),
  };
}
