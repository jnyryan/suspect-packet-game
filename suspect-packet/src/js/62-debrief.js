/* ---------- debrief ---------- */
const SUS = [...IDS, 'router'],
  nm = (d) => (d === 'router' ? 'router' : DEV[d].name);
function scene(star, mood) {
  icon($('#scene'), (g, w, h) => {
    const s = h / 178,
      ks = Object.keys(CREW),
      shown = w < 480 ? ks.slice(0, 4) : ks,
      gap = w / (shown.length + 1 + (star ? 1.5 : 0));
    const q = g.createLinearGradient(0, 0, 0, h);
    q.addColorStop(0, '#1a2320');
    q.addColorStop(1, '#33403a');
    g.fillStyle = q;
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#4a564f';
    g.fillRect(0, h * 0.72, w, h);
    let x = gap / 2;
    const put = (f) => {
      g.save();
      g.translate(x, h * 0.88);
      g.scale(s * 0.82, s * 0.82);
      f();
      g.restore();
      x += gap;
    };
    put(() => operator(g, { t: 0.2, color: COLORS[me().color][1], gear: me().gear, dir: 1 }));
    shown.forEach((k) => put(() => crew(g, k, 1)));
    if (star) {
      x += gap * 0.25;
      g.fillStyle = '#ffd98a26';
      g.beginPath();
      g.moveTo(x - 14, 0);
      g.lineTo(x + 14, 0);
      g.lineTo(x + gap * 0.8, h * 0.9);
      g.lineTo(x - gap * 0.8, h * 0.9);
      g.fill();
      C(g, x, h * 0.88, gap * 0.75, '#ffd98a55', 0, INK, h * 0.08);
      g.save();
      g.translate(x, h * 0.88);
      g.scale(s * 0.98, s * 0.98);
      GEAR[star](g, 1, { face: mood });
      g.restore();
    }
  });
}
function debrief() {
  sfx.alarm();
  show(
    `<canvas id="scene" class="scene"></canvas><h2>Which device did Null hijack?</h2><p>${DEV[S.c.victim].cry} Make your call.</p><div class="cards">${SUS.map((d) => `<button data-s="${d}"><canvas></canvas>${cap(nm(d))}</button>`).join('')}</div><div class="row">${btn('ok', 'Not sure yet')}${READ()}</div>`,
    { wide: 1 },
  );
  scene();
  $('#ok').onclick = shut;
  panel.querySelectorAll('[data-s]').forEach((b) => {
    devIcon(b.querySelector('canvas'), b.dataset.s, 'flat');
    b.onclick = () => {
      sfx.tap();
      evidence(b.dataset.s);
    };
  });
}
function evidence(d, msg) {
  const p = [];
  show(
    `<canvas id="scene" class="scene"></canvas><h2>You named the ${nm(d)}. Back it up.</h2><p class="tip${msg ? ' bad' : ''}" id="log">${msg || '“Bold call. Show me two pieces of intel.”'}</p><div class="clues">${S.clues.map((c) => `<button data-c="${c}" aria-pressed="false">${clueText(c)}</button>`).join('')}</div><div class="row">${btn('acc', 'Pick two pieces of intel', 1)}${btn('back', 'Change my call')}${READ()}</div>`,
    { wide: 1 },
  );
  scene(d, 'cross');
  const a = $('#acc');
  a.disabled = true;
  $('#back').onclick = debrief;
  panel.querySelectorAll('[data-c]').forEach(
    (b) =>
      (b.onclick = () => {
        const c = b.dataset.c,
          i = p.indexOf(c);
        if (i >= 0) p.splice(i, 1);
        else {
          p.push(c);
          if (p.length > 2) p.shift();
        }
        panel.querySelectorAll('[data-c]').forEach((e) => e.setAttribute('aria-pressed', p.includes(e.dataset.c)));
        a.disabled = p.length < 2;
        a.textContent = p.length < 2 ? 'Pick two pieces of intel' : 'Lock in the ' + nm(d);
        sfx.key();
      }),
  );
  a.onclick = () => verdict(d, p);
}
function verdict(d, p) {
  const c = S.c,
    n = dupe();
  if (d !== c.culprit) {
    S.wrong++;
    sfx.no();
    const say =
      d === 'router'
        ? `${cap(The(others()[0]))} and ${The(others()[1])} run through me all day with no trouble. Check my lights.`
        : d === c.victim
          ? `.${n} is MY address. The router gave it to me. Read the lease log.`
          : `I’m the only one on .${c.addr[d]}. Scan me. I’m clean.`;
    show(
      `<canvas id="scene" class="scene"></canvas><h2>Wrong call. It wasn’t the ${nm(d)}.</h2><p class="tip bad">“${say}”</p>${nq(pick(['wrong one. awkward.', 'lol. are you even looking?', 'so close. well, not really.']))}<div class="row">${btn('ok', 'Try again', 1)}${btn('look', 'Gather more intel')}${READ()}</div>`,
      { wide: 1, close: false },
    );
    scene(d, 'cross');
    sfx.glitch();
    $('#ok').onclick = debrief;
    $('#look').onclick = () => {
      canClose = true;
      shut();
    };
    return;
  }
  const r = proof(p);
  if (r !== 'good') {
    sfx.no();
    return evidence(
      d,
      r === 'noWho'
        ? '“That proves two devices share an address. Now show me which one stole it.”'
        : r === 'noShare'
          ? '“That tells me how it got its address. Now show me the address is causing trouble.”'
          : '“Those two don’t connect. Try another pair.”',
    );
  }
  sfx.win();
  show(
    `<canvas id="scene" class="scene"></canvas><h2>Confirmed: the ${nm(d)}</h2><p class="tip">Null typed .${n} into ${The(d)} by hand. That address already belonged to ${The(c.victim)}, so packets went to either one and both kept dropping out.</p>${nq('fine. but you still have to fix it.')}<div class="row">${btn('ok', 'Fix it', 1)}${READ()}</div>`,
    { wide: 1, close: false },
  );
  scene(d, 'null');
  $('#ok').onclick = fix;
}
function fix() {
  const c = S.c,
    n = dupe(),
    o = others(),
    spare = c.street.find((x) => !answers(x).length),
    opts = mix([n, c.addr[o[0]], spare, 1, ...(pro() ? [300] : [])]);
  show(
    `${head(`Lock Null out of the ${nm(c.culprit)}`)}<p>Give it an address nobody else is using.</p><div class="row">${opts.map((x) => `<button class="num" data-f="${x}">${ip(x)}</button>`).join('')}</div><p class="tip" id="log" aria-live="polite">Pick carefully. A taken address just moves the problem.</p>${READ()}`,
    { close: false },
  );
  devIcon($('#pic'), c.culprit, 'null');
  panel.querySelectorAll('[data-f]').forEach(
    (b) =>
      (b.onclick = () => {
        const x = +b.dataset.f,
          l = $('#log');
        if (x === spare) {
          c.addr[c.culprit] = x;
          S.fixed = true;
          finish();
        } else {
          sfx.no();
          l.classList.add('bad');
          l.textContent =
            x === 1
              ? 'That is the router’s own address.'
              : x === 300
                ? 'Invalid. No part of an address goes above 255.'
                : x === n
                  ? 'That is the stolen address.'
                  : `${cap(The(o[0]))} is already using that one.`;
        }
      }),
  );
}
function finish() {
  sfx.up();
  down = {};
  packs = [];
  list();
  shade.hidden = true;
  $('#hud').hidden = true;
  chatOn(false);
  mode = 'watch';
  const v = STUFF[S.c.victim],
    u = STUFF[S.c.culprit];
  focus = { x: v.x, y: v.y + 60 };
  const pop = (s) => {
    if (!still)
      for (let i = 0; i < 50; i++)
        bits.push({
          x: s.x,
          y: s.y - 60,
          vx: (Math.random() - 0.5) * 480,
          vy: -Math.random() * 380 - 40,
          a: 1,
          c: pick(['#f5a92f', '#ffd98a', '#7fd08a', '#6fe3ff']),
        });
  };
  for (const id of [S.c.victim, S.c.culprit])
    for (let i = 0; i < 3; i++)
      packs.push({ d: Math.max(0, LEN[id] - 260 - i * 200), to: id, n: S.c.addr[id], meant: id });
  pop(v);
  setTimeout(
    () => {
      focus = { x: u.x, y: u.y + 60 };
      pop(u);
    },
    still ? 0 : 2100,
  );
  setTimeout(win, still ? 100 : 4200);
}
const patch = (on, p) =>
  `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M30 4l22 8v18c0 13-9 22-22 27C17 52 8 43 8 30V12z" fill="${on ? '#f5a92f' : '#2a3530'}" stroke="${on ? '#ffe3ae' : '#566459'}" stroke-width="3"/><path d="${p}" fill="none" stroke="${on ? '#1a1405' : '#566459'}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function win() {
  S.phase = 'won';
  const p = me(),
    a = !S.wrong,
    b = !S.hints,
    was = rank(p.xp),
    gain = 100 + (a ? 50 : 0) + (b ? 50 : 0) + (pro() ? 50 : 0);
  p.xp += gain;
  const r = rank(p.xp),
    rec = !p.best || S.time < p.best,
    nx = RANKS[r + 1];
  if (rec) p.best = Math.round(S.time);
  p.plays++;
  keep();
  sfx.win();
  show(
    `<h2>Mission complete, ${esc(p.name)}</h2><div class="medals"><div>${patch(1, 'M19 30l8 8 14-17')}Network secured</div><div class="${a ? '' : 'off'}">${patch(a, 'M30 18v22M19 29h22')}${a ? 'Clean call' : 'Missed: clean call'}</div><div class="${b ? '' : 'off'}">${patch(b, 'M18 34l12-12 12 12M18 43l12-12 12 12')}${b ? 'No hints' : 'Missed: no hints'}</div></div><div class="row" style="justify-content:space-between"><b>${RANKS[r][1]}${r > was ? ' (promoted)' : ''}</b><span>+${gain} XP${nx ? `, ${nx[0] - p.xp} to ${nx[1]}` : ''}</span></div><div class="xp"><i style="width:${nx ? Math.round((100 * (p.xp - RANKS[r][0])) / (nx[0] - RANKS[r][0])) : 100}%"></i></div><p>Time ${mmss(S.time)}${rec ? ', your new best.' : `. Your best is ${mmss(p.best)}.`}</p><p class="tip"><b>What you just fixed:</b> an IP address conflict. ${pro() ? 'Two devices on one network held the same address, so replies could go to either. Engineers avoid it by letting the router assign addresses with DHCP, or by keeping manual ones out of the range it uses.' : 'Every device needs its own IP address. When two share one, packets go to the wrong place and both cut out.'}</p><p><b>Field mission:</b> with a parent, find the list of connected devices on your own router. Can you find the TV’s address?</p>${nq('you win this one. see you at level 5.')}<div class="row">${btn('ok', 'Next case', 1)}${btn('home', 'Back to base')}${READ()}</div>`,
    { close: false },
  );
  $('#ok').onclick = begin;
  $('#home').onclick = title;
}
