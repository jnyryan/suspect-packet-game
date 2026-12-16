/* ---------- terminal ---------- */
const CMDS = ['arp-scan', 'ping', 'flag', 'help'];
function term() {
  S.seen.scanner = 1;
  if (!S.term.length) S.term = [['h', 'SHIP TERMINAL. Type help for commands.']];
  show(
    `<h2 style="padding-right:54px">Terminal</h2><p>This terminal is on the ship’s network too. Its address is <b>${ip(TERM)}</b>.</p><div id="out" role="log" tabindex="0"></div><form id="cmd"><label for="in">&gt;</label><input id="in" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="40" placeholder="type a command">${btn('run', 'Run', 1)}</form><div class="row" id="chips"></div><p class="tip" id="log"></p><div class="row">${btn('ok', 'Leave terminal<kbd>Esc</kbd>')}${READ()}</div>`,
  );
  const o = $('#out'),
    inp = $('#in');
  let chips = !pro();
  const paint = () => {
    o.replaceChildren(
      ...S.term.map(([c, s]) => {
        const d = document.createElement('div');
        d.className = c;
        d.textContent = s;
        return d;
      }),
    );
    o.scrollTop = o.scrollHeight;
    $('#log').textContent = S.tasks.scan
      ? 'Address flagged. It is in the Intel chat. Leave the terminal when you are ready.'
      : pro()
        ? 'Find the address with a problem and flag it. Press Tab to complete a command.'
        : S.arp
          ? 'One address shows up twice. Use flag with that address.'
          : 'Start with arp-scan. It makes every device on the network answer.';
    menuChips();
  };
  const menuChips = () => {
    const v = inp.value.trim().split(/\s+/)[0],
      arg = v === 'ping' || v === 'flag',
      e = $('#chips');
    if (!chips) {
      e.innerHTML = '<button type="button" id="more">Show buttons</button>';
      $('#more').onclick = () => {
        chips = true;
        menuChips();
      };
      return;
    }
    e.innerHTML = arg
      ? S.c.street.map((n) => `<button type="button" data-a="${n}">${v} .${n}</button>`).join('') +
        (v === 'ping' ? '<button type="button" data-e="1">ping earth</button>' : '') +
        '<button type="button" data-k="">Back</button>'
      : CMDS.map((c) => `<button type="button" data-k="${c}">${c}</button>`).join('');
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
  const say = (c, s) => S.term.push([c, s]);
  const run = (raw) => {
    raw = raw.trim().toLowerCase();
    if (!raw) return;
    sfx.tap();
    say('c', '> ' + raw);
    inp.value = '';
    const [c, a] = raw.split(/\s+/),
      m = a && a.match(/^(?:192\.168\.1)?\.?(\d{1,3})$/),
      n = m ? +m[1] : null,
      w = n === null ? [] : FIXED[n] ? [n] : answers(n);
    if (c === 'help') {
      say('', 'arp-scan        list every device and its address');
      say('', 'ping <address>  check if an address answers');
      say('', 'flag <address>  report an address with a problem');
      say('', 'ping earth      check the link outside the ship');
      say('', 'You can shorten 192.168.1.20 to .20');
    } else if (c === 'arp-scan' || c === 'arp') {
      S.arp = true;
      const seen = {};
      say('', `Scanning from ${ip(TERM)} (this terminal)`);
      say('h', 'IP address      MAC address');
      for (const x of [1, 3, 4, 5]) say('', ip(x).padEnd(16) + fmac(x) + '  ' + FIXED[x]);
      for (const x of S.c.street)
        for (const d of answers(x)) {
          seen[x] = (seen[x] || 0) + 1;
          say(seen[x] > 1 ? 'e' : '', ip(x).padEnd(16) + MAC[d] + (seen[x] > 1 ? `  (DUP: ${seen[x]})` : ''));
        }
      for (let x = 101; x < 106; x++) say('', ip(x).padEnd(16) + fmac(x) + '  ' + FIXED[x]);
      say('', '13 devices answered');
    } else if (c === 'ping' && (a === 'earth' || a === 'wan')) {
      if (S.wan !== false) {
        for (const r of [642, 655, 639]) say('', `earth: reply, ${r} ms`);
        say('', 'Out through the router, the modem and the dish. Much slower than 3 ms on the LAN.');
      } else say('e', 'earth: no route. The modem is unplugged, but the LAN still works.');
    } else if (c === 'ping' || c === 'flag') {
      if (n === null) say('e', `Add an address, like ${c} .${S.c.street[0]}`);
      else if (c === 'ping') {
        if (n === TERM) say('', `${ip(n)} is this terminal. It is online.`);
        else if (!w.length) {
          say('e', `${ip(n)}: no answer. Nobody is using it.`);
        } else if (w.length > 1) {
          for (const r of ['reply, 3 ms', 'timed out', 'reply, 4 ms', 'timed out'])
            say(r[0] === 't' ? 'e' : '', `${ip(n)}: ${r}`);
          say('e', 'Half the packets went missing.');
        } else {
          for (const r of [3, 2, 3]) say('', `${ip(n)}: reply, ${r} ms`);
          say('', 'All packets returned.');
        }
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
    } else say('e', `Unknown command: ${c}. Type help.`);
    if (S.term.length > 60) S.term = S.term.slice(-60);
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
      hit = v && CMDS.find((c) => c.startsWith(v) && c !== v);
    if (hit) {
      e.preventDefault();
      inp.value = hit + (hit === 'ping' || hit === 'flag' ? ' ' : '');
      menuChips();
    }
  };
  $('#ok').onclick = shut;
  paint();
  if (matchMedia('(hover:hover)').matches) inp.focus({ preventScroll: true });
}
