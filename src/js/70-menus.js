/* ---------- start and menu ---------- */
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
  show(
    '<div class="home"><canvas id="hero"></canvas><div><h1>Suspect Packet</h1><p class="num">Null Signal</p><p>A hacker called Null is inside the ship’s network. Find what was changed, prove it and lock Null out.</p></div></div><div id="set"></div>',
    { close: false },
  );
  setup();
}
/* what the two modes mean in a mission, from how help fades and whether it has the terminal in it */
function modeLine(m) {
  const types = (m.level || 99) >= TAUGHT.scanner,
    hints = ['', ' and one hint', ' and two hints'][helpful(m)];
  if (m.guide) return both('Short words, one step at a time.', 'The same job, with more detail.');
  return both(
    `${types ? 'Command buttons' : 'Short words'}${hints} to help you.`,
    `${types ? 'Type the commands yourself. ' : ''}One more false lead, no hints.`,
  );
}
function setup() {
  const p = me(),
    set = $('#set'),
    all = Object.keys(MISSIONS),
    now = MISSIONS[p.mission] ? p.mission : all[0],
    best = (s) => record(s, now).best;
  set.innerHTML = `<div class="row" role="group" aria-label="Player">${save.slots.map((s, i) => `<button data-slot="${i}" aria-pressed="${i === save.slot}">${esc(s.name)}, ${RANKS[rank(s.xp)][1]}${best(s) ? `, best ${mmss(best(s))}` : ''}</button>`).join('')}</div><div class="duo"><div><label for="nm">Callsign</label><input id="nm" maxlength="14" autocomplete="off" value="${esc(p.name)}"></div><div>Helmet<div class="row">${GEARS.map((s, i) => `<button data-t="${i}" aria-pressed="${i === p.gear}">${s}</button>`).join('')}</div></div></div><div class="row">${COLORS.map((c, i) => `<button class="sw" data-c="${i}" aria-label="${c[0]} suit" aria-pressed="${i === p.color}" style="background:${c[1]}"></button>`).join('')}</div><div class="row"><button data-m="recruit" aria-pressed="${!pro()}">Recruit</button><button data-m="operator" aria-pressed="${pro()}">Operator</button><span style="flex:1 1 220px">${modeLine(MISSIONS[now])}</span></div>${all.length > 1 ? `<div class="row" role="group" aria-label="Mission">${all.map((id) => `<button data-mission="${id}" aria-pressed="${id === now}">${record(p, id).plays ? '✓ ' : ''}${MISSIONS[id].name}</button>`).join('')}</div>` : ''}<div class="row"><button id="play" class="go" style="font-size:21px;padding:12px 28px">Start mission: ${MISSIONS[now].name}</button></div>`;
  icon($('#hero'), (g, w, h) => {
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
  });
  const on = (a, f) =>
    set.querySelectorAll(`[data-${a}]`).forEach(
      (b) =>
        (b.onclick = () => {
          f(b.dataset[a]);
          sfx.tap();
          keep();
          setup();
          const q = $(`#set [data-${a}="${b.dataset[a]}"]`);
          if (q) q.focus({ preventScroll: true });
        }),
    );
  on('slot', (v) => (save.slot = +v));
  on('t', (v) => (p.gear = +v));
  on('c', (v) => (p.color = +v));
  on('m', (v) => (p.mode = v));
  on('mission', (v) => (p.mission = v));
  $('#nm').onchange = (e) => {
    p.name = e.target.value.trim() || 'Operator ' + (save.slot + 1);
    keep();
  };
  $('#play').onclick = () => begin(now);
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
