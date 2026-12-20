/* ---------- terminal ---------- */
/* A mission can have commands of its own (`cmds`). The rest have the real ones that have been taught. It can also put buttons of its own
   beside “Leave terminal” (`desk`: [id, words, what it does]), and hear about each ping (`pinged`) and scan (`scanned`). Both of
   those may answer with a line to print, as [class, text]. `earth` says what ping earth prints, as a list of such lines, or nothing
   for the usual. `quiet(n)` is true for a number that does not answer just now, and `trace` says what traceroute prints, for a mission that has it.
   term(at) is the same window on another device: { name, n: its number, cmds, desk }. What it prints is kept in S.term2, and `at` is
   passed on to pinged(), earth() and about('scanner'), so that a mission can tell who is asking */
const CMDS = () =>
  mission().cmds ||
  ['arp-scan', 'ping', ...(mission().trace && S.again ? ['traceroute'] : []), 'help'].filter(
    (c) => c !== 'arp-scan' || taught('arp'),
  );
function term(at) {
  const cmds = at?.cmds || CMDS(),
    desk = (at ? at.desk : mission().desk) || [],
    k = at ? 'term2' : 'term',
    self = at ? at.n : TERM;
  if (!S[k]?.length) S[k] = [['h', `${at ? cap(at.name).toUpperCase() : 'SHIP TERMINAL'}. Type help for commands.`]];
  show(
    `<h2 style="padding-right:54px">${at ? cap(at.name) : 'Terminal'}</h2><p>This ${at ? at.name : 'terminal'} is on the ship’s network too. ${self ? `Its address is <b>${ip(self)}</b>.` : 'It has <b>no address</b>.'}</p><div id="out" role="log" tabindex="0"></div><form id="cmd"><label for="in">&gt;</label><input id="in" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="40" placeholder="type a command">${btn('run', 'Run', 1)}</form><div class="row" id="chips"></div><p class="tip" id="log"></p>${more('Type a command, or tap the buttons. They do the same thing. On a keyboard, Tab finishes a word for you.', cmds.includes('arp-scan') && 'Only a device that is awake can answer a ping or a scan.')}<div class="row">${desk.map(([id, words]) => btn(id, words)).join('')}${btn('ok', (at ? 'Leave' : 'Leave terminal') + '<kbd>Esc</kbd>')}${READ()}</div>`,
  );
  const o = $('#out'),
    inp = $('#in');
  const paint = () => {
    o.replaceChildren(
      ...S[k].map(([c, s]) => {
        const d = document.createElement('div');
        d.className = c;
        d.textContent = s;
        return d;
      }),
    );
    o.scrollTop = o.scrollHeight;
    $('#log').textContent =
      mission().about?.('scanner', at)?.tip ||
      (cmds.includes('arp-scan')
        ? 'arp-scan lists every device on the network. ping checks one of them.'
        : 'ping calls an address, to see if anything answers.');
    menuChips();
  };
  const menuChips = () => {
    const v = inp.value.trim().split(/\s+/)[0],
      arg = v === 'ping' || v === 'flag',
      e = $('#chips');
    e.innerHTML = arg
      ? S.c.street.map((n) => `<button type="button" data-a="${n}">${v} .${n}</button>`).join('') +
        (v === 'ping' ? '<button type="button" data-e="1">ping earth</button>' : '') +
        '<button type="button" data-k="">Back</button>'
      : cmds.map((c) => `<button type="button" data-k="${c}">${c}</button>`).join('');
    e.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => run(v + ' .' + b.dataset.a)));
    e.querySelectorAll('[data-e]').forEach((b) => (b.onclick = () => run('ping earth')));
    e.querySelectorAll('[data-k]').forEach(
      (b) =>
        (b.onclick = () => {
          const c = b.dataset.k;
          sfx.key();
          if (c === 'ping' || c === 'flag' || !c) {
            inp.value = c;
            menuChips();
          } else run(c);
        }),
    );
  };
  const say = (c, s) => S[k].push([c, s]);
  const run = (raw) => {
    raw = raw.trim().toLowerCase();
    if (!raw) return;
    sfx.tap();
    say('c', '> ' + raw);
    inp.value = '';
    const [c, a] = raw.split(/\s+/),
      m = a && a.match(/^(?:192\.168\.1)?\.?(\d{1,3})$/),
      n = m ? +m[1] : null,
      mute = (x) => !!mission().quiet?.(x, at),
      w = n === null || mute(n) ? [] : FIXED[n] ? [n] : answers(n);
    if (c === 'help') {
      if (cmds.includes('arp-scan')) say('', 'arp-scan        list every device and its address');
      say('', 'ping <address>  check if an address answers');
      if (cmds.includes('flag')) say('', 'flag <address>  report an address with a problem');
      say('', 'ping earth      check the link outside the ship');
      if (cmds.includes('traceroute')) say('', 'traceroute      ask every router on the way to Earth');
      say('', 'You can shorten 192.168.1.20 to .20');
    } else if (!cmds.includes(c === 'arp' ? 'arp-scan' : c)) {
      say('e', `Unknown command: ${c}. Type help.`);
    } else if (c === 'arp-scan' || c === 'arp') {
      S.arp = true;
      const seen = {};
      const up = [1, 3, 4, 5, 6, 7, 8, 101, 102, 103, 104, 105, 106].filter((x) => !mute(x)); // the ship's own machines, the killbots and Pip
      let count = up.length;
      say('', `Scanning from ${ip(TERM)} (this terminal)`);
      say('h', 'IP address      MAC address');
      for (const x of up) if (x < 100) say('', ip(x).padEnd(16) + fmac(x) + '  ' + FIXED[x]);
      for (const x of S.c.street)
        for (const d of mute(x) ? [] : answers(x)) {
          count++;
          seen[x] = (seen[x] || 0) + 1;
          say(seen[x] > 1 ? 'e' : '', ip(x).padEnd(16) + macOf(d) + (seen[x] > 1 ? `  (DUP: ${seen[x]})` : ''));
        }
      for (const x of up) if (x > 100) say('', ip(x).padEnd(16) + fmac(x) + '  ' + FIXED[x]);
      say('', `${count} devices answered`);
      if (Object.values(seen).some((k) => k > 1)) say('', 'DUP is short for duplicate. That address answered twice.');
      const line = mission().scanned?.(at);
      if (line) say(...line);
    } else if (c === 'traceroute') {
      for (const line of mission().trace(at)) say(...line);
    } else if (c === 'ping' && (a === 'earth' || a === 'wan')) {
      const own = mission().earth?.(at);
      if (own) for (const line of own) say(...line);
      else if (S.wan !== false) {
        for (const r of [642, 655, 639]) say('', `earth: reply, ${r} ms`);
        say('', 'Out through the router, the modem and the dish. Much slower than 3 ms on the LAN.');
      } else say('e', 'earth: no reply. The modem is unplugged, but the LAN still works.');
    } else if (c === 'ping' || c === 'flag') {
      if (n === null) say('e', `Add an address, like ${c} .${S.c.street[0]}`);
      else if (c === 'ping') {
        if (n === self) say('', `${ip(n)} is this ${at ? at.name : 'terminal'}. It is online.`);
        else if (!w.length) {
          say(
            'e',
            mute(n)
              ? `${ip(n)}: no answer.`
              : `${ip(n)}: no answer. ${IDS.every(awake) && !extras().length ? 'Nobody is using it.' : 'Nobody is using it, or whatever does is off or asleep.'}`,
          );
        } else if (w.length > 1) {
          for (const r of ['reply, 3 ms', 'timed out', 'reply, 4 ms', 'timed out'])
            say(r[0] === 't' ? 'e' : '', `${ip(n)}: ${r}`);
          say('e', 'Half the packets went missing.');
        } else {
          for (const r of [3, 2, 3]) say('', `${ip(n)}: reply, ${r} ms`);
          say('', 'All packets returned.');
        }
        const line = mission().pinged?.(n, w, at);
        if (line) say(...line);
      } else if (S.tasks.scan) say('', 'Already flagged.');
      else if (!S.arp) {
        say('e', 'No scan on record. Run arp-scan first, then flag.');
      } else if (n === dupe()) {
        say('g', `FLAGGED ${ip(n)}: two devices, one address. Nice work.`);
        taskDone('scan');
      } else {
        sfx.no();
        say('e', w.length ? `${ip(n)} has one device answering. That is normal.` : `Nothing is using ${ip(n)}.`);
      }
    }
    if (S[k].length > 60) S[k] = S[k].slice(-60);
    paint();
  };
  $('#cmd').onsubmit = (e) => {
    e.preventDefault();
    run(inp.value);
  };
  inp.oninput = () => {
    sfx.key();
    menuChips();
  };
  inp.onkeydown = (e) => {
    if (e.key !== 'Tab' || e.shiftKey) return;
    const v = inp.value.toLowerCase(),
      hit = v && cmds.find((c) => c.startsWith(v) && c !== v);
    if (hit) {
      e.preventDefault();
      inp.value = hit + (hit === 'ping' || hit === 'flag' ? ' ' : '');
      menuChips();
    }
  };
  $('#ok').onclick = shut;
  for (const [id, , go] of desk) $('#' + id).onclick = go;
  paint();
  if (matchMedia('(hover:hover)').matches) inp.focus({ preventScroll: true });
}
