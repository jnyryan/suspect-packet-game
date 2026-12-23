/* ---------- switch: swInfo() is the plain panel, board() a sorting game where two devices share an address ---------- */
/* its words wait for the missions that teach them: messages before packets, and the MAC address only once it is taught */
const parcel = (n) => (taught('packet') ? 'packet' : 'message') + (n === 1 ? '' : 's');
function swInfo(body, done) {
  show(
    `${head('Switch')}${body}<p class="tip">Nearly every cable on the ship plugs in here. The switch checks who each ${parcel(1)} is for, then sends it down one cable only. The router decides what goes in and out of the ship, and the switch divides it up inside.</p>${more(
      taught('mac')
        ? 'A real switch goes by the MAC address, the name a device is given in the factory, and not the IP address.'
        : taught('address')
          ? 'A real switch goes by another number each device has, not the IP address. That comes in a later mission.'
          : 'A real switch goes by a name each device is given in the factory. That comes in a later mission.',
    )}${taught('hub') ? `<div class="row">${btn('hub', 'What if it was a hub?')}</div>` : ''}${OK()}`,
  );
  gearPic('plates', 0.8, 34);
  $('#ok').onclick = shut;
  if ($('#hub')) $('#hub').onclick = hubMode;
}
function board() {
  const c = S.c,
    n = dupe(),
    miss = IDS.filter((d) => !S.seen[d]);
  if (S.tasks.plates) {
    swInfo(`<p>Packets sorted. ${clueText('plates')}</p>`);
    return;
  }
  if (miss.length) {
    swInfo(
      `<p>Packets are backing up and need sorting by hand. First find every device’s address. <b>Still to inspect:</b> ${miss.map((d) => `${The(d)} (${DEV[d].room})`).join(', ')}.</p>`,
    );
    return;
  }
  const o = others().map((d) => c.addr[d]),
    q = [...mix([o[0], o[1]]), n, ...mix([o[0], o[1]]), n, pick(o), n];
  let i = 0,
    run = 0,
    best = 0,
    msg =
      'You are the switch. Send each packet down the right cable. The games console is on the Wi-Fi, so its packets go down the access point’s.',
    cls = '',
    hit = [],
    busy = false;
  const body = () => {
    const done = i >= q.length;
    show(
      `<h2 style="padding-right:54px">Switch</h2><div class="pkt"><span>${done ? 'All packets cleared' : `Packet ${i + 1} of ${q.length}, going to`}</span><span class="num">${done ? `Best streak ${best}` : ip(q[i])}</span></div><div class="cards four">${IDS.map((d) => `<button data-d="${d}" class="${hit.includes(d) ? cls : ''}"><canvas></canvas>${cap(DEV[d].name)}<span class="num">${hit.includes(d) && cls === 'clash' ? 'Mine!' : S.again ? '?' : '.' + c.addr[d]}</span></button>`).join('')}</div><div class="tip ${cls === 'clash' ? 'bad' : ''}" id="log" aria-live="polite">${msg}${run > 1 && !done ? ` Streak ${run}.` : ''}</div><div class="row">${done ? btn('ok', 'Done<kbd>E</kbd>', 1) : S.again ? btn('nb', 'Check intel') : ''}${READ()}</div>`,
      { wide: 1 },
    );
    panel.querySelectorAll('[data-d]').forEach((b) => {
      devIcon(b.querySelector('canvas'), b.dataset.d);
      b.onclick = () => {
        if (i >= q.length) return;
        const d = b.dataset.d;
        if (c.addr[d] === q[i]) {
          run++;
          best = Math.max(best, run);
          const w = answers(q[i]);
          if (w.length > 1) {
            hit = w;
            cls = 'clash';
            tone(240, 0.2, 0, 'sawtooth', 0.06);
            msg = `Clash! ${cap(The(w[0]))} and ${The(w[1])} both grab packets for .${n}.`;
          } else {
            hit = [d];
            cls = 'hit';
            tone(420 + run * 60, 0.09, 0, 'square', 0.05);
            msg = judged(true, 'Sent down the right cable.', 'Delivered.');
          }
          i++;
          if (i >= q.length) {
            taskDone('plates');
            msg = `Two devices are fighting over .${n}. Logged in your intel.`;
          }
        } else {
          run = 0;
          hit = [];
          cls = '';
          sfx.no();
          msg = judged(false, `${cap(The(d))} does not use .${q[i]}.`, 'Wrong device.', 'Pick another.');
        }
        body();
      };
    });
    if ($('#ok')) $('#ok').onclick = shut;
    if ($('#nb'))
      $('#nb').onclick = () => {
        $('#log').textContent = IDS.map((d) => clueText('d:' + d)).join(' ');
      };
  };
  body();
}
