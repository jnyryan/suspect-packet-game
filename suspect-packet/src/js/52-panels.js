/* ---------- panels ---------- */
const shade = $('#shade'),
  panel = $('#panel');
let canClose = true,
  after = null;
function show(html, o = {}) {
  mode = mode === 'title' && !o.play ? 'title' : 'panel';
  keys = {};
  path_ = [];
  goal = null;
  held = null;
  canClose = o.close !== false;
  hush();
  panel.className = o.wide ? 'wide' : '';
  panel.innerHTML = (canClose ? '<button id="x" aria-label="Close">×</button>' : '') + html;
  shade.hidden = false;
  panel.scrollTop = 0;
  if (canClose) $('#x').onclick = shut;
  const r = panel.querySelector('[data-read]');
  if (r) r.onclick = read;
  panel.focus({ preventScroll: true });
}
let tapped = -Infinity; // not 0, or clicks in the first 400 ms after loading are ignored too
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
      [...panel.querySelectorAll('h2,p,dt,dd,li')].map((e) => e.innerText.trim()).join('. '),
    );
    u.lang = 'en-IE';
    speechSynthesis.speak(u);
  } catch (e) {}
}
const btn = (id, s, go) => `<button id="${id}"${go ? ' class="go"' : ''}>${s}</button>`;
const SAVED = '<p class="saved">Saved to Intel</p>',
  OK = (s) => `<div class="row">${btn('ok', (s || 'Close') + '<kbd>E</kbd>', 1)}${READ()}</div>`,
  head = (s) => `<div class="top"><canvas id="pic"></canvas><h2>${s}</h2></div>`;
function talk(id, line, note) {
  if (!S.chat.some((m) => m.text === line)) msg(id, line);
  show(`${head(STUFF[id].name)}<p class="tip">“${line}”</p>${note ? `<p>${note}</p>` : ''}${OK()}`);
  botIcon($('#pic'), id);
  $('#ok').onclick = shut;
}
const gearPic = (k, s, dy) =>
  icon($('#pic'), (g, w, h) => {
    g.translate(w / 2, h * 0.5 + (dy * w) / 112);
    g.scale((s * w) / 112, (s * w) / 112);
    GEAR[k](g, 1, {});
  });

