/* ---------- mission: Take a Ticket. The router has ten addresses to lend, and all ten are out, because the ticket time was set to
   forever. Put the lease log beside a scan, find out whose ticket nobody needs, and put the time back to one day ---------- */
{
  /* S.c.more: the six visitors' devices that still have a ticket. One was left behind (S.c.stay) and the rest have gone home.
     S.nap (and S.c.nap): the ship's own device that is asleep. S.lasts: how long a ticket lasts. S.freed: the number handed to the tablet */
  const VISITORS = {
      watch: ['visitor’s watch', '02:57:41:00:00:31'],
      camera: ['visitor’s camera', '02:43:41:00:00:42'],
      phone: ['visitor’s phone', '02:50:48:00:00:53'],
      reader: ['visitor’s e-reader', '02:45:52:00:00:64'],
      speaker: ['visitor’s speaker', '02:53:50:00:00:75'],
      handheld: ['visitor’s handheld game', '02:48:47:00:00:86'],
    },
    TICKETS = Array.from({ length: 10 }, (_, i) => i + 10), // .10 to .19
    NUM = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'],
    num = (n) => NUM[n].toLowerCase(),
    TIMES = { minute: 'One minute', day: 'One day', forever: 'Forever' },
    /* who has a ticket, by number: every line of the lease log */
    holder = (n) =>
      IDS.find((d) => S.c.addr[d] === n) || Object.keys(S.c.more).find((k) => S.c.more[k].n === n && k !== 'itab'),
    taken = () => TICKETS.filter((n) => holder(n) || S.freed === n),
    silent = () => TICKETS.filter((n) => holder(n) && !answers(n).length),
    /* the name of one, with the right word in front */
    who = (k) => (k === 'itab' ? 'the inspector’s tablet' : DEV[k] ? The(k) : `a ${nameOf(k)}`),
    stray = () => S.c.more[S.c.stay],
    WHERE = { laptop: 'on its desk', console: 'on its shelf', tv: 'on its stand' };

  /* ---- drawings ---- */
  TALL.itab = 84;
  TALL.sofa = 62;
  GEAR.itab = (g, t, o) => {
    R(g, -30, -30, 60, 30, 4, '#8a6a42'); // a crate to lean on
    P(g, 'M-30 -15H30', null, 3);
    R(g, -27, -80, 54, 46, 6, '#dfe6da');
    R(g, -21, -74, 42, 34, 2, '#0d1a2b', 2);
    if (o.face) return face(g, 0, -57, t, o.face);
    for (let i = 0; i < 4; i++) R(g, -15 + i * 5, -62 - i * 2.5, 3.5, 4 + i * 2.5, 0, '#6fe3ff', 0);
    if (S?.freed) P(g, 'M6 -62l4 4l7 -8', null, 3.5, '#7fd08a');
    else P(g, 'M7 -68l9 9m0 -9l-9 9', null, 3.5, '#ff7a5c');
    T(g, S?.freed ? '.' + S.freed : 'no address', 0, -49, S?.freed ? 13 : 7.5, '#eef2e6');
  };
  GEAR.itab.fit = [110, 42];
  /* down the back of the sofa: only a glow. The sofa itself is part of the rec deck */
  GEAR.sofa = (g, t, o) => {
    if (o.off || S?.c?.more?.[S.c.stay]?.gone) return;
    const a = still ? 0.8 : 0.45 + 0.45 * Math.sin(t * 5);
    g.globalAlpha = a;
    C(g, 34, -34, 17, '#6fe3ff55', 0);
    P(g, 'M20 -50l-7 -8M34 -54V-65M48 -50l7 -8', null, 3, '#6fe3ff');
    g.globalAlpha = 1;
    R(g, 26, -44, 16, 14, 3, '#dfe6da', 2.5);
  };
  /* the ticket time, as a suspect: a ticket machine with a clock on it */
  GEAR.ticket = (g, t, o) => {
    R(g, -40, -116, 80, 112, 9, '#37433e');
    C(g, 0, -86, 21, '#eef2e6', 3);
    P(g, 'M0 -98V-86L9 -80', null, 3.5);
    R(g, -22, -26, 44, 7, 2, '#0d1512', 0);
    P(g, 'M-15 -24H15V2l-5 -5l-5 5l-5 -5l-5 5l-5 -5l-5 5z', '#f5a92f', 3);
    if (o.face) {
      R(g, -32, -62, 64, 32, 8, '#37433e', 0);
      face(g, 0, -47, t, o.face);
    }
  };
  GEAR.ticket.fit = [136, 57];

  /* ---- the inspector's tablet ---- */
  function tab() {
    learn('itab');
    show(
      `${head('Inspector’s tablet')}<dl class="facts"><dt>Wi-Fi</dt><dd>Joined</dd><dt>Signal</dt><dd>${barsPic(bars(signal(STUFF.itab.x, STUFF.itab.y)))} ${strong(signal(STUFF.itab.x, STUFF.itab.y))}</dd><dt>IP address</dt><dd class="bad">None</dd></dl><p class="tip">${both(
        'It is on the Wi-Fi, but it has no number. So nothing can be sent to it. Who hands out the numbers?',
        '“Asking for an address. No answer. Asking again.” It has joined the Wi-Fi, but with no address it cannot send or get a thing.',
      )}</p>${SAVED('itab')}${OK()}`,
    );
    gearPic('itab', 1.05, 46);
    $('#ok').onclick = shut;
  }

  /* ---- the lease log: ten tickets. Once the ship has been scanned it shows who answered too ---- */
  const row = (n, o = {}) => {
    const k = holder(n),
      up = answers(n).length > 0;
    return `<span class="num">.${n}</span><span>${k ? cap(DEV[k] ? name_(k) : nameOf(k)) : 'Nobody'}</span>${S.arp ? `<span class="${up ? 'yes' : 'no'}">${up ? '✓ answered' : '✗ silent'}</span>` : o.blank ? '<span></span>' : ''}`;
  };
  const name_ = (d) => DEV[d].name;
  function log() {
    S.seen.book = 1;
    if (!S.tasks.book) taskDone('book');
    if (S.arp) learn('scan');
    found();
    show(
      `${head('Lease log')}<p class="tip">${both(
        'A <b>lease</b> is a number you borrow, like a ticket. The router has ten, .10 to .19.',
        'A <b>lease</b> is an address you borrow for a while. The router hands them out (that is called DHCP) from its range, .10 to .19.',
      )}</p><dl class="facts"><dt>Tickets taken</dt><dd>${taken().length} of 10</dd><dt>Each one lasts</dt><dd>${TIMES[S.lasts]}</dd></dl><ul class="tix${S.arp ? ' three' : ''}">${TICKETS.map((n) => `<li>${row(n)}</li>`).join('')}</ul><p class="tip">${
        S.arp
          ? 'The marks come from your scan.'
          : both(
              'Are all of these still on board? arp-scan on the terminal asks everybody.',
              'The log says who took a ticket. It does not say who is still here. A scan would.',
            )
      } The ship’s own machines, the killbots and Pip have numbers kept aside.</p>${SAVED('book')}${OK()}`,
      { wide: 1 },
    );
    gearPic('book', 0.95, 48);
    $('#ok').onclick = shut;
  }

  /* both halves of the proof are in: Null has something to say */
  function found() {
    if (S.told || !S.clues.includes('book') || !S.clues.includes('scan')) return;
    S.told = 1;
    after = () => taunt('no tickets left? what a shame.');
  }

  /* ---- once it is proved: free a ticket nobody needs, then put the time right ---- */
  function fix() {
    sprung();
    S.freed ? time() : free_();
  }
  function free_(note, bad) {
    S.arp = true; // the scan goes beside the log
    show(
      `<h2>Free a ticket</h2><p class="tip${bad ? ' bad' : ''}" id="log" aria-live="polite">${
        note ||
        both(
          'The inspector’s tablet needs a number. Which ticket does nobody need any more?',
          'The log and the scan, side by side. Free one ticket that nobody needs, for the inspector’s tablet.',
        )
      }</p><div class="tix three">${TICKETS.map((n) => `<button data-free="${n}">${row(n)}</button>`).join('')}</div>${READ() ? `<div class="row">${READ()}</div>` : ''}`,
      { wide: 1, close: false },
    );
    choices('[data-free]');
    keysFor();
    panel.querySelectorAll('[data-free]').forEach(
      (b) =>
        (b.onclick = () => {
          const n = +b.dataset.free,
            k = holder(n);
          if (k === S.nap || answers(n).length) {
            sfx.no();
            free_(
              k === S.nap
                ? `Ledger: “Stop! ${cap(The(k))} is only asleep. Wake it up, and two devices have one number. That is a whole other case.”`
                : `Something answers at .${n}. ${
                    k === S.c.stay
                      ? `The ${stray().name} is still on board somewhere, and still using it.`
                      : `${cap(who(k))} is using it.`
                  }`,
              true,
            );
            panel.querySelector(`[data-free="${n}"]`).focus({ preventScroll: true });
            return;
          }
          delete S.c.more[k];
          S.freed = n;
          S.c.more.itab = { name: 'inspector’s tablet', n, mac: '02:49:54:00:00:97' };
          sfx.up();
          sprung();
          time(`The inspector’s tablet took .${n}. It works!`);
        }),
    );
  }
  function time(news) {
    show(
      `${head('How long should a ticket last?')}<p class="tip ok" id="log" aria-live="polite">${news || `The inspector’s tablet has .${S.freed}.`} ${both(
        'Now stop it happening again.',
        'That is one visitor. Now change the setting, or it will happen again.',
      )}</p><div class="picks">${Object.entries(TIMES)
        .map(
          ([k, s]) =>
            `<button data-time="${k}" aria-pressed="${k === S.lasts}">${s}${k === S.lasts ? ' (now)' : ''}</button>`,
        )
        .join('')}</div>${READ() ? `<div class="row">${READ()}</div>` : ''}`,
      { close: false },
    );
    gearPic('ticket', 0.85, 48);
    choices('[data-time]');
    keysFor();
    panel.querySelectorAll('[data-time]').forEach(
      (b) =>
        (b.onclick = () => {
          const k = b.dataset.time,
            l = $('#log');
          if (k !== 'day') {
            sfx.no();
            l.className = 'tip bad';
            l.textContent =
              k === 'forever'
                ? 'That is what it is now. Visitors go home, and their tickets never come back.'
                : both(
                    'Then everybody has to ask for their ticket again every minute. That is a lot of asking!',
                    'That would work, but every device would be back at the desk all day long to keep its ticket. Pick something longer.',
                  );
            return;
          }
          S.lasts = k;
          cured();
          canClose = true;
          finish('itab', 'router');
        }),
    );
  }

  MISSIONS.tickets = {
    name: 'Take a Ticket',
    level: 10,
    line: 'Numbers can run out.',
    words: ['lease', 'MAC address'],
    remind: ['address', 'ping', 'terminal', 'wifi', 'setting'],
    get hacked() {
      return !!S?.told; // nobody knows it was Null until the log and the scan are side by side
    },
    state() {
      const first = !record(me(), 'tickets').plays, // everybody starts with the same one
        pool = first ? [12, 15, 17, 11, 10, 13, 14, 16, 18, 19] : mix(TICKETS),
        stay = first ? 'phone' : pick(Object.keys(VISITORS)),
        nap = first ? 'laptop' : pick(['laptop', 'console', 'tv']);
      return {
        x: 1130,
        y: 1400, // in the cargo bay, not far from the tablet
        dir: -1,
        c: {
          addr: Object.fromEntries(IDS.map((d, i) => [d, pool[i]])),
          street: [...TICKETS],
          more: Object.fromEntries(
            Object.entries(VISITORS).map(([k, [name, mac]], i) => [
              k,
              { name, mac, n: pool[i + 4], ...(k === stay ? {} : { gone: 1 }) },
            ]),
          ),
          stay,
          nap,
          culprit: 'ticket',
        },
        nap,
        lasts: 'forever',
        tasks: { book: false, scan: false },
      };
    },
    things: () => ({
      itab: { name: 'inspector’s tablet', x: 920, y: 1345, hw: 30, kind: 'spot' },
      sofa: { name: 'sofa', x: 230, y: 352, hw: 70, kind: 'spot', ay: -46, flat: true },
    }),
    places: { latch: [985, 1445], ledger: [1235, 345] },
    open() {
      show(
        `${head(both('No number', 'No address'))}<p class="tip">“${both(
          'We have an inspector on board. Their tablet is on the Wi-Fi, but it says “no address”. It cannot send a thing. Sort it out!',
          'An inspector, today of all days. Their tablet has joined the Wi-Fi with full bars, and it says “no address”. It cannot send a thing. Find out why.',
        )}”</p><ul class="clues">${CONTROLS}<li><b>Solve it:</b> ${both(
          'find out why, then bring Juno two pieces of proof.',
          'find out why, then take two pieces of proof to Juno at the ops table.',
        )}</li></ul>${START('Let’s go')}`,
        { play: 1 },
      );
      botIcon($('#pic'), 'juno');
      $('#ok').onclick = shut;
    },
    todo: () => [
      [!!S.seen.itab, 'Look at the inspector’s tablet'],
      [S.tasks.book, 'Read the lease log'],
      [S.tasks.scan, 'Run arp-scan on the terminal'],
      [S.fixed, 'Prove it to Juno'],
    ],
    mark: (id) =>
      ({ itab: !S.seen.itab, book: !S.tasks.book || (S.arp && !S.clues.includes('scan')), scanner: !S.tasks.scan })[
        id
      ] || false,
    label: (id) => ({ itab: 'Inspector’s tablet', sofa: S.seen.sofa ? 'Sofa' : '' })[id],
    action: (id) => ({ itab: 'Look at the tablet', sofa: 'Look behind the sofa' })[id],
    among(L) {
      // whatever is asleep
      const s = STUFF[S.nap],
        z = (i) => (still ? i * 0.33 : (t * 0.4 + i / 3) % 1);
      if (s && linked(S.nap))
        L.push({
          y: s.y + 1,
          f() {
            for (let i = 0; i < 3; i++) {
              g.globalAlpha = still ? 1 : 1 - z(i);
              T(g, 'z', s.x + s.hw + 4 + z(i) * 26, s.y - 62 - z(i) * 44, 15 + z(i) * 12, '#b9d3dc');
            }
            g.globalAlpha = 1;
          },
        });
    },
    use(id) {
      if (id === 'itab') tab();
      else if (id === 'book') log();
      else if (id === 'sofa') {
        learn('sofa');
        show(
          `${head('Sofa')}<p>${both(
            `Something is glowing down the back. It is a <b>${stray().name}</b>, and it is still awake!`,
            `Down the back, under some popcorn: a <b>${stray().name}</b>. Its battery is nearly flat, but it is awake.`,
          )}</p><p class="tip">Left behind after film night. It still has its ticket, and it still answers.</p>${SAVED('sofa')}${OK()}`,
        );
        icon($('#pic'), (g, w, h) => {
          g.translate(w / 2, h * 0.72);
          g.scale(w / 130, w / 130);
          R(g, -52, -44, 104, 34, 9, '#6b4a5a'); // its back, with the cushions pulled away
          g.save();
          g.translate(-34, -6);
          GEAR.sofa(g, 0.3, {});
          g.restore();
          R(g, -60, -22, 120, 36, 9, '#8a6075');
          P(g, 'M0 -20V12', null, 3);
        });
        $('#ok').onclick = shut;
      } else {
        if (id === 'ap') learn('ap');
        if (id === 'spool' && pro()) learn('spool');
        return false;
      }
      return true;
    },
    /* after arp-scan. How many of the tickets are silent can only be said by somebody who has read the log */
    scanned() {
      if (!S.tasks.scan) {
        S.tasks.scan = true;
        list();
      }
      if (!S.seen.book) return ['', 'Now read the lease log. Is everybody with a ticket on this list?'];
      const fresh_ = learn('scan');
      found();
      return [
        fresh_ ? 'g' : '',
        `${NUM[silent().length]} of the ten tickets did not answer. Their names are in the lease log.`,
      ];
    },
    crew: () => ({
      juno: both(
        'Get that tablet a number. And find out why it did not get one. Two pieces of proof.',
        'The inspector is in the mess, drinking our tea and writing things down. Find out why there was no address to give, and bring me two pieces of proof.',
      ),
      ledger: both(
        'Every visitor takes a number, like a ticket. I have ten. After one day, a ticket comes back to me. That is the rule.',
        'Ten tickets, .10 to .19, for one day each. That is the rule. Some devices never take one: somebody types a number in by hand, and my log knows nothing about it. They had better not pick one of mine.',
      ),
      latch: both(
        'I have checked that tablet twice. Full bars. No number. Very suspicious.',
        'Full bars and no address. I have searched it twice. I have also arrested the rec deck sofa. It was glowing.',
      ),
      beacon: both(
        'Film night was great! Six visitors. They all went home days ago.',
        'Six visitors for film night, and every one of them joined the Wi-Fi. They all went home days ago.',
      ),
      spool: both(
        'The Wi-Fi is fine. You can see that from the bars.',
        'I turned the access point off and on this morning. It came straight back. I am sure that is nothing to do with it.',
      ),
      crumb: 'There were tickets? Nobody told me there were tickets.',
      core: both(
        'The tablet asked for a number. The router said there were none left.',
        'The tablet keeps asking the router for an address. Every time, the router says it has none left to give.',
      ),
    }),
    asks: [
      [
        'What does arp-scan do?',
        () =>
          'It asks the whole ship about every number: who has this one? Whoever is awake answers with their MAC address.',
      ],
    ],
    about(id) {
      if (id === 'core') return { status: 'One tablet has no address. Everything else on board is working.' };
      if (id === 'router')
        return {
          rows: `<dt>Hands out</dt><dd>.10 to .19</dd><dt>Ticket time</dt><dd>${TIMES[S.lasts]}</dd>`,
          tip: both(
            'The router lends every visitor a number, like a ticket.',
            'The router runs the ticket desk too. It is called DHCP, and the ticket time is one of its settings.',
          ),
        };
      if (id === 'scanner')
        return {
          tip: S.tasks.scan
            ? 'The first column is the IP address. The second is the MAC address, the name a device is given in the factory.'
            : both(
                'arp-scan asks the whole ship: who has this number? Try it.',
                'arp-scan asks the whole ship who has each number. Only a device that is awake can answer. Press Tab to finish a command.',
              ),
        };
      if (id === S.nap)
        return {
          status: 'Asleep',
          tip: both(
            'Fast asleep, so it answers nobody. It still needs its number when it wakes up.',
            'It is asleep, so it will not answer a ping or a scan. It still needs its ticket for when it wakes up.',
          ),
        };
      return {};
    },
    clue(id) {
      return {
        itab: 'Inspector’s tablet: four bars, but no address.',
        ap: 'Access point: working, and every killbot is on it.',
        book: `Lease log: ten tickets, ten taken, and each one lasts forever.`,
        scan: 'arp-scan: six of those ten do not answer.',
        router: 'Router: the ticket time is set to forever.',
        ['d:' + S.c.nap]: `${cap(The(S.c.nap))}: asleep ${WHERE[S.c.nap]}, and has ticket .${S.c.addr[S.c.nap]}.`,
        sofa: `Rec deck sofa: a ${stray()?.name} was left behind, and is still awake.`,
        spool: 'Spool turned the access point off and on this morning.',
      }[id];
    },
    hints: () =>
      S.clues.includes('book') && S.clues.includes('scan')
        ? [
            'All ten tickets are out, and most of those devices have gone. Why did the tickets not come back?',
            'The lease log says how long a ticket lasts. Show Juno that, and your scan.',
          ]
        : [
            'The lease log, in the server bay, says who has a ticket. The terminal says who is still here.',
            'Type arp-scan on the terminal. Then count how many of the ten answered.',
          ],
    debrief: {
      ask: 'Why is there no number for the tablet?',
      names: { itab: 'inspector’s tablet', ticket: 'ticket time setting' },
      suspects: () => ['itab', 'ap', S.c.nap, 'ticket'],
      need: () =>
        [
          !S.clues.includes('book') && 'read the lease log',
          !S.tasks.scan && 'run arp-scan on the terminal',
          S.tasks.scan &&
            S.clues.includes('book') &&
            !S.clues.includes('scan') &&
            'check the lease log against your scan',
        ].filter(Boolean),
      problem: () => 'The inspector’s tablet has full bars and no address.',
      alibi: (d) =>
        d === 'itab'
          ? 'I joined the Wi-Fi. I asked for a number, very politely, forty times. There were none left.'
          : d === 'ap'
            ? 'Look at its bars. All four. The killbots work through me, and so does everything else with no cable.'
            : 'I was asleep! I have one ticket, and I need it when I wake up. Who has the other nine?',
      /* one clue that the tickets never come back, and one that most of them are not being used */
      weak(p) {
        const forever = p.includes('book') || p.includes('router');
        if (forever && p.includes('scan')) return '';
        if (p.includes('scan')) return 'So most of them have gone. Then why do they still have a ticket?';
        if (forever) return 'So all ten are out. Does anybody still need them? Show me who is really here.';
        return 'That does not tell me where the numbers went. Try another pair.';
      },
      solved: () =>
        both(
          'Null changed the ticket time from one day to forever. The visitors went home, but their tickets never came back. So there were none left.',
          'Null changed one setting: the ticket time, from one day to forever. Visitors took tickets and went home, and not one ever came back to the desk. Ten out, none left.',
        ),
      fix,
    },
    card: () => ({
      badge: 'Next, please',
      learned: both(
        'The router lends out numbers, like tickets. That is a <b>lease</b>. When the time is up, the number goes to somebody else. <b>arp-scan</b> shows who is really here.',
        'The router hands out addresses with <b>DHCP</b>. Each one is a <b>lease</b>, for a set time. <b>arp-scan</b> asks who has each address, and lists the <b>MAC address</b> of whoever answers.',
      ),
      ownEasy: 'Most routers have far more than ten numbers, so at home this is rare. It can happen in a busy café.',
      own: 'Ten tickets is far fewer than most routers have, so at home this is rare. It happens more in busy cafés and schools. A real device with no ticket often makes up an address starting 169.254. If you ever see one, this is why.',
      home: 'With a parent, find the list of connected devices on your own router. Is there anything on it that left weeks ago?',
      last: 'forever is a nice long time :)',
    }),
  };
}
