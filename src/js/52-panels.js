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
const SPEAKER =
  '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" fill="none"/></svg>';
/* Read aloud: a speaker and the word. On a panel's last row it goes first, on the left, and the main button is on the right */
const READ = () =>
  save.read && window.speechSynthesis
    ? `<button data-read class="read">${SPEAKER}<span>Read aloud</span></button>`
    : '';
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
/* The one way to say a move was wrong or right. A round cross or tick (a shape, so never colour alone), a short word, the reason, and for a
   wrong move a kind nudge to go again. Put it where the panel already has words, in an aria-live place, so a screen reader hears it, and
   give any hidden copy of the longest words the same markup so that the panel never changes height. `head` replaces "Not that one." or "Done." */
const judged = (ok, words, head, again = 'Try again.') =>
  `<div class="judged ${ok ? 'yes' : 'no'}"><svg class="mk" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="${ok ? 'M6.5 12.5l4 4 7-8.5' : 'M7.5 7.5l9 9M16.5 7.5l-9 9'}"/></svg><span><b>${head ?? (ok ? 'Done.' : 'Not that one.')}</b> ${words}${ok || !again ? '' : ' ' + again}</span></div>`;
/* the same cross or tick on the thing itself, as a badge that stays until the next move. Gone with flag(el) */
const flag = (el, ok) => {
  if (!el) return;
  el.classList.remove('flag-yes', 'flag-no');
  if (ok === undefined) return;
  void el.offsetWidth; // so that the little shake starts again
  el.classList.add(ok ? 'flag-yes' : 'flag-no');
};
/* Tell me more (shown as the Brain bonus bar): a button that opens the detail under it, for whoever wants it. Never needed to finish a mission, never more than one to a
   panel, and no word in it that has not been taught yet. Each argument is a paragraph, or nothing. With none of them there is no button */
const more = (...all) => {
  const said = all.filter(Boolean).map((s) => `<p>${s}</p>`);
  return said.length ? `<div id="more" hidden>${said.join('')}</div>` : '';
};
/* The brain bonus: Tell me more, as a bar with a brain on it and the first few words of what is under it. A child who opens one
   for the first time finds it: a +1 floats up, the brain turns hollow with a tick, and it is counted on the win card. What has been
   found is `found` in the player's save, as 'mission:hash of the text', so it is counted once however often it is opened */
const BRAIN = () =>
  '<svg class="brain" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path class="lobe" d="M16 6.2C14.6 3.8 11 3.4 9.2 5.6 6.8 5.4 4.8 7.6 5.6 10 3.8 11 3.4 13.4 4.6 15 3.8 17 4.8 19.4 6.8 20 7 22.6 9.6 24 11.8 23.2 12.8 25.2 14.8 26 16 25.2Z"/><path class="lobe" d="M16 6.2C17.4 3.8 21 3.4 22.8 5.6 25.2 5.4 27.2 7.6 26.4 10 28.2 11 28.6 13.4 27.4 15 28.2 17 27.2 19.4 25.2 20 25 22.6 22.4 24 20.2 23.2 19.2 25.2 17.2 26 16 25.2Z"/><path class="fold" d="M16 7v18M9.5 11.2c2 .2 3.4 1.4 3.6 3.4M22.5 11.2c-2 .2-3.4 1.4-3.6 3.4M8.8 18c2.2.2 3.6-.6 4.6-2M23.2 18c-2.2.2-3.6-.6-4.6-2"/><path class="tick" d="M20 22.5l3 3 6-7.5"/></svg>';
const bonusKey = (text) => {
    let h = 5381;
    for (const c of text) h = ((h << 5) + h + c.charCodeAt(0)) | 0;
    return (S ? S.mission : 'menu') + ':' + (h >>> 0).toString(36);
  },
  foundHere = (mission) => (me().found || []).filter((k) => k.startsWith(mission + ':')).length,
  brainRow = () => {
    const n = foundHere(S.mission);
    return `<p class="brainscore" id="brainrow"><span class="ic">${BRAIN()}</span><b>Brain bonus: ${n ? n + ' found' : 'none found yet'}</b></p>`;
  };
function floatUp(from) {
  const r = from.getBoundingClientRect(),
    f = document.createElement('div');
  f.className = 'floatup';
  f.setAttribute('role', 'status');
  f.innerHTML = `<span class="ic">${BRAIN()}</span>+1 Brain bonus!`;
  f.style.left = Math.max(8, r.left) + 'px';
  f.style.top = r.top - 6 + 'px';
  document.body.append(f);
  setTimeout(() => f.remove(), matchMedia('(prefers-reduced-motion: reduce)').matches ? 2400 : 1700);
}
/* show() puts the bar in just above the text it opens, which is just above the panel's last row. On a short window there is no
   room for a bar of its own, so it goes into that row beside Close, small and with no teaser, as the old button did */