function use(id) {
  if (mode !== 'play') return;
  sfx.tap();
  const s = STUFF[id],
    c = S.c,
    n = dupe();
  if (out()) {
    if (id === 'breaker') {
      S.power = 'back';
      sfx.up();
      near = null;
      list();
      useBtn();
      taunt('ok, you found the breaker. gold star.');
    } else if (s.kind === 'bot')
      talk(
        id,
        id === 'crumb'
          ? 'It was NOT me this time. The breaker is at the far left end of the ops deck!'
          : 'Power is out. Get to the breaker at the far left end of the ops deck.',
      );
    else {
      show(
        `<h2>No power</h2><p>Nothing here works in the dark. Find the breaker at the far left end of the ops deck.</p>${OK()}`,
      );
      $('#ok').onclick = shut;
    }
    return;
  }
  if (id === 'breaker') return;
  if (id === 'modem') {
    modem();
    return;
  }
  if (s.kind === 'spot') {
    extra(id);
    return;
  }
  if (s.kind === 'dev') {
    S.seen[id] = 1;
    const bad = id === c.victim || id === c.culprit,
      own = id !== c.culprit;
    learn('d:' + id);
    show(
      `${head(cap(s.name))}<dl class="facts"><dt>Status</dt><dd>${id === c.victim ? 'Keeps dropping out' : bad ? 'Cuts out now and then too' : 'Stable all day'}</dd><dt>IP address</dt><dd class="num">${ipH(c.addr[id])}</dd><dt>Set by</dt><dd>${own ? 'The router, automatically' : pro() ? 'Manual entry' : 'Someone, by hand'}</dd>${pro() ? `<dt>MAC address</dt><dd>${MAC[id]}</dd>` : ''}</dl><p class="tip">${pro() ? 'No two devices on one network should have the same IP address. Compare this with the others.' : 'An IP address is how the network finds a device. On this ship they all start 192.168.1, so the last number is the one that matters.'}</p>${SAVED}${OK()}`,
    );
    devIcon($('#pic'), id);
    $('#ok').onclick = shut;
  } else if (id === 'router') {
    S.seen.router = 1;
    learn('router');
    show(
      `${head('Router')}<dl class="facts"><dt>Lights</dt><dd>All normal</dd><dt>Cables</dt><dd>Secure</dd><dt>Ship side (LAN)</dt><dd class="num">${ipH(1)}</dd><dt>Outside (WAN)</dt><dd class="num">203.0.113.7</dd></dl><p class="tip">The router stands between two networks: the ship’s own (LAN) and everything outside (WAN). Blue cable is WAN, orange is LAN. At home, one box is often the router, the switch and the Wi-Fi all together.</p><p class="tip">Watch the packets marked ${n}. Do they always go to the same place?</p>${SAVED}${OK()}`,
    );
    devIcon($('#pic'), 'router');
    $('#ok').onclick = shut;
  } else if (id === 'book') {
    S.seen.book = 1;
    learn('book');
    show(
      `${head('Lease log')}<p>Every address the router has handed out${pro() ? ' over DHCP' : ''}:</p><dl class="facts">${IDS.filter(
        (d) => d !== c.culprit,
      )
        .sort((a, b) => c.addr[a] - c.addr[b])
        .map((d) => `<dt class="num">${ipH(c.addr[d])}</dt><dd>${cap(The(d))}</dd>`)
        .join(
          '',
        )}<dt>.2 to .5</dt><dd>Terminal, Vega, helm, access point</dd><dt>.101 to .105</dt><dd>Killbots</dd></dl><p class="tip">A device whose address was typed in by hand never shows up in this log.</p>${SAVED}${OK()}`,
    );
    gearPic('book', 0.95, 48);
    $('#ok').onclick = shut;
  } else if (id === 'scanner') term();
  else if (id === 'plates') board();
  else if (id === 'table' || (id === 'juno' && ready())) {
    S.seen.juno = 1;
    ready()
      ? debrief()
      : talk(
          'juno',
          'We debrief when we have evidence, not before.',
          `Still to do: ${[!S.tasks.scan && 'flag the bad address on the terminal in the barracks', !S.tasks.plates && 'sort the packets at the switch in the server bay'].filter(Boolean).join(', and ')}.`,
        );
  } else {
    S.seen[id] = 1;
    if (id === 'juno')
      talk(
        id,
        'Null got into one of our devices and changed a setting. Find which one. Then meet me at the ops table with two pieces of intel.',
      );
    if (id === 'spool')
      talk(
        id,
        'Every cable is solid and every link light is on. So it is not the hardware. Somebody changed something.',
      );
    if (id === 'ledger')
      talk(id, 'A ledger is a book of records, and mine is never wrong. One device, one address. Check the lease log.');
    if (id === 'latch') {
      if (pro()) learn('joined');
      talk(
        id,
        pro()
          ? `${cap(The(others()[0]))} joined the network last night. New arrival, same night as the attack. I would lock it up now.`
          : 'I trust nobody. Neither should you. Somebody set an address by hand on this ship.',
      );
    }
    if (id === 'beacon')
      talk(
        id,
        'Get on the terminal in the barracks and type arp-scan. Every device has to answer. If two answer to one address, you have found your problem.',
      );
    if (id === 'crumb')
      talk(id, 'I defuse bombs for a living and everyone still thinks I broke the router. I bumped it ONCE.');
  }
  list();
}
/* after the first task Null cuts the power */
function taskDone(k) {
  if (S.tasks[k]) return;
  S.tasks[k] = true;
  learn(k);
  list();
  if (S.power === 'on')
    after = () => {
      S.power = 'off';
      packs = [];
      sfx.down();
      near = null;
      useBtn();
      list();
      taunt('getting warm. let me get the lights for you :)');
    };
}
