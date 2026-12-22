/* ---------- mission: Unplugged (id `unplugged`). The last mission on Earth. The shuttle cannot fly with the broadband cable plugged into it,
   so Patch unplugs it at the post in the hangar. The depot goes quiet, and messages on board still arrive. The gateway changes over to
   the dish on the roof by itself the moment it is out, but the dish cannot see the sky. He presses the button by the hangar door, the dish finds the
   satellite, and the depot answers again. Then they take off.
   lineDead() and boxTrip() in 35-shuttle-box.js work out every message from S.bb, S.line, S.hangar and S.seek ---------- */
{
  const stage = () => Object.keys(S.tasks).find((k) => !S.tasks[k]),
    SKY =
      'A <b>satellite</b> is a machine that flies round the Earth, very high up. Our dish sends messages up to it, and it sends them down to a dish at the depot.';
  let leaving = null, // the game whose take-off has begun, so that it begins once
    seeking = null; // and the one whose dish is being watched finding the satellite

  /* ---- the laptop: a message to the cargo computer, and one to the depot ---- */
  const RESULT = {
    cargo: (ok) => (ok ? 'It arrived! Everything on board still works.' : 'It stopped at the gateway.'),
    earth: (ok) =>
      !ok
        ? S.line === 'dish'
          ? 'It reached the dish, and stopped at the shut door. Nothing can get out.'
          : 'It stopped at the gateway. Nothing can get out.'
        : S.line === 'dish'
          ? 'It arrived, by satellite! It went all the way up into space and back down.'
          : 'It arrived! The depot can hear us, down the broadband cable.',
  };
  function laptopPanel(just) {
    sprung(); // it opens by itself after each message, perhaps under a finger
    const k0 = stage(),
      card = (k, name) =>
        `<button data-to="${k}"><canvas></canvas>${name}<b class="${k in S.rows ? (S.rows[k] ? 'yes' : 'not') : ''}">${k in S.rows ? (S.rows[k] ? '✓ It arrived' : '✕ It stopped') : '&nbsp;'}</b></button>`,
      ask = {
        hello: 'Send one to the depot. Can it hear us?',
        test: 'Send one to the cargo computer, and one to the depot.',
        door: 'The dish cannot connect yet. Open the hangar door.',
        sat: 'Send one to the depot again.',
      }[k0];
    show(
      `<h2 style="padding-right:54px">Your laptop</h2><div class="status"><span class="${boxLinks().lit.laptop ? 'yes">✓ Connected' : 'not">✕ Not connected'}</span><span>Outside: ${S.line === 'dish' ? (skyShut() ? '✓ dish chosen, cannot see the sky yet' : '✓ dish') : S.bb === 0 ? 'nothing' : 'broadband'}</span></div><div class="cards two">${card('cargo', 'Message the cargo computer')}${card('earth', 'Message the depot')}</div><p class="tip" id="log">${
        just ? RESULT[just](S.rows[just]) : ask || 'Send a message, and watch where it goes.'
      }</p>${just === 'earth' && S.rows.earth && S.line === 'dish' ? more('Satellite is slower than broadband. The satellite is about 36,000 km up, so even at the speed of light a message and its answer take about half a second.') : ''}${OK()}`,
    );
    panel.querySelectorAll('[data-to]').forEach((b) => {
      const k = b.dataset.to;
      b.onclick = () => send(k);
      icon(b.querySelector('canvas'), (g, w, h) => {
        g.translate(w / 2, h / 2);
        if (k === 'earth') return globe(g, 0, 0, h * 0.4);
        g.scale(h / 122, h / 122);
        g.translate(0, 55);
        GEAR.cargo(g, 1);
      });
    });
    choices('[data-to]');
    keysFor(k0 === 'test' && !('cargo' in S.rows) ? '[data-to=cargo]' : just ? '#ok' : '[data-to=earth]');
    $('#ok').onclick = shut;
  }
  function send(to) {
    const { path, ok, tail } = boxTrip('laptop', to),
      game = S,
      before = stage(),
      sky = to === 'earth' && ok && S.line === 'dish';
    shut();
    if (to === 'cargo') S.inbox = 0;
    follow(
      path,
      () => {
        S.rows[to] = ok;
        if (to === 'cargo' && ok) S.inbox = 1;
        const k = stage();
        if (k === 'hello' && to === 'earth' && ok) taskDone('hello');
        if (k === 'test' && 'cargo' in S.rows && 'earth' in S.rows) {
          taskDone('test');
        }
        if (k === 'sat' && sky) taskDone('sat');
        setTimeout(
          () => {
            if (S !== game) return;
            settle();
            laptopPanel(to);
            after = {
              hello: () => say('spool', 'The depot can hear us.', 'But we cannot fly with a cable plugged in!'),
              unplug: () => say('spool', 'Go and unplug it at the post.'),
              // the message itself went up to the dish and stopped at the shut door
              door:
                before === 'test'
                  ? () =>
                      say(
                        'spool',
                        'The gateway is trying the dish.',
                        'It cannot see the sky. Press the big door button!',
                      )
                  : () => say('spool', 'The dish cannot see the sky.', 'Press the big door button!'),
              go: () => say('spool', 'We can hear the depot again.', 'Let’s go! Take off from the helm.'),
            }[stage()];
          },
          still ? 500 : 1000,
        );
      },
      {
        ...(sky ? { speed: here.mail * 0.75 } : {}),
        ...(tail ? { tail } : {}),
        size: 1.15,
        stuck: !ok,
        lift: to === 'earth' && ok ? 0 : 66,
      },
    );
  }

  /* ---- the broadband post, out in the hangar ---- */
  function postPanel() {
    const k = stage(),
      can = k === 'unplug';
    show(
      `${head('The broadband post')}<dl class="facts"><dt>Cable</dt><dd>${S.bb === 0 ? 'Unplugged' : 'Plugged in'}</dd></dl><p class="tip">${
        S.bb === 0
          ? 'The broadband cable stays here at the depot. It cannot come with us.'
          : can
            ? 'The broadband cable goes from here up to the shuttle’s roof. A shuttle cannot fly with it plugged in.'
            : 'The broadband cable goes from here up to the shuttle’s roof. Check the depot can hear us first.'
      }</p>${can ? `<div class="row">${btn('pull', 'Unplug it', 1)}</div>` : ''}${OK()}`,
    );
    icon($('#pic'), (g, w, h) => {
      g.translate(w / 2, h * 0.85);
      g.scale(h / 80, h / 80);
      R(g, -16, -60, 32, 60, 5, '#e6ece2', 4);
      C(g, 0, -38, 7, S.bb === 0 ? '#2b3531' : LEAD_HUE.line, 3);
    });
    keysFor(can ? '#pull' : '#ok');
    $('#ok').onclick = shut;
    if (!can) return;
    $('#pull').onclick = () => {
      S.bb = 0;
      takeOver(); // the gateway changes over to the dish by itself, the moment the broadband cable is out
      S.rows = {};
      tone(700, 0.05, 0, 'square', 0.08);
      taskDone('unplug');
      shut();
      say('spool', 'The depot cannot hear us now.', 'Does anything still work?');
    };
  }

  /* ---- the gateway. With the broadband cable gone it changes over to the dish by itself ---- */
  const light = (on) =>
    `<i class="lamp${on ? ' on' : ''}" role="img" aria-label="Link light ${on ? 'on' : 'off'}"></i>`;
  function boxPanel() {
    const { lit } = boxLinks(),
      lans = ['pilot', 'cargo', 'laptop'].filter((k) => lit[k]).length,
      tip =
        S.line === 'dish'
          ? skyShut()
            ? 'The gateway changed to the dish by itself, and its light is on. The dish cannot see the sky yet, so nothing gets out.'
            : 'The gateway is using the dish, and its light is on.'
          : S.bb === 0
            ? 'The broadband cable is still in the outside socket, but it goes nowhere now.'
            : 'The broadband cable is in the outside socket.';
    show(
      `${head('The gateway')}<dl class="facts"><dt>On board</dt><dd>${['pilot', 'cargo', 'laptop'].map((k) => light(lit[k])).join('')}${lans} of 3 lights on</dd><dt>Outside</dt><dd>${light(lit.line)}${S.line === 'dish' ? 'Dish chosen: ' : ''}${lit.line ? 'Light on' : '✕ Light off'}</dd></dl><p class="tip">${tip}</p>${OK()}`,
    );
    gearPic('box', 0.62, 58);
    keysFor('#ok');
    $('#ok').onclick = shut;
  }
  function takeOver() {
    S.line = 'dish';
    S.ports.line = 'wan';
  }
  /* ---- the hangar door: it rolls up, the dish finds the satellite, and only then does the outside light come on (S.seek) ---- */
  function openDoor() {
    S.hangar = S.seek = 1;
    taskDone('door');
    [523, 659, 784].forEach((f, i) => tone(f, 0.4, i * 0.14, 'triangle', 0.1));
    findSky();
  }
  function findSky() {
    const game = (seeking = S),
      then = (f, ms) => setTimeout(() => S === game && f(), ms);
    mode = 'watch';
    near = null;
    useBtn();
    focus = { x: 3520, y: 940 }; // the dish and the door, both
    // the dish swings and sends waves up, looking for the satellite (drawn by shuttleDish()). No message is on the line
    then(
      () => {
        delete S.seek;
        then(
          () => {
            settle();
            mode = 'play';
            say('spool', 'Connected! The dish can see the satellite.', 'Try the depot again.');
          },
          still ? 600 : 1100,
        );
      },
      still ? 1500 : 4200,
    );
  }

  /* ---- take-off ---- */
  function takeOff() {
    const game = (leaving = S);
    S.leaving = 1;
    taskDone('go');
    bank(); // nothing is left to do: only the take-off to watch
    if (mode === 'panel') shut();
    mode = 'watch';
    say('spool', 'Hold on to something!', 'Next stop, the cargo ship.');
    setTimeout(
      () => {
        if (S === game) finish('box');
      },
      still ? 1200 : 2800,
    );
  }

  function spoolPanel(asked) {
    const line = asked
      ? SKY
      : {
          hello: 'Beacon is waiting. But first, check the depot can hear us.',
          unplug: 'We cannot fly with a cable plugged in. Unplug it at the post.',
          test: 'No more broadband. Does anything still work? Try your laptop.',
          door: 'The gateway is trying the dish, but the dish cannot see the sky. Press the big door button.',
          sat: 'Try the depot again.',
          go: 'Take off from the helm!',
        }[stage()] || 'Next stop, the cargo ship.';
    if (asked) msg('you', 'What is a satellite?');
    msg('spool', line.replace(/<[^>]+>/g, ''));
    show(
      `${head('Spool')}<p class="tip">“${line}”</p>${asked ? '' : '<div class="row"><button id="q">What is a satellite?</button></div>'}${OK()}`,
    );
    botIcon($('#pic'), 'spool');
    if (!asked) $('#q').onclick = () => spoolPanel(1);
    $('#ok').onclick = shut;
    keysFor('#ok');
  }

  MISSIONS.unplugged = {
    name: 'Unplugged',
    line: 'How do we keep in touch with no cable?',
    words: ['satellite'],
    place: 'shuttle',
    dock: true,
    things: () => ({
      ...BAY.things(),
      bbpost: { name: 'broadband post', x: WALLBOX[0], y: WALLBOX[1] - 16, hw: 22, kind: 'spot', flat: 1, ay: 20 },
    }),
    night: 0.1,
    places: { spool: [3220, 1222] },
    state: () => ({
      x: 3110, // by the tech workstation
      y: 1220,
      dir: -1,
      plugs: { power: 1, net: 1 },
      ports: { pilot: 'lan4', cargo: 'lan1', laptop: 'lan2', line: 'wan' },
      door: 'open',
      rows: {},
      inbox: 0,
      bb: 1, // the broadband cable is in at the post
      hangar: 0, // the big hangar door is shut
      tasks: { hello: false, unplug: false, test: false, door: false, sat: false, go: false },
    }),
    open() {
      show(
        `${head('Unplugged')}<p class="tip">“Beacon is waiting for us. But a shuttle cannot fly with a cable plugged into it.”</p><p class="tip">“How will we keep in touch with the depot?”</p>${OK('Let’s find out')}`,
        { play: 1 },
      );
      botIcon($('#pic'), 'spool');
      $('#ok').onclick = shut;
    },
    todo: () => [
      [S.tasks.hello, 'Send the depot a message'],
      [S.tasks.unplug, 'Unplug the broadband cable at the post'],
      [S.tasks.test, 'Send two messages from your laptop'],
      [S.tasks.door, 'Press the button to open the hangar door'],
      [S.tasks.sat, 'Send the depot a message by satellite'],
      [S.tasks.go, 'Take off from the helm'],
    ],
    guide: () =>
      ({ hello: 'desk', unplug: 'bbpost', test: 'desk', door: 'doorbtn', sat: 'desk', go: 'pilot' })[stage()] ||
      'pilot',
    label: (id) => id === 'desk' && 'Your laptop',
    action: (id) =>
      ({
        desk: 'Use your laptop',
        box: 'Look at the gateway',
        bbpost: stage() === 'unplug' ? 'Unplug the cable' : 'Look at the post',
        hatch: 'Look at the door',
        doorbtn: stage() === 'door' ? 'Press the button' : 'Look at the button',
        pilot: stage() === 'go' ? 'Take off' : 'Look at the helm',
        cargo: 'Look at the screen',
      })[id] || BAY.act(id),
    use(id) {
      const k = stage();
      if (id === 'spool') spoolPanel();
      else if (id === 'desk') laptopPanel();
      else if (id === 'bbpost') postPanel();
      else if (id === 'box') boxPanel();
      else if (id === 'hatch')
        talk(
          'spool',
          S.hangar
            ? 'The door is open. The sky is out there.'
            : k === 'door'
              ? 'The door is shut. Press the big button beside it.'
              : 'Not yet. We are not ready to go.',
        );
      else if (id === 'doorbtn') {
        if (k === 'door') openDoor();
        else talk('spool', S.hangar ? 'The door is open. The sky is out there.' : 'Not yet. We are not ready to go.');
      } else if (id === 'pilot') {
        if (k === 'go') takeOff();
        else talk('spool', 'The helm. We cannot take off until we can talk to the depot.');
      } else if (id === 'cargo')
        talk(
          'spool',
          S.inbox ? 'Your message came out here. On board, everything works.' : 'Messages from your laptop land here.',
        );
      else return BAY.use(id);
      return true;
    },
    /* the take-off, or the dish finding the satellite, goes on again if the page was loaded in the middle of it */
    step() {
      if ('dish' in S.tasks) {
        // a save from when the dish's cable was plugged in by hand
        delete S.tasks.dish;
        if (S.tasks.test) takeOver();
        list();
      }
      if (S.bb === 0 && S.line !== 'dish') takeOver(); // a save from when the changeover waited for the two messages
      S.press = stage() === 'door'; // rings go out from the button
      if (S.seek && seeking !== S) findSky();
      if (S.leaving && leaving !== S) takeOff();
    },
    /* at take-off the engines light up, and the stars wait outside */
    among(L) {
      if (!S.leaving) return;
      L.push({
        y: 1000,
        f() {
          for (const y of [917, 1233]) {
            const n = still ? 1 : 0.8 + 0.2 * Math.sin(t * 40 + y);
            P(g, `M2622 ${y - 26}L${2622 - 170 * n} ${y}L2622 ${y + 26}Z`, '#9dff6acc', 0);
            P(g, `M2622 ${y - 12}L${2622 - 90 * n} ${y}L2622 ${y + 12}Z`, '#f4ffe8', 0);
          }
        },
      });
    },
    card: () => ({
      badge: 'Off the cable',
      learned:
        'Our way <b>outside</b> changed from the <b>broadband</b> cable to a <b>satellite</b> dish, and everything <b>on board</b> kept working. Broadband comes in by cable. A satellite link goes through the air, up into space and back, so it works where no cable can reach.',
      own: 'A real gateway must be made ready before it can swap to a dish by itself, and a real dish has its own small box. We left those out.',
      more: [
        'The dish needs a clear view of the sky, so it could not connect with the hangar door shut.',
        'A gateway that can swap like this often has two outside sockets, one for each way out. Ours has one.',
        'Satellite is slower than broadband, because the message goes such a long way. Ships, planes and farms far from any town use it.',
      ],
      home: 'Look out for dishes on roofs near you. Which way do they point? Most of them point at the same part of the sky, where the satellites are.',
    }),
  };
}
