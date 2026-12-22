/* ---------- mission: No New Jobs (id `orders`). The shuttle is in the hangar at the depot, and the Fix List from the repair depot is empty. A message
   on board arrives and one to the depot does not, so the box shows the trouble is outside. The broadband cable has worked loose ---------- */
{
  const stage = () => Object.keys(S.tasks).find((k) => !S.tasks[k]),
    sent = () => 'cargo' in S.rows && 'earth' in S.rows,
    NEWS = [
      'Just checking you can hear us. Space is still cold.',
      'Reminder: tidy the shuttle before your next job.',
      'Your pilot computer is due for a clean. Use the soft cloth.',
    ],
    HELPDESK = 'Grown-ups call a place like the depot a <b>helpdesk</b>, and each job on the list a <b>ticket</b>.';
  let flying = null; // the game whose message from Earth is on its way, so that it is only sent once

  /* ---- the laptop: two messages, one on board and one outside ---- */
  const RESULT = {
    cargo: (ok) => (ok ? 'It arrived! Everything on board is fine.' : 'It stopped at the gateway.'),
    earth: (ok) => (ok ? 'It arrived! The depot can hear us.' : 'It stopped at the gateway. It cannot get out.'),
  };
  const chart = () =>
    `<table class="chart"><tr><th scope="col">Message to</th><th scope="col">Cargo computer</th><th scope="col">Depot</th></tr><tr><th scope="row">Your laptop</th>${[
      'cargo',
      'earth',
    ]
      .map((k) =>
        !(k in S.rows) ? '<td>?</td>' : S.rows[k] ? '<td class="yes">✓ arrives</td>' : '<td class="not">✕ stops</td>',
      )
      .join('')}</tr></table>`;
  function ask(then) {
    guess('What do you think?', 'Where is the trouble?', ['On board', 'On the way out'], (i) => {
      S.guess = i;
      taskDone('send');
      say('spool', 'Let’s have a look at the gateway.');
      then();
    });
  }
  function laptopPanel(just) {
    if (S.got) return callPanel();
    if (!just && sent() && S.guess == null) return ask(() => laptopPanel()); // they closed the question
    sprung(); // it opens by itself after each message, perhaps under a finger
    const card = (k, name) =>
      `<button data-to="${k}"><canvas></canvas>${name}<b class="${k in S.rows ? (S.rows[k] ? 'yes' : 'not') : ''}">${k in S.rows ? (S.rows[k] ? '✓ It arrived' : '✕ It stopped') : '&nbsp;'}</b></button>`;
    show(
      `<h2 style="padding-right:54px">Your laptop</h2><div class="status"><span class="${boxLinks().lit.laptop ? 'yes">✓ Connected' : 'not">✕ Not connected'}</span><span>Fix List: empty</span></div><div class="cards two">${card('cargo', 'Message the cargo computer')}${card('earth', 'Message the depot')}</div><p class="tip" id="log">${
        just ? RESULT[just](S.rows[just]) : 'Send one to the cargo computer, and one to the depot.'
      }</p>${sent() ? chart() : ''}${sent() ? OK(just ? 'Next' : '') : READ() && `<div class="row">${READ()}</div>`}`,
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
    keysFor(sent() ? '#ok' : `[data-to=${'cargo' in S.rows ? 'earth' : 'cargo'}]`);
    if (!sent()) return;
    $('#ok').onclick = () => {
      if (S.guess !== undefined) return shut();
      ask(shut);
    };
  }
  function send(to) {
    const { path, ok } = boxTrip('laptop', to),
      game = S;
    shut();
    if (to === 'cargo') S.inbox = 0;
    follow(
      path,
      () => {
        S.rows[to] = ok;
        if (to === 'cargo' && ok) S.inbox = 1;
        setTimeout(
          () => {
            if (S !== game) return;
            settle();
            laptopPanel(to);
          },
          still ? 500 : 1000,
        );
      },
      { size: 1.15, stuck: !ok, lift: to === 'earth' && ok ? 0 : 66 },
    );
  }

  /* ---- the box: two halves ---- */
  const light = (on) =>
    `<i class="lamp${on ? ' on' : ''}" role="img" aria-label="Link light ${on ? 'on' : 'off'}"></i>`;
  function lookPanel() {
    const { lit } = boxLinks(),
      lans = ['pilot', 'cargo', 'laptop'].filter((k) => lit[k]).length;
    const spool =
      S.guess == null || S.tasks.look ? '' : S.guess === 1 ? 'You called it.' : 'Surprised? Most people are.';
    show(
      `${head('The gateway')}<dl class="facts"><dt>On board</dt><dd>${['pilot', 'cargo', 'laptop'].map((k) => light(lit[k])).join('')}${lans} of 3 lights on</dd><dt>Outside</dt><dd>${light(lit.line)}${lit.line ? 'Light on' : 'Light off'}</dd></dl><p class="tip">Four sockets are for things on board. ${lans === 3 ? 'All their lights are on.' : 'Some of their lights are off.'}</p><p class="tip">The one by itself is for the <b>broadband</b> cable, which brings the internet in from outside. Its light is ${lit.line ? 'on' : 'off!'}</p>${spool ? `<p>Spool: “${spool}”</p>` : ''}${more('They can fail separately. Everything on board can work perfectly with no way out, so test both.')}${OK()}`,
    );
    gearPic('box', 0.62, 58);
    taskDone('look');
    keysFor('#ok');
    $('#ok').onclick = shut;
  }
  const WRONG = 'It fits, but nothing happens. That socket is for things on board. This cable comes from outside.';
  function plugPanel() {
    socketPanel({
      title: 'The broadband cable',
      cable: 'line',
      ask: 'This is the broadband cable, from outside. Where does it go?',
      most: [WRONG],
      said: (k) =>
        k === 'wan'
          ? {
              text: 'Click! The light is on. The depot can hear us.',
              end: true,
            }
          : { text: WRONG, bad: true },
      done: () => btn('ok', 'Close<kbd>E</kbd>', 1),
      wire() {
        taskDone('plug');
        $('#ok').onclick = shut;
        after = () => say('spool', 'It worked itself loose when we parked.', 'Cables do that.');
      },
    });
  }

  /* ---- the call: one envelope from the depot, down the line, through the box, along the laptop's cable ---- */
  function incoming() {
    const game = (flying = S);
    follow(
      boxTrip('earth', 'laptop').path,
      () => {
        if (S !== game) return;
        S.got = 1;
        setTimeout(
          () => {
            if (S !== game) return;
            settle();
            callPanel();
          },
          still ? 400 : 900,
        );
      },
      { size: 1.2 },
    );
  }
  /* the Fix List, loaded at last: the depot's jobs, with the one for this shuttle at the top */
  function callPanel() {
    sprung();
    const news = NEWS[S.news] ? `<p><b>From the depot:</b> ${NEWS[S.news]}</p>` : '';
    show(
      `${head('The Fix List')}<p class="tip"><b>1. Beacon, on the cargo ship</b><br>“We have broken down! We have five killbots on board and we are late. Can anybody help?”</p><p><b>2. A greenhouse on the Moon:</b> the sprinklers will not stop. <i>Another Tech Mech has it.</i></p>${news}<p>Beacon’s call has been waiting since breakfast. Spool: “That one is ours!”</p>${more(HELPDESK)}${OK('We’ll take it')}`,
    );
    botIcon($('#pic'), 'beacon');
    keysFor('#ok');
    $('#ok').onclick = () => {
      shut();
      taskDone('read');
      finish('box');
    };
  }

  function spoolPanel(asked) {
    const line = asked
      ? 'From the repair depot, on Earth. Anybody who needs help sends it a call, and it goes on the Fix List.'
      : {
          send: 'Send one to the cargo computer and one to the depot. Watch where they go.',
          look: 'One of those lights is off. Which one?',
          plug: 'So that is where the trouble is.',
        }[stage()] || 'There is our next job!';
    if (asked) msg('you', 'Where do jobs come from?');
    msg('spool', line);
    show(
      `${head('Spool')}<p class="tip">“${line}”</p>${asked ? '' : '<div class="row"><button id="q">Where do jobs come from?</button></div>'}${more(asked && HELPDESK)}${OK()}`,
    );
    botIcon($('#pic'), 'spool');
    if (!asked) $('#q').onclick = () => spoolPanel(1);
    $('#ok').onclick = shut;
    keysFor('#ok');
  }

  MISSIONS.orders = {
    name: 'No New Jobs',
    line: 'What is inside, and what is outside?',
    words: ['broadband', 'internet'],
    place: 'shuttle',
    dock: true,
    things: BAY.things,
    night: 0.1,
    places: { spool: [3220, 1222] },
    state: () => ({
      x: 3110, // by the laptop's table
      y: 1220,
      dir: -1,
      plugs: { power: 1, net: 1 },
      ports: { pilot: 'lan4', cargo: 'lan1', laptop: 'lan2' }, // and the line from outside is on the floor
      door: 'open',
      rows: {},
      inbox: 0,
      news: record(me(), 'orders').plays ? rnd(NEWS.length) : -1, // on a replay, something else came in first
      tasks: { send: false, look: false, plug: false, read: false },
    }),
    open() {
      opening({
        name: 'No new jobs',
        speaker: 'spool',
        say: [
          'Our jobs come from the repair depot, on the <b>Fix List</b>.',
          'Today it is empty. Is it us, or is it them?',
        ],
        problem: 'Nothing has come in on the Fix List at all.',
        mission: 'Find out if the fault is on our side or theirs.',
        controls: false,
        more: HELPDESK,
        ok: 'Let’s find out',
      });
    },
    todo: () => [
      [S.tasks.send, 'Send two messages from your laptop'],
      [S.tasks.look, 'Look at the gateway'],
      [S.tasks.plug, 'Plug the broadband cable back in'],
      [S.tasks.read, 'Read the Fix List'],
    ],
    guide() {
      const k = stage();
      return k === 'look' || k === 'plug' ? 'box' : 'desk';
    },
    label: (id) => id === 'desk' && 'Your laptop',
    action: (id) =>
      ({
        desk: S.got ? 'Read the Fix List' : 'Use your laptop',
        box: stage() === 'plug' ? 'Plug the cable in' : 'Look at the gateway',
        pilot: 'Look at the screen',
        cargo: 'Look at the screen',
      })[id] || BAY.act(id),
    use(id) {
      if (BAY.use(id)) return true;
      if (id === 'spool') spoolPanel();
      else if (id === 'pilot') talk('spool', S.got ? 'The Fix List is on your laptop now.' : 'No new messages.');
      else if (id === 'cargo')
        talk(
          'spool',
          S.inbox ? 'Your message came out here. On board, everything works.' : 'Messages from your laptop land here.',
        );
      else if (id === 'desk') laptopPanel();
      else if (id !== 'box') return false;
      else if (stage() === 'plug' && S.tasks.look) plugPanel();
      else lookPanel();
      return true;
    },
    /* Spool speaks up at the start of each step, and once the line is in, the message that was waiting comes down it */
    step(dt) {
      const k = stage();
      if (S.told !== k) {
        S.told = k;
        if (k === 'send')
          say('spool', ...['Send one to the cargo computer', 'and one to the depot.', 'Watch where they go.']);
      }
      if (S.tasks.plug && !S.got && flying !== S && boxLinks().lit.line) incoming();
      S.idle = moving || S.rows.cargo !== undefined ? 0 : (S.idle || 0) + dt;
      if (S.idle > 8 && !S.hinted) {
        S.hinted = 1;
        msg('pip', 'Tap the floor where you want to go. Arrow keys work too.');
      }
    },
    card: () => ({
      badge: 'Line open',
      learned:
        'What is <b>on board</b> and what is <b>outside</b> can fail separately. Messages on board still arrived with the <b>broadband</b> cable out. Broadband is our way to the <b>internet</b>: everybody’s networks, joined together.',
      own: 'At home the line outside often has a plug of another shape, so it cannot go in the wrong hole.',
      more: [
        'A message on board goes in one side of the gateway and out to the other computer. One for the depot goes out of the socket by itself, and down the broadband cable.',
        'They can fail separately, so test both. The four sockets are for your own devices.',
        'At home the socket for the line outside may say Internet, DSL or Line.',
      ],
      home: 'With a parent, look at the back of your internet box, which may be called a gateway. Can you find a row of sockets? Which socket goes outside? Look, but do not unplug: someone may be using it.',
    }),
  };
}