function moreButton(before) {
  const text = $('#more'),
    key = bonusKey(text.textContent),
    first = text.querySelector('p').textContent.split(/(?<=[.!?])\s/)[0],
    teaser = first.length > 62 ? first.slice(0, 60).replace(/\s\S*$/, '') + '…' : first,
    b = document.createElement('button'),
    seen = () => (me().found || []).includes(key);
  b.type = 'button';
  b.dataset.more = '';
  const paint = () => {
    b.classList.toggle('found', seen());
    b.classList.toggle('fresh', !seen());
    b.innerHTML = `<span class="disc">${BRAIN()}</span><span class="t"><b>Brain bonus${seen() ? '' : ' <span class="tag">NEW</span>'}</b><small>${teaser}</small></span><span class="chev"></span>`;
  };
  paint();
  b.setAttribute('aria-expanded', false);
  b.setAttribute('aria-controls', 'more');
  b.onclick = () => {
    b.setAttribute('aria-expanded', !(text.hidden = !text.hidden));
    sfx.key();
    if (text.hidden) return;
    if (!seen()) {
      const p = me();
      (p.found ||= []).push(key);
      keep();
      floatUp(b.querySelector('.disc'));
      paint();
      const row = $('#brainrow');
      if (row) row.outerHTML = brainRow();
    }
    for (const e of [b, text]) e.scrollIntoView({ block: 'nearest' }); // the text last: it matters more
  };
  if (matchMedia('(max-height: 820px)').matches) {
    let row = panel.querySelectorAll('.row');
    row = row[row.length - 1];
    if (!row) {
      row = document.createElement('div');
      row.className = 'row';
      panel.append(row);
    }
    b.classList.add('tight');
    text.classList.add('tight');
    row.insertBefore(b, before && before.parentNode === row ? before : null);
  } else text.before(b);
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
  modem: ['Modem', 'Joins your network to the line outside.'],
  lan: ['LAN', 'Local Area Network. The small one, on board.'],
  wan: ['WAN', 'Wide Area Network. The big one, outside.'],
  internet: ['Internet', 'Networks all over the world, joined together.'],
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
  // from here on, only the word cards use them
  message: ['Message', 'What one device sends to another.'],
  gateway: ['Gateway', 'The box your devices join, and their way out to anything outside.'],
  broadband: ['Broadband', 'A fast line that brings the internet to a home.'],
  satellite: [
    'Satellite',
    'A machine that flies round the Earth, very high up. It passes messages from one dish to another.',
  ],
  isp: ['ISP router', 'The box your internet company gives you. It is a modem and a router in one.'],
  hub: ['Hub', 'An older box. It copies every message to every cable.'],
  interference: ['Interference', 'Other things making a noise on the same radio, so that messages get lost.'],
  conflict: ['IP conflict', 'Two devices with the same number, so that messages can go to the wrong one.'],
  password: ['Strong password', 'Long and hard to guess. Three random words make a good one.'],
  hop: ['Hop', 'One step of a message’s journey, from one box to the next.'],
};
/* OK() for an opening panel, with that button beside it */
const START = (s) =>
  `<div class="row">${READ()}<button data-remind aria-expanded="false" aria-controls="words">Remind me</button>${btn('ok', s + '<kbd>E</kbd>', 1)}</div><dl class="facts" id="words" hidden>${mission()
    .remind.map((k) => fact(...WORDS[k]))
    .join('')}</dl>`;
const SAVED = (id) => (S.clues.includes(id) ? '<p class="saved">Saved to Intel</p>' : ''),
  OK = (s) => `<div class="row">${READ()}${btn('ok', (s || 'Close') + '<kbd>E</kbd>', 1)}</div>`,
  head = (s) => `<div class="top"><canvas id="pic"></canvas><h2>${s}</h2></div>`;
/* The opening card every mission shows, the same shape each time: who is speaking and what they say, then two boxed lines, the
   problem (what is in the way) and the mission (what to do), then the how-to-move help and the buttons. A mission only gives its words:
   { speaker: whose picture, say: a line or a list of lines (HTML, with no quote marks), problem, mission, ok: the button's words,
     tag: what to call it above the name (Mission), name: its title, extra: more list items under the how-to-move help (controls: false leaves that out), more: the Tell me more }.
   Each line has an icon as well as its label, so that neither colour nor position is all there is. The buttons are Read aloud on the left and
   the go button on the right, and the order on the screen is the order for a screen reader. It returns nothing: a mission that needs
   something else to happen on go sets $('#ok').onclick after it, and a plain one just shuts the panel */
const WARN =
    '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3.5 22 20.5H2z"/><path d="M12 10v5M12 17.6v.4"/></svg>',
  TARGET =
    '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle class="dot" cx="12" cy="12" r="1.6"/></svg>';
function opening(o) {
  const name = o.name ?? mission().name,
    says = [].concat(o.say || []).map((t) => `<p class="tip">“${t}”</p>`),
    list = (o.controls === false ? '' : CONTROLS) + (o.extra ?? '');
  show(
    `<div class="top"><canvas id="pic"></canvas><div class="ttl"><span class="tag">${o.tag || 'Mission'}</span><h2>${name}</h2></div></div>${says.join('')}<ul class="brief"><li class="problem">${WARN}<span><b>The problem</b> ${o.problem}</span></li><li class="goal">${TARGET}<span><b>Your mission</b> ${o.mission}</span></li></ul>${list ? `<ul class="clues">${list}</ul>` : ''}${more(o.more)}${mission().remind ? START(o.ok) : OK(o.ok)}`,
    { play: 1 },
  );
  botIcon($('#pic'), o.speaker);
  $('#ok').onclick = shut;
  keysFor('#ok'); // so that Enter goes too, as E and Space do
}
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
