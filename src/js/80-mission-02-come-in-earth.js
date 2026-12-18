/* ---------- mission: Come In, Earth. On the shuttle, nothing has come in all morning. A message on board arrives and one to Earth
   does not, so the box shows the trouble is outside. The line from outside has come out of its socket ---------- */
{
  const stage = () => Object.keys(S.tasks).find((k) => !S.tasks[k]),
    sent = () => 'cargo' in S.rows && 'earth' in S.rows,
    NEWS = [
      'Earth here. Just checking you can hear us. Space is still cold.',
      'Earth here. Reminder: tidy the shuttle before your next job.',
      'Earth here. Your pilot computer is due for a clean. Use the soft cloth.',
    ];
  let flying = null; // the game whose message from Earth is on its way, so that it is only sent once

  /* ---- the laptop: two messages, one on board and one outside ---- */
  const RESULT = {
    cargo: (ok) =>
      ok
        ? both(
            'It arrived! Everything on board is fine.',
            'Delivered. In one side of the gateway and out to the other computer.',
          )
        : both('It stopped at the gateway.', 'No answer. It got as far as the gateway.'),
    earth: (ok) =>
      ok
        ? both('It arrived! We can hear Earth again.', 'Delivered. Out through the WAN socket and up to the dish.')
        : both(
            'It stopped at the gateway. It cannot get out.',
            'No answer. It got as far as the gateway, and went no further.',
          ),
  };
  const chart = () =>
    `<table class="chart"><tr><th scope="col">Message to</th><th scope="col">Cargo computer</th><th scope="col">Earth</th></tr><tr><th scope="row">Your laptop</th>${[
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
      `<h2 style="padding-right:54px">Your laptop</h2><div class="status"><span class="${boxLinks().lit.laptop ? 'yes">✓ Connected' : 'not">✕ Not connected'}</span></div><div class="cards two">${card('cargo', 'Message the cargo computer')}${card('earth', 'Message Earth')}</div><p class="tip" id="log">${
        just
          ? RESULT[just](S.rows[just])
          : both(
              'Send one to the cargo computer, and one to Earth.',
              'Two messages to send. Watch where each one goes.',
            )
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
      { speed: 290, size: 1.15, stuck: !ok, lift: to === 'earth' && ok ? 0 : 66 },
    );
  }

  /* ---- the box: two halves ---- */
  const light = (on) =>
    `<i class="lamp${on ? ' on' : ''}" role="img" aria-label="Link light ${on ? 'on' : 'off'}"></i>`;
  function lookPanel() {
    const { lit } = boxLinks(),
      lans = ['pilot', 'cargo', 'laptop'].filter((k) => lit[k]).length;
    S.tags.wan = Math.max(1, S.tags.wan);
    after = () => (S.tags.wan = 2); // the word goes up beside Earth too
    const spool =
      S.guess == null || S.tasks.look
        ? ''
        : S.guess === 1
          ? both('You called it.', 'Called it.')
          : both('Surprised? Most people are.', 'Surprised? Most people are. That is why we test.');
    show(
      `${head('The gateway')}<dl class="facts"><dt>LAN</dt><dd>${['pilot', 'cargo', 'laptop'].map((k) => light(lit[k])).join('')}${lans} of 3 lights on</dd><dt>WAN</dt><dd>${light(lit.line)}${lit.line ? 'Light on' : 'Light off'}</dd></dl><p class="tip">${both(
        `<b>LAN</b> means <b>Local Area Network</b>. That is the small one, on board. ${lans === 3 ? 'All its lights are on.' : 'Some of its lights are off.'}`,
        `<b>LAN</b>, <b>Local Area Network</b>: the small one, on board. Three cables, ${lans} lights.`,
      )}</p><p class="tip">${
        lit.line
          ? both(
              '<b>WAN</b> means <b>Wide Area Network</b>. That is the big one, outside. Its light is on.',
              '<b>WAN</b>, <b>Wide Area Network</b>: the big one, outside. Cable in, light on.',
            )
          : both(
              '<b>WAN</b> means <b>Wide Area Network</b>. That is the big one, outside. Its light is off!',
              `<b>WAN</b>, <b>Wide Area Network</b>: the big one, outside. One socket, no light, and ${ports().line ? 'nothing useful in it.' : 'no cable in it.'}`,
            )
      }</p>${spool ? `<p>Spool: “${spool}”</p>` : ''}${OK()}`,
    );
    gearPic('box', 0.62, 58);
    taskDone('look');
    keysFor('#ok');
    $('#ok').onclick = shut;
  }
  function plugPanel() {
    socketPanel({
      title: 'The line from outside',
      cable: 'line',
      ask: both(
        'This is the line from outside. Where does it go?',
        'The line from outside, and two empty sockets. It fits either one. Which?',
      ),
      most: [
        both(
          'It fits, but nothing happens. LAN is for things on board. This line comes from outside.',
          'It fits, and nothing lights up. LAN sockets are for your own devices. This line leads outside.',
        ),
      ],
      said: (k) =>
        k === 'wan'
          ? {
              text: both(
                'Click! The light is on. We can hear Earth again.',
                'Click. Link light on, and the dish has its beam back.',
              ),
              end: true,
            }
          : {
              text: both(
                'It fits, but nothing happens. LAN is for things on board. This line comes from outside.',
                'It fits, and nothing lights up. LAN sockets are for your own devices. This line leads outside.',
              ),
            },
      done: () => btn('ok', 'Close<kbd>E</kbd>', 1),
      wire() {
        taskDone('plug');
        $('#ok').onclick = shut;
        after = () => say('spool', 'It worked itself loose when we parked.', 'Cables do that.');
      },
    });
  }

  /* ---- the call: one envelope from Earth, down the line, through the box, along the laptop's cable ---- */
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
      { speed: 300, size: 1.2 },
    );
  }
  function callPanel() {
    sprung();
    const news = NEWS[S.news] ? `<p class="tip"><b>From Earth</b><br>“${NEWS[S.news]}”</p>` : '';
    show(
      `${head(news ? 'Two messages for you' : 'A message for you')}${news}<p class="tip"><b>From Beacon, on the cargo ship</b><br>“${both(
        'This is Beacon, on the cargo ship. We have broken down! We have five killbots on board and we are late. Can anybody help?',
        'This is Beacon, on the cargo ship. We have broken down, with five killbots to deliver to the Star Cruiser. The network is in a mess and the ship will not fly. Can anybody help?',
      )}”</p><p>${both('It has been waiting since breakfast.', 'It went to Earth first, and Earth sent it on to us. It has been waiting since breakfast.')}</p><p>Spool: “${both('There is our next job. Hold on to something!', 'There is our next job. Strap in.')}”</p>${OK('We’re on our way')}`,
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
    const k = stage(),
      line = asked
        ? 'LAN means Local Area Network. That is the small one, on board. WAN means Wide Area Network. That is the big one, outside.'
        : {
            send: both(
              'Send one to the cargo computer and one to Earth. Watch where they go.',
              'Two messages. One stays on board and one goes outside. That tells us which side to look at.',
            ),
            look: both('One of those lights is off. Which one?', 'Never mind the cable yet. Read the lights.'),
            plug: both('So that is where the trouble is.', 'Found it. Now put it right.'),
          }[k] || both('There is our next job!', 'There is our next job.');
    if (asked) msg('you', 'LAN or WAN?');
    msg('spool', line);
    show(
      `${head('Spool')}<p class="tip">“${line}”</p>${S.tasks.look && !asked ? '<div class="row"><button id="q">LAN or WAN?</button></div>' : ''}${OK()}`,
    );
    botIcon($('#pic'), 'spool');
    if ($('#q')) $('#q').onclick = () => spoolPanel(1);
    $('#ok').onclick = shut;
    keysFor('#ok');
  }

  MISSIONS.orders = {
    name: 'Come In, Earth',
    level: 2,
    line: 'What is inside, and what is outside?',
    words: ['WAN', 'internet'],
    place: 'shuttle',
    night: 0.1,
    places: { spool: [3086, 1112] },
    state: () => ({
      x: 2972, // by the laptop's table
      y: 1150,
      dir: -1,
      plugs: { power: 1, net: 1 },
      ports: { pilot: 'lan1', cargo: 'lan4', laptop: 'lan2' }, // and the line from outside is on the floor
      door: 'open',
      tags: { lan: 2, wan: 0 },
      rows: {},
      inbox: 0,
      news: record(me(), 'orders').plays ? rnd(NEWS.length) : -1, // on a replay, something else came in first
      tasks: { send: false, look: false, plug: false, read: false },
    }),
    open() {
      show(
        `${head(both('No news', 'Very quiet out there'))}<p class="tip">“${both(
          'Our next job should be here by now. Nothing has come in at all. Is it us, or is it them?',
          'Earth sends us our jobs, and there has been nothing all morning. Either nobody needs us, or we cannot hear them. Find out which.',
        )}”</p>${OK('Let’s find out')}`,
        { play: 1 },
      );
      botIcon($('#pic'), 'spool');
      $('#ok').onclick = shut;
    },
    todo: () => [
      [S.tasks.send, both('Send two messages from your laptop', 'Send a message on board, and one to Earth')],
      [S.tasks.look, both('Look at the gateway', 'Inspect the gateway')],
      [S.tasks.plug, 'Plug the outside line back in'],
      [S.tasks.read, 'Read the new message'],
    ],
    guide() {
      const k = stage();
      return k === 'look' || k === 'plug' ? 'box' : 'desk';
    },
    label: (id) => id === 'desk' && 'Your laptop',
    action: (id) =>
      ({
        desk: S.got ? 'Read the message' : 'Use your laptop',
        box: stage() === 'plug' ? 'Plug the line in' : 'Look at the gateway',
        pilot: 'Look at the screen',
        cargo: 'Look at the screen',
        hatch: 'Open the door',
      })[id],
    use(id) {
      if (id === 'spool') spoolPanel();
      else if (id === 'hatch') talk('spool', 'Not now. We are waiting for a job.');
      else if (id === 'pilot') talk('spool', S.got ? 'One new message. There is our next job.' : 'No new messages.');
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
          say(
            'spool',
            ...both(
              ['Send one to the cargo computer', 'and one to Earth.', 'Watch where they go.'],
              ['Two messages.', 'One on board, one outside.'],
            ),
          );
      }
      if (S.tasks.plug && !S.got && flying !== S && boxLinks().lit.line) incoming();
      S.idle = moving || S.rows.cargo !== undefined ? 0 : (S.idle || 0) + dt;
      if (S.idle > 8 && !S.hinted) {
        S.hinted = 1;
        msg('pip', 'Tap the floor where you want to go. Arrow keys work too.');
      }
    },
    /* once the call is read, the stars outside the window stream past */
    among(L) {
      if (!S.tasks.read || still) return;
      L.push({
        y: 1300,
        f() {
          g.save();
          g.beginPath();
          g.moveTo(3174, 932);
          g.bezierCurveTo(3204, 958, 3220, 1002, 3220, 1040);
          g.bezierCurveTo(3220, 1078, 3204, 1122, 3174, 1148);
          g.closePath();
          g.clip();
          for (let i = 0; i < 9; i++) {
            const y = 940 + ((i * 53) % 200),
              x = 3240 - ((t * 420 + i * 97) % 90);
            P(g, `M${x} ${y}h${18 + (i % 3) * 8}`, null, 2.5, '#dff1fa');
          }
          g.restore();
        },
      });
    },
    card: () => ({
      badge: 'Line open',
      learned: both(
        'The <b>LAN</b> is the small network on board. The <b>WAN</b> is the big one outside. The LAN kept working when the WAN was cut off. The biggest one of all is the <b>internet</b>: everybody’s networks, joined together.',
        'The <b>LAN</b> (Local Area Network) is yours. The <b>WAN</b> (Wide Area Network) is everything past the gateway. They can fail separately, so test both. The <b>internet</b> is everybody’s networks joined together, and the WAN socket is your way to it.',
      ),
      own: 'At home the socket for the outside line may say WAN, Internet, DSL or Line. It is often a different shape from the others, so it cannot go in the wrong hole.',
      home: 'With a parent, look at the back of your internet box, which may be called a gateway. Can you find the word LAN, or a row of numbers? Which socket goes outside? Look, but do not unplug: someone may be using it.',
    }),
  };
}
