/* ---------- panels ---------- */
const shade = $('#shade'),
  panel = $('#panel');
let canClose = true,
  steering = false, // the player is moving between a panel's buttons with Tab or the arrow keys
  after = null;
function show(html, o = {}) {
  if (mode !== 'panel') steering = false;
  mode = mode === 'title' && !o.play ? 'title' : 'panel';
  keys = {};
  path_ = [];
  goal = null;
  held = null;
  canClose = o.close !== false;
  hush();
  panel.className = o.wide ? 'wide' : '';
  shade.className = o.top ? 'top' : '';
  panel.onkeydown = null;
  panel.innerHTML = (canClose ? '<button id="x" aria-label="Close">×</button>' : '') + html;
  shade.hidden = false;
  panel.scrollTop = 0;
  if (canClose) $('#x').onclick = shut;
  const r = panel.querySelector('[data-read]');
  if (r) r.onclick = read;
  if ($('#more')) moreButton(r);
  const w = panel.querySelector('[data-remind]');
  if (w)
    w.onclick = () => {
      const list = $('#words');
      w.setAttribute('aria-expanded', !(list.hidden = !list.hidden));
      sfx.key();
      if (!list.hidden) list.scrollIntoView({ block: 'nearest' });
    };
  panel.focus({ preventScroll: true });
}
let tapped = -Infinity; // not 0, or clicks in the first 400 ms after loading are ignored too
let sprang = -Infinity;
/* call this when a panel opens by itself or replaces another: whoever was still tapping, or pressing keys, meant the last one */
const sprung = () => (tapped = sprang = performance.now());
panel.addEventListener(
  'click',
  (e) => {
    if (performance.now() - tapped < 400) {
      e.stopPropagation();
      e.preventDefault();
    }
  },
  true,
); // the tap that opened a panel must not also press a button in it
function shut() {
  if (!canClose) return;
  hush();
  shade.hidden = true;
  mode = 'play';
  near = null;
  S.go = 1;
  const f = after;
  after = null;
  if (f) f();
  cv.focus({ preventScroll: true });
}
const READ = () => (save.read && window.speechSynthesis ? '<button data-read>Read aloud</button>' : '');
function hush() {
  try {
    window.speechSynthesis && speechSynthesis.cancel();
  } catch (e) {}
}
function read() {
  hush();
  try {
    const u = new SpeechSynthesisUtterance(
      [...panel.querySelectorAll('h2,p,dt,dd,li,th,td')]
        .filter((e) => e.getClientRects().length) // not what is still folded away
        .map((e) => e.innerText.trim())
        .join('. '),
    );
    u.lang = 'en-IE';
    speechSynthesis.speak(u);
  } catch (e) {}
}
/* Tell me more: a button that opens the detail under it, for whoever wants it. Never needed to finish a mission, never more than one to a
   panel, and no word in it that has not been taught yet. Each argument is a paragraph, or nothing. With none of them there is no button */
const more = (...all) => {
  const said = all.filter(Boolean).map((s) => `<p>${s}</p>`);
  return said.length ? `<div id="more" hidden>${said.join('')}</div>` : '';
};
/* show() puts the button itself in the panel's last row, before Read aloud, so that it takes no height of its own */
function moreButton(before) {
  const text = $('#more'),
    rows = panel.querySelectorAll('.row'),
    b = document.createElement('button');
  let row = rows[rows.length - 1];
  if (!row) {
    row = document.createElement('div');
    row.className = 'row';
    panel.append(row);
  }
  b.type = 'button';
  b.dataset.more = '';
  b.textContent = 'Tell me more';
  b.setAttribute('aria-expanded', false);
  b.setAttribute('aria-controls', 'more');
  b.onclick = () => {
    b.setAttribute('aria-expanded', !(text.hidden = !text.hidden));
    sfx.key();
    if (!text.hidden) for (const e of [row, text]) e.scrollIntoView({ block: 'nearest' }); // the text last: it matters more
  };
  row.insertBefore(b, before && before.parentNode === row ? before : null);
}
const btn = (id, s, go) => `<button id="${id}"${go ? ' class="go"' : ''}>${s}</button>`;
/* The words a mission relies on, one line each, behind a button on its opening panel. mission().remind says which */
const WORDS = {
  network: ['Network', 'Devices joined together so they can send each other messages.'],
  cable: ['Ethernet cable', 'The cable that carries messages.'],
  light: [
    'Link light',
    'A little light by the socket. On means the cable works, and something is awake at the other end.',
  ],
  router: ['Router', 'Joins your own devices together and passes messages in and out.'],
  modem: ['Modem', 'Joins them to the line outside.'],
  lan: ['LAN', 'Local Area Network. The small one, on board.'],
  wan: ['WAN', 'Wide Area Network. The big one, outside.'],
  internet: ['Internet', 'Everything outside, joined together.'],
  wifi: ['Wi-Fi', 'Messages carried by radio.'],
  switch: ['Switch', 'Sends each message down the one cable that leads to whoever it is for.'],
  ap: ['Access point', 'The box that joins Wi-Fi to the cables.'],
  signal: ['Signal', 'How well the radio gets through. The bars show it.'],
  swap: ['Swap test', 'Change one part for one you know works, and see if that fixes it.'],
  hardware: ['Hardware', 'The parts you can touch.'],
  setting: ['Setting', 'Something you choose on a screen. You cannot see it by looking at the machine.'],
  firewall: ['Firewall', 'A guard on the door between two networks. It lets in answers to you, and stops strangers.'],
  virus: ['Virus', 'A program that copies itself from one computer to another.'],
  scan: ['Virus scan', 'Looks for a virus. It only finds what is on its list.'],
  update: ['Update', 'A newer version of a program. It mends the weak spots that a virus gets in by.'],
  address: ['IP address', 'The number that tells the network where to find a device.'],
  packet: ['Packet', 'A small piece of a message, with the address on the front.'],
  terminal: ['Terminal', 'A screen where you type commands.'],
  ping: ['ping', 'A command. It calls an address to see if anything answers.'],
  lease: ['Lease', 'An address you borrow for a while, like a ticket. The lease log says who has which.'],
  hand: ['Set by hand', 'The address was set on the device itself, so the lease log does not know about it.'],
  arp: ['arp-scan', 'A command. Every device that is awake says its number.'],
  mac: ['MAC address', 'The name a device is given in the factory.'],
  provider: ['Internet provider', 'The company that the line outside belongs to.'],
  guest: ['Guest Wi-Fi', 'A Wi-Fi for visitors. It reaches the internet, and nothing else on board.'],
  gate: ['Default gateway', 'The number of the way out. Anything for outside goes there first.'],
};
/* OK() for an opening panel, with that button beside it */
const START = (s) =>
  `<div class="row">${btn('ok', s + '<kbd>E</kbd>', 1)}<button data-remind aria-expanded="false" aria-controls="words">Remind me</button>${READ()}</div><dl class="facts" id="words" hidden>${mission()
    .remind.map((k) => fact(...WORDS[k]))
    .join('')}</dl>`;
