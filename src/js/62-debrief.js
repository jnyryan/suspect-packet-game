/* ---------- debrief: name a suspect, back it up with a clue or two, fix it. mission().debrief has the words ---------- */
const nm = (d) => mission().debrief.names?.[d] || STUFF[d].name, // a suspect need not be a thing on the ship, as long as GEAR can draw it
  culprits = () => [S.c.culprit].flat().filter((d) => !S.cured?.includes(d)), // what is still to be found. There can be more than one
  clueCount = () => mission().debrief.clues || 2, // how many it takes to prove it
  PIECES = ['', 'one piece of intel', 'two pieces of intel'],
  HINT = ['', 'Tap the intel you will use as proof.', 'Tap two pieces of intel to use as proof.'];
/* the fault that was proved is fixed. Says whether there is another one to find, in which case the mission carries on */
function cured() {
  S.cured = [...(S.cured || []), S.proved];
  delete S.proved;
  return culprits().length > 0;
}
function scene(star, mood) {
  icon($('#scene'), (g, w, h) => {
    const s = h / 178,
      // on a smaller ship, only those the mission has put aboard
      [x0, , x1] = area(),
      ks = here.crew
        ? here.crew.filter((k) => !mission().places || mission().places[k])
        : Object.keys(CREW).filter((k) => STUFF[k].x > x0 && STUFF[k].x < x1), // and on the big ship, not one who is away on the shuttle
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
    put(() => operator(g, { t: 0.2, ...looks(me()), dir: 1 }));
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
  const m = mission().debrief;
  if (S.proved) return m.fix(S.proved); // the page was loaded again before it was fixed
  const all = typeof m.suspects === 'function' ? m.suspects() : m.suspects;
  hacked() ? sfx.alarm() : sfx.clue();
  show(
    `<canvas id="scene" class="scene"></canvas><h2>${m.ask}</h2><p>${m.problem()} Make your call.</p><div class="cards${{ 3: ' three', 4: ' four', 6: ' six' }[all.length] || ''}">${all.map((d) => `<button data-s="${d}"><canvas></canvas>${cap(nm(d))}</button>`).join('')}</div><div class="row">${READ()}${btn('ok', 'Not sure yet')}</div>`,
    { wide: 1 },
  );
  scene();
  choices('[data-s], #ok');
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
  const p = [],
    n = clueCount(),
    want = `Pick ${PIECES[n]}`;
  show(
    `<canvas id="scene" class="scene"></canvas><h2>You named the ${nm(d)}. Back it up.</h2><div class="tip" id="log" aria-live="polite">${msg ? judged(false, msg, 'Not enough yet.', false) : `“Bold call. Show me ${PIECES[n]}.”`}</div><div class="intel-hint" id="hint" aria-live="polite">${HINT[n]}</div><div class="clues intel waiting">${S.clues.map((c) => `<button data-c="${c}" aria-pressed="false"><i class="tickbox" aria-hidden="true"></i><span>${clueText(c)}</span><span class="sr"> Not picked.</span></button>`).join('')}</div><div class="row">${READ()}${btn('back', 'Change my call')}${btn('acc', want, 1)}</div>`,
    { wide: 1 },
  );
  scene(d, 'cross');
  choices('[data-c], #acc, #back');
  const a = $('#acc'),
    box = panel.querySelector('.intel');
  a.setAttribute('aria-disabled', 'true'); // not disabled: pressing it early says what to do
  $('#back').onclick = debrief;
  panel.querySelectorAll('[data-c]').forEach(
    (b) =>
      (b.onclick = () => {
        const c = b.dataset.c,
          i = p.indexOf(c);
        if (i >= 0) p.splice(i, 1);
        else {
          p.push(c);
          if (p.length > n) p.shift();
        }
        panel.querySelectorAll('[data-c]').forEach((e) => {
          const on = p.includes(e.dataset.c);
          e.setAttribute('aria-pressed', on);
          e.lastElementChild.textContent = on ? ' Picked.' : ' Not picked.';
        });
        box.classList.remove('ask');
        box.classList.toggle('waiting', !p.length);
        $('#hint').innerHTML = HINT[n];
        a.setAttribute('aria-disabled', p.length < n);
        a.textContent = p.length < n ? want : 'Lock in the ' + nm(d);
        sfx.key();
      }),
  );
  a.onclick = () => {
    if (p.length < n) {
      // too early: show where to tap, and say so, rather than do nothing
      $('#hint').innerHTML = judged(
        false,
        HINT[n],
        'Pick ' + (n > 1 ? 'your intel' : 'a piece of intel') + ' first.',
        false,
      );
      box.classList.remove('waiting', 'ask');
      void box.offsetWidth;
      box.classList.add('ask');
      sfx.no();
      return;
    }
    verdict(d, p);
  };
}
function verdict(d, p) {
  const m = mission().debrief;
  if (!culprits().includes(d)) {
    S.wrong++;
    sprung(); // a double tap on the button before it must not skip what this panel says
    sfx.no();
    show(
      `<canvas id="scene" class="scene"></canvas><h2>Wrong call. It wasn’t the ${nm(d)}.</h2><div class="tip" aria-live="polite">${judged(false, `“${m.alibi(d)}”`, 'Not the ' + nm(d) + '.', 'Try again, or gather more intel.')}</div>${hacked() ? nq(pick(['wrong one. awkward.', 'lol. are you even looking?', 'so close. well, not really.'])) : ''}<div class="row">${READ()}${btn('look', 'Gather more intel')}${btn('ok', 'Try again', 1)}</div>`,
      { wide: 1, close: false },
    );
    scene(d, 'cross');
    if (hacked()) sfx.glitch();
    $('#ok').onclick = debrief;
    $('#look').onclick = () => {
      canClose = true;
      shut();
    };
    return;
  }
  const weak = m.weak(p, d);
  if (weak) {
    sfx.no();
    return evidence(d, `“${weak}”`);
  }
  S.proved = d;
  sprung();
  sfx.win();
  show(
    `<canvas id="scene" class="scene"></canvas><h2>Confirmed: the ${nm(d)}</h2><div class="tip">${judged(true, m.solved(d), 'That is the one.')}</div>${more(m.more?.(d))}${hacked() ? nq('fine. but you still have to fix it.') : ''}<div class="row">${READ()}${btn('ok', 'Fix it', 1)}</div>`,
    { wide: 1, close: false },
  );
  scene(d, hacked() ? 'null' : 'broken');
  $('#ok').onclick = () => m.fix(d);
}
/* The win is kept the moment there is nothing left to do, in case the page is loaded again before the win card: once, however often this
   is called. S.won is what the card says about it. finish() calls it. A mission with something to watch or read first calls it sooner */
function bank() {
  if (S.won) return;
  const p = me(),
    old = record(p, S.mission),
    best = !old.best || S.time < old.best ? Math.round(S.time) : old.best;
  S.won = { best, plays: old.plays + 1 };
  credit(S);
  paintChat(); // too late for a hint
}
/* put a won game in the save, unless it is there already. The page that holds the game can hand over one that is won to a page whose
   save does not know it yet, so start() calls this too */
function credit({ mission, won }) {
  const p = me();
  if (!won || record(p, mission).plays >= won.plays) return;
  p.done[mission] = { best: won.best, plays: won.plays };
  keep();
}
/* the mission is won: pan to each repaired thing in turn, then the win card */
function finish(...ids) {
  S.fixed = true;
  bank();
  sfx.up();
  down = {};
  packs = [];
  list();
  shade.hidden = true;
  $('#hud').hidden = true;
  chatOn(false);
  mode = 'watch';
  const cheer = (s) => {
    focus = { x: s.x, y: s.y + 60 };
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
  ids.forEach((id, i) => {
    if (LEN[id] && CABLE[id])
      for (let k = 0; k < 3; k++)
        packs.push({ d: Math.max(0, LEN[id] - 260 - k * 200), to: id, n: S.c.addr[id] || 5, meant: id }); // only the access point has a fixed one
    if (i) setTimeout(() => cheer(STUFF[id]), still ? 0 : i * 2100);
    else cheer(STUFF[id]);
  });
  setTimeout(win, still ? 100 : ids.length * 2100);
}
/* the mission's badge, as the win card shows it */
const badge = (label) =>
  `<div><svg viewBox="0 0 60 60" aria-hidden="true"><path d="M30 4l22 8v18c0 13-9 22-22 27C17 52 8 43 8 30V12z" fill="#f5a92f" stroke="#ffe3ae" stroke-width="3"/><path d="M19 30l8 8 14-17" fill="none" stroke="#1a1405" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>${label}</div>`;
function win() {
  S.phase = 'won';
  const p = me(),
    card = mission().card(),
    built = STORY.filter((id) => MISSIONS[id]),
    at = built.indexOf(S.mission), // not there if it is an extra one, which has no next
    last_ = at === built.length - 1, // the last one: after it comes whatever has been missed, if anything has
    next = last_ ? built.find((id) => !record(p, id).plays) : at < 0 ? null : built[at + 1],
    done = last_ && !next,
    last = card.last || (hacked() ? 'you win this one. see you next time.' : '');
  sfx.win();
  show(
    `<h2>Mission complete, ${esc(p.name)}</h2><div class="medals">${badge(card.badge)}</div>${brainRow()}<p class="tip">${card.learned}</p>${card.own ? `<p><b>Own up:</b> ${card.own}</p>` : ''}${more(...(card.more || []))}${card.home ? `<p><b>Field mission:</b> ${card.home}</p>` : ''}${last ? (hacked() || card.by === 'null' ? nq(last) : unknown(last)) : ''}${done ? `<p class="tip">That is all ${STORY.length} missions done. The whole fleet is running.</p>` : ''}<div class="row">${READ()}${done ? btn('ok', 'Play again') + btn('home', 'Back to base', 1) : btn('home', 'Back to base') + btn('ok', next ? 'Next mission' : mission().debrief ? 'Next case' : 'Play again', 1)}</div>`,
    { close: false },
  );
  // the way on goes at the far right, after anything show() has put in the row
  if (!done) {
    const ok = $('#ok');
    ok.classList.add('onward');
    ok.parentNode.append(ok);
  }
  $('#ok').onclick = () => {
    if (next) {
      p.mission = next; // so the title screen offers it next time too
      keep();
    }
    begin(next || S.mission);
  };
  $('#home').onclick = home;
}
