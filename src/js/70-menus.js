/* ---------- start and menu ---------- */
let hubPick = null; // the row the title screen shows: a mission id, or 'n5' for a level that is not built yet
function title() {
  mode = 'title';
  S = null;
  arrive();
  fit();
  settle();
  bits = [];
  packs = [];
  $('#hud').hidden = true;
  chatOn(false);
  hubPick = null;
  titleScreen();
  keysFor('#next');
}
/* what the two modes mean at a level, from how help fades. `lvl` is a level number, and `hints` says whether the mission has any to give */
function helpLine(r, op) {
  const lvl = r.lvl;
  if (lvl <= 4)
    return op
      ? 'The same job, with more detail. You can skip it if you know it.'
      : 'Short words, one step at a time, and an arrow to the next place. If something is wrong you are told why and can try again.';
  const types = lvl >= TAUGHT.scanner,
    n = !r.hints || r.hl > 14 ? 0 : r.hl > 11 ? 1 : 2; // a mission with no level gets the most
  return op
    ? `${types ? 'Type the commands yourself. ' : ''}One more false lead, no hints.`
    : `${types ? 'Command buttons' : 'Short words'}${['', ' and one hint', ' and two hints'][n]} to help you.`;
}
/* every row of the list: the missions of the plan, a built mission where there is one, and what is still to come where there is not */
function planRows() {
  const rows = [],
    ids = Object.keys(MISSIONS),
    row = (n, id, m) => ({
      n,
      id,
      built: true,
      m,
      name: m.name,
      learn: m.learn || '',
      words: m.words || [],
      lvl: m.level || 99,
      hl: m.level,
      hints: !!m.hints,
    });
  for (let n = 1; n <= LEVELS; n++) {
    const here = ids.filter((id) => MISSIONS[id].level === n);
    if (here.length) here.forEach((id) => rows.push(row(n, id, MISSIONS[id])));
    else if (PLAN[n]) rows.push({ n, id: 'n' + n, built: false, lvl: n, hl: n, hints: true, ...PLAN[n] });
  }
  for (const id of ids)
    if (!(MISSIONS[id].level >= 1 && MISSIONS[id].level <= LEVELS) && !MISSIONS[id].free)
      rows.push(row(0, id, MISSIONS[id]));
  return rows;
}
const cleared = (p, r) => r.built && record(p, r.id).plays > 0;
function titleScreen() {
  const p = me(),
    rows = planRows(),
    plan = rows.filter((r) => r.n),
    built = plan.filter((r) => r.built),
    go = built.find((r) => !cleared(p, r)) || built[built.length - 1] || rows.find((r) => r.built), // Continue
    sel = rows.find((r) => r.id === hubPick) || rows.find((r) => r.id === p.mission) || go,
    status = (r) => (cleared(p, r) ? 'Cleared' : !r.built ? 'Coming soon' : r === go && r.n ? 'Next up' : 'Ready'),
    done = built.filter((r) => cleared(p, r)).length,
    shelf = [...new Set(rows.flatMap((r) => r.words))],
    known = new Set(rows.filter((r) => cleared(p, r)).flatMap((r) => r.words)),
    times = built.filter((r) => record(p, r.id).best).map((r) => [record(p, r.id).best, r.name]),
    best = times.sort((a, b) => a[0] - b[0])[0],
    all = done === built.length && built.length > 0,
    group = (name, list) =>
      list.length
        ? `<div class="grp" role="group" aria-label="${name}"><h3>${name}${list[0].n ? ` <span>${list[0].n}${list.length > 1 || list[0].n !== list[list.length - 1].n ? ' to ' + list[list.length - 1].n : ''}</span>` : ''}</h3>${list
            .map(
              (r) =>
                `<button class="mrow ${status(r).replace(' ', '-').toLowerCase()}"${r.built ? ` data-mission="${r.id}"` : ''} data-pick="${r.id}" aria-pressed="${r === sel}"><b class="no">${r.n ? String(r.n).padStart(2, '0') : '·'}</b><span class="nm">${esc(r.name)}</span><span class="st">${r.built && cleared(p, r) ? '✓ ' : ''}${status(r)}</span></button>`,
            )
            .join('')}</div>`
        : '',
    nTxt = sel.n
      ? `Mission ${sel.n} of ${LEVELS} · ${GROUPS.find((g) => sel.n >= g[1] && sel.n <= g[2])[0]}`
      : 'Extra case',
    rec = sel.built ? record(p, sel.id) : null;
  show(
    `<div id="set"><header class="bar"><div><h1>Suspect Packet</h1><p class="num">Null Signal · Case files</p></div><div class="row" role="group" aria-label="Mode"><button data-m="recruit" aria-pressed="${!pro()}">Recruit</button><button data-m="operator" aria-pressed="${pro()}">Operator</button></div></header>` +
      `<section class="who" aria-label="Your progress"><div class="id"><canvas id="av" aria-hidden="true"></canvas><div><b class="nm">${esc(p.name)}</b><div>${RANKS[rank(p.xp)][1]} · ${pro() ? 'Operator' : 'Recruit'} mode</div><button id="who" class="lnk">Change player or look</button></div></div>` +
      `<div class="prog"><div class="cnt"><span>Missions cleared</span><b>${done} of ${LEVELS}</b></div><div class="pips" role="img" aria-label="${done} of ${LEVELS} missions cleared">${Array.from(
        { length: LEVELS },
        (_, i) => {
          const r = plan.find((x) => x.n === i + 1 && x.built),
            k = r && cleared(p, r) ? 'on' : r === go && r && !all ? 'next' : '';
          return `<i class="${k}">${k === 'on' ? '✓' : ''}</i>`;
        },
      ).join(
        '',
      )}</div><div class="sub">Words learned <b>${known.size} of ${shelf.length}</b>${best ? ` · Best time <b>${mmss(best[0])}</b> (${esc(best[1])})` : ''}</div></div>` +
      `<div class="acts"><button id="next" class="go">${all ? 'Replay' : done || p.xp ? 'Continue' : 'Start'}: ${esc(go.name)}</button><button id="explore">Explore the ship</button></div></section>` +
      `<div class="cols"><nav aria-label="Missions">${GROUPS.map(([name, a, z]) =>
        group(
          name,
          rows.filter((r) => r.n >= a && r.n <= z),
        ),
      ).join('')}${group(
        'More cases',
        rows.filter((r) => !r.n),
      )}</nav>` +
      `<main class="page" aria-label="${esc(sel.name)}" tabindex="-1"><div class="meta"><b class="no">${sel.n ? String(sel.n).padStart(2, '0') : '·'}</b><b class="st ${status(sel).replace(' ', '-').toLowerCase()}">${status(sel)}</b><span>${nTxt}</span></div><h2>${esc(sel.name)}</h2>` +
      (sel.learn ? `<div><h3>What you will learn</h3><p class="big">${sel.learn}</p></div>` : '') +
      `<div><h3>Words you pick up</h3>${sel.words.length ? `<ul class="chips">${sel.words.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>` : '<p>No new words here.</p>'}</div>` +
      `<div class="two"><div><h3>How help works here</h3><p>${helpLine(sel, false)}</p></div><div><h3>In Operator mode</h3><p>${helpLine(sel, true)}</p></div></div>` +
      `<div class="row end">${sel.built ? `<button id="play" class="go">${cleared(p, sel) ? 'Replay' : 'Start mission'}</button>` : '<span>This mission is still being built.</span>'}${rec && rec.best ? `<span class="quiet">Best time ${mmss(rec.best)}</span>` : ''}</div></main></div>` +
      `<section class="shelf" aria-label="Words you know"><div class="top2"><h2>Words you know <span>${known.size} of ${shelf.length}</span></h2><p><b class="g">✓ Solid green</b>: learned · <b class="a">Amber</b>: in this mission · <b>Dashed</b>: still to find</p></div><ul class="chips">${shelf
        .map((w) => {
          const learned = known.has(w),
            here = sel.words.includes(w);
          return `<li class="${learned ? 'got' : 'new'}${here ? ' here' : ''}">${learned ? '✓ ' : ''}${esc(w)}<span class="sr"> (${learned ? 'learned' : 'still to find'}${here ? ', in this mission' : ''})</span></li>`;
        })
        .join('')}</ul></section></div>`,
    { close: false },
  );
  panel.classList.add('hub');
  icon($('#av'), (g, w, h) => heroPic(g, w, h, p));
  panel.querySelectorAll('[data-m]').forEach(
    (b) =>
      (b.onclick = () => {
        p.mode = b.dataset.m;
        keep();
        sfx.tap();
        titleScreen();
        keysFor();
        $(`[data-m="${b.dataset.m}"]`).focus({ preventScroll: true });
      }),
  );
  const pick = (id, focus) => {
    hubPick = id;
    if (MISSIONS[id]) {
      p.mission = id;
      keep();
    }
    sfx.tap();
    titleScreen();
    keysFor();
    const q = $(`#set [data-pick="${id}"]`);
    if (focus !== false && q) q.focus({ preventScroll: true });
    if (matchMedia('(max-width:759px)').matches)
      panel.querySelector('.page').scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' });
  };
  panel.querySelectorAll('[data-pick]').forEach((b) => {
    b.onclick = () => pick(b.dataset.pick);
    b.onkeydown = (e) => {
      const i = rows.findIndex((r) => r.id === b.dataset.pick),
        d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (d || e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        e.stopPropagation();
        pick(rows[d ? (i + d + rows.length) % rows.length : e.key === 'Home' ? 0 : rows.length - 1].id);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (rows[i].id === sel.id && sel.built && !e.repeat) startMission(sel.id);
        else if (rows[i].id !== sel.id) pick(rows[i].id);
      }
    };
  });
  $('#next').onclick = () => startMission(go.id);
  $('#explore').onclick = () => startMission('explore');
  if ($('#play')) $('#play').onclick = () => startMission(sel.id);
  $('#who').onclick = playerPanel;
}
function startMission(id) {
  begin(id);
}
/* the player, the helmet and the colour */
function heroPic(g, w, h, p) {
  const q = g.createLinearGradient(0, 0, 0, h);
  q.addColorStop(0, '#16201d');
  q.addColorStop(1, '#4a3a22');
  g.fillStyle = q;
  g.fillRect(0, 0, w, h);
  const s = Math.min(h / 158, w / 170);
  mask(g, w * 0.84, h * 0.24, 24);
  C(g, w * 0.5, h * 1.02, w * 0.5, '#2a3530', 4, INK, h * 0.16);
  g.translate(w * 0.52, h * 0.93);
  g.scale(s, s);
  operator(g, { t: 0.2, color: COLORS[p.color][1], gear: p.gear, dir: 1 });
  g.translate(-52, -96);
  drone(g, { t: 0.02, color: COLORS[p.color][1], dir: 1 });
}
function playerPanel() {
  const p = me();
  show(
    `<div id="set"><h2>Change player or look</h2><div class="row" role="group" aria-label="Player">${save.slots.map((s, i) => `<button data-slot="${i}" aria-pressed="${i === save.slot}">${esc(s.name)}, ${RANKS[rank(s.xp)][1]}</button>`).join('')}</div><div class="who2"><canvas id="hero" aria-hidden="true"></canvas><div><label for="nm">Callsign</label><input id="nm" maxlength="14" autocomplete="off" value="${esc(p.name)}"><div class="lbl">Helmet</div><div class="row">${GEARS.map((s, i) => `<button data-t="${i}" aria-pressed="${i === p.gear}">${s}</button>`).join('')}</div><div class="lbl">Suit colour</div><div class="row">${COLORS.map((c, i) => `<button class="sw" data-c="${i}" aria-label="${c[0]} suit" aria-pressed="${i === p.color}" style="background:${c[1]}"></button>`).join('')}</div></div></div><div class="row">${btn('done', 'Done', 1)}</div></div>`,
    { close: false },
  );
  icon($('#hero'), (g, w, h) => heroPic(g, w, h, p));
  const name = () => {
    p.name = $('#nm').value.trim() || 'Operator ' + (save.slot + 1);
    keep();
  };
  const on = (a, f) =>
    panel.querySelectorAll(`[data-${a}]`).forEach(
      (b) =>
        (b.onclick = () => {
          name();
          f(b.dataset[a]);
          sfx.tap();
          keep();
          playerPanel();
          const q = $(`#set [data-${a}="${b.dataset[a]}"]`);
          if (q) q.focus({ preventScroll: true });
        }),
    );
  on('slot', (v) => ((save.slot = +v), (hubPick = null)));
  on('t', (v) => (p.gear = +v));
  on('c', (v) => (p.color = +v));
  $('#nm').onchange = name;
  $('#done').onclick = () => {
    name();
    titleScreen();
    keysFor('#who');
  };
  keysFor('#done');
}
function begin(id) {
  const i = $('#nm');
  if (i) {
    me().name = i.value.trim() || me().name;
    keep();
  }
  S = fresh(id);
  settle();
  bits = [];
  packs = [];
  down = {};
  after = null;
  cam.x = S.x;
  cam.y = S.y;
  dir = S.dir || 1;
  ang = dir < 0 ? Math.PI : 0;
  pet = { x: S.x - dir * 44, y: S.y - 96 };
  enter();
  mission().open();
}
const CONTROLS =
  '<li><b>Move:</b> tap or click where you want to go, or use the arrow keys.</li><li><b>Inspect:</b> tap a device or squad member, or press E or Space when you are close. Press it again to close.</li>'; // for a mission's opening panel
function enter() {
  arrive(mission().place, mission().things?.());
  for (const k in CREW) [STUFF[k].x, STUFF[k].y] = mission().places?.[k] || HOME[k];
  $('#hud').hidden = false;
  $('#mission').textContent = mission().name;
  unread = 0;
  chatOn(true);
  list();
  near = null;
  useBtn();
  fit();
  here.paint?.();
}
function menu() {
  const tg = (id, s, on) => `<button id="${id}" aria-pressed="${on}">${s}: ${on ? 'on' : 'off'}</button>`;
  show(
    `<h2>Menu</h2><div class="row">${btn('ok', 'Keep playing', 1)}${btn('re', mission().debrief ? 'New case' : 'Start again')}${btn('home', 'Back to base')}</div><div class="row">${tg('sound', 'Sound', save.sound)}${tg('timer', 'Show timer', save.timer)}${tg('read', 'Read aloud button', save.read)}</div><div class="row"><button data-m="recruit" aria-pressed="${!pro()}">Recruit</button><button data-m="operator" aria-pressed="${pro()}">Operator</button></div>`,
  );
  $('#ok').onclick = shut;
  for (const k of ['sound', 'timer', 'read'])
    $('#' + k).onclick = () => {
      save[k] = !save[k];
      keep();
      list();
      menu();
    };
  panel.querySelectorAll('[data-m]').forEach(
    (b) =>
      (b.onclick = () => {
        me().mode = b.dataset.m;
        keep();
        menu();
      }),
  );
  $('#re').onclick = () => begin(S.mission);
  $('#home').onclick = title;
}