const SAVED = (id) => (S.clues.includes(id) ? '<p class="saved">Saved to Intel</p>' : ''),
  OK = (s) => `<div class="row">${btn('ok', (s || 'Close') + '<kbd>E</kbd>', 1)}${READ()}</div>`,
  head = (s) => `<div class="top"><canvas id="pic"></canvas><h2>${s}</h2></div>`;
/* `detail` goes under Tell me more */
function talk(id, line, note, detail) {
  if (!S.chat.some((m) => m.text === line)) msg(id, line);
  show(`${head(STUFF[id].name)}<p class="tip">“${esc(line)}”</p>${note ? `<p>${note}</p>` : ''}${more(detail)}${OK()}`);
  botIcon($('#pic'), id);
  $('#ok').onclick = shut;
}
/* one row of a .facts list, left out if the word has not been taught yet */
const fact = (name, value, word, cls) =>
  !word || taught(word) ? `<dt>${name}</dt><dd${cls ? ` class="${cls}"` : ''}>${value}</dd>` : '';
const gearPic = (k, s, dy) =>
  icon($('#pic'), (g, w, h) => {
    g.translate(w / 2, h * 0.5 + (dy * w) / 112);
    g.scale((s * w) / 112, (s * w) / 112);
    GEAR[k](g, 1, {});
  });

/* start the keyboard on the useful button, and do not let a held Enter press one button after another */
function keysFor(first) {
  if (first) $(first).focus({ preventScroll: true });
  panel.querySelectorAll('button').forEach((b) =>
    b.addEventListener('keydown', (e) => {
      if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault();
    }),
  );
}
/* the arrow keys move between a panel's big answers, whether or not the keyboard is on one yet */
function choices(sel) {
  const all = [...panel.querySelectorAll(sel)];
  panel.onkeydown = (e) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key],
      on = all.filter((b) => b.isConnected && !b.disabled && !b.hidden);
    if (!d || !on.length) return;
    e.preventDefault();
    const i = on.indexOf(document.activeElement),
      to = on[i < 0 ? (d > 0 ? 0 : on.length - 1) : (i + d + on.length) % on.length];
    to.focus({ preventScroll: true });
    to.scrollIntoView({ block: 'nearest' });
  };
}

function use(id) {
  if (mode !== 'play') return;
  sfx.tap();
  const s = STUFF[id],
    c = S.c;
  if (out()) {
    if (id === 'breaker') {
      S.power = 'back';
      sfx.up();
      near = null;
      list();
      useBtn();
      taunt('ok, you found the breaker. gold star.');
      msg(
        'spool',
        'A computer runs the power, and Null told it to turn off. The breaker works by hand, so Null cannot reach it!',
      );
    } else if (s.kind === 'bot')
      talk(
        id,
        id === 'crumb'
          ? 'It was NOT me this time. The breaker is in engineering, right at the back!'
          : 'Power is out. Get to the breaker in engineering, at the back of the ship.',
      );
    else {
      show(
        `<h2>No power</h2><p>Nothing here works in the dark. Find the breaker in engineering, at the back of the ship.</p>${OK()}`,
      );
      $('#ok').onclick = shut;
    }
    return;
  }
  if (id === 'breaker') return;
  S.seen[id === 'table' ? 'juno' : id] = 1; // Juno does the talking at the ops table
  if (mission().use?.(id) || here.use?.(id)) {
    list();
    return;
  }
  if (!taught(id)) {
    later();
    return;
  }
  if (id === 'modem') {
    modem();
    return;
  }
  if (s.kind === 'spot') {
    extra(id);
    return;
  }
  const { status, tip, detail, rows = '' } = mission().about?.(id) || {}; // rows: extra ones in the router's panel. detail: for Tell me more
  if (s.kind === 'dev') {
    learn('d:' + id);
    show(
      `${head(cap(s.name))}<dl class="facts">${fact('Status', linked(id) ? status || 'Stable all day' : 'Not connected')}${fact('Joined by', wireless(id) ? 'Wi-Fi' : 'Cable', 'wifi')}${fact('IP address', linked(id) ? ipH(c.addr[id]) : 'None', 'address', 'num')}${linked(id) ? fact('Default gateway', ipH(1), 'gate', 'num') + fact('Set by', byHand(id) ? 'Someone, by hand' : 'The router, automatically', 'setby') : ''}</dl>${tip || taught('address') ? `<p class="tip">${tip || 'An IP address is how the network finds a device. On this ship they all start 192.168.1, so the last number is the one that matters.'}</p>` : ''}${SAVED('d:' + id)}${more(detail, taught('address') && 'No two devices on one network should have the same IP address.', taught('mac') && `Its MAC address, the name it was given in the factory, is <span class="num">${MAC[id]}</span>.`)}${OK()}`,
    );
    devIcon($('#pic'), id);
    $('#ok').onclick = shut;
  } else if (id === 'router') {
    learn('router');
    show(
      `${head('Router')}<dl class="facts"><dt>Lights</dt><dd>All normal</dd><dt>Cables</dt><dd>Secure</dd>${fact('Ship side (LAN)', ipH(1), 'address', 'num')}${fact('Outside (WAN)', '203.0.113.7', 'address', 'num')}${fact('Door to the outside', 'Answers to us, and nothing else', 'firewall')}${rows}</dl><p class="tip">${taught('address') ? 'The router has two numbers, one for each side. ' : ''}${
        taught('wan')
          ? 'The router stands between two networks: the ship’s own (LAN) and everything outside (WAN). Blue cable is WAN, orange is LAN.'
          : 'The router stands between the ship’s own devices and everything outside. Anything for Earth goes on to the modem, along the blue cable.'
      } At home, one box is often the router, ${taught('plates') ? 'the switch ' : ''}and the Wi-Fi all together.</p>${tip ? `<p class="tip">${tip}</p>` : ''}${SAVED(id)}${more(detail)}${OK()}`,
    );
    devIcon($('#pic'), 'router');
    $('#ok').onclick = shut;
  } else if (id === 'book') {
    learn('book');
    show(
      `${head('Lease log')}<p>Every address the router has handed out:</p><dl class="facts">${IDS.filter(
        (d) => !byHand(d),
      )
        .sort((a, b) => c.addr[a] - c.addr[b])
        .map((d) => `<dt class="num">${ipH(c.addr[d])}</dt><dd>${cap(The(d))}</dd>`)
        .join(
          '',
        )}<dt>.2 to .8</dt><dd>Terminal, Vega, helm, access point, Vega’s projector, power computer, engine core</dd><dt>.101 to .105</dt><dd>Killbots</dd><dt>.106</dt><dd>Pip</dd></dl><p class="tip">A device whose address was set by hand never shows up in this log.</p>${SAVED(id)}${more('The way a router hands out addresses is called DHCP.')}${OK()}`,
    );
    gearPic('book', 0.95, 48);
    $('#ok').onclick = shut;
  } else if (id === 'scanner') term();
  else if (id === 'plates') swInfo(`<p>Every ${parcel(1)} is going to the right place.</p>`);
  else if (ready() && (id === 'table' || id === judge())) debrief();
  else if (id === 'table' && mission().debrief)
    talk(
      'juno',
      'We debrief when we have evidence, not before.',
      `Still to do: ${mission().debrief.need().join(', and ')}.`,
    );
  else if (mission().judge && id === judge() && mission().debrief)
    // somebody else hears the proof, in a mission that says so
    talk(
      id,
      mission().crew?.()[id] || 'Bring me the evidence, not before.',
      `Still to do: ${mission().debrief.need().join(', and ')}.`,
    );
  else {
    const who = id === 'table' ? 'juno' : id;
    talk(who, mission().crew?.()[who] || 'All quiet here. Carry on.');
  }
  list();
}
function taskDone(k) {
  if (S.tasks[k]) return;
  S.tasks[k] = true;
  learn(k);
  list();
  mission().taskDone?.(k);
}
/* Null cuts the power. The breaker in use() puts it back */
function blackout(line) {
  S.power = 'off';
  packs = [];
  sfx.down();
  near = null;
  useBtn();
  list();
  taunt(line);
}
