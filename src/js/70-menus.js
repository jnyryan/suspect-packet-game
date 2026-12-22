/* ---------- the menus: the start page, New game, Who is playing, and the ship page. docs/levels.md, “The menus” ----------
   Each is a page of its own that fills the screen. `mode` stays 'title' on all of them, and S is null */
const fleet = { pick: null }; // the ship page: the mission picked (its id)
let menuArt = null, // draws the picture of the page on show, every frame
  menuBack = null, // what Back does on the page on show: nothing on the start page
  touring = 'ship'; // the place Explore walks round: 'shuttle', 'cargo' or 'ship'
/* Every mission, built or not, ship by ship. `g` is its ship, in SHIPS, and `n` its number there, from 1. An extra mission, which is in none
   of the lists, has 0 for a number and goes last */
function planRows() {
  const row = (id, g, n) => {
      const m = MISSIONS[id] || PLAN[id];
      return { n, id, g, m, built: !!MISSIONS[id], name: m.name, line: m.line || '', words: m.words || [] };
    },
    extra = Object.keys(MISSIONS).filter((id) => !MISSIONS[id].free && !STORY.includes(id));
  return [
    ...SHIPS.flatMap((s, g) => s.missions.map((id, i) => row(id, g, i + 1))),
    ...extra.map((id) => row(id, shipAt(MISSIONS[id].place || 'ship'), 0)),
  ];
}
const shipAt = (place) => SHIPS.findIndex((s) => s.place === place);
const cleared = (p, r) => r.built && record(p, r.id).plays > 0,
  doneOf = (p, rows = planRows()) => rows.filter((r) => r.n && cleared(p, r)).length;
/* The next mission: the first built one, in the order they are played, not cleared yet. If all are, the last one. `g` keeps to one ship */
function nextUp(p, rows = planRows(), g) {
  const built = rows.filter((r) => r.built && (g === undefined ? r.n : r.g === g));
  return built.find((r) => !cleared(p, r)) || built[built.length - 1] || rows.find((r) => r.g === g);
}
/* back from a mission or from Explore: the ship and the map are reset, and nothing is on the screen */
function base() {
  mode = 'title';
  S = null;
  arrive();
  fit();
  settle();
  bits = [];
  packs = [];
  $('#hud').hidden = true;
  chatOn(false);
}
function title() {
  base();
  startPage();
}
/* Back to base, from a mission or from Explore: the ship page, on the mission just played, or on the next one if it was just won */
function home() {
  const id = S?.mission,
    won = !!S?.won;
  base();
  if (me() === guest) return startPage();
  fleet.pick = MISSIONS[id]?.free ? nextUp(me(), planRows(), shipAt(touring))?.id : won ? null : id;
  shipPage();
}
/* one page of the menus, filling the screen. With `back` it has a Back button, the same one in the same place on every page, and Escape
   presses it too */
function page(html, draw = null, back = null) {
  show((back ? '<button id="leave" class="back">‹ Back</button>' : '') + html, { close: false });
  panel.classList.add('menu');
  panel.classList.toggle('sub', !!back);
  shade.classList.add('menu');
  menuArt = draw;
  menuBack = back;
  if (back) $('#leave').onclick = back;
  sprung(); // a double tap must not also press whatever is in the same place on the next page
}
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || e.repeat || !menuBack || mode !== 'title' || !panel.classList.contains('menu')) return;
  e.preventDefault();
  menuBack();
});
(function loop() {
  const cv = mode === 'title' && menuArt && panel.querySelector('canvas.scene');
  if (cv && cv.clientWidth) redraw(cv, menuArt);
  requestAnimationFrame(loop);
})();
/* how wide the words in something are, on their widest line, and how far down the screen they start */
function lettering(el) {
  const r = document.createRange(),
    at = [],
    walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    r.selectNodeContents(walk.currentNode);
    at.push(...r.getClientRects());
  }
  return {
    wide: Math.max(...at.map((b) => b.right)) - Math.min(...at.map((b) => b.left)),
    top: Math.min(...at.map((b) => b.top)),
  };
}
/* ---- the start page: the hangar, the squad, and three buttons ---- */
function startPage() {
  const n = save.slots.length,
    p = me(),
    go = n && nextUp(p);
  page(
    `<div id="start"><canvas class="scene" aria-hidden="true"></canvas><h1>Suspect Packet<span>Fix the ships. <b>Learn how the internet works.</b></span></h1><div class="acts">${btn('new', 'New game', !n)}${n ? `<button id="cont" class="go">Continue<small>${n > 1 ? 'Who is playing?' : doneOf(p) === STORY.length ? `All ${STORY.length} done` : `${SHIPS[go.g].name}: ${esc(go.name)}`}</small></button>` : ''}<button id="explore">Explore</button><button id="story"><svg class="play" viewBox="0 0 16 16" width="18" height="18" aria-hidden="true"><path d="M3 1.5v13l11-6.5z" fill="currentColor"/></svg>Play intro</button></div></div>`,
    (g, w, h) => {
      const name = panel.querySelector('#start h1'),
        top = name?.getBoundingClientRect().bottom || 0,
        acts = panel.querySelector('#start .acts')?.getBoundingClientRect().top || h;
      hangar(g, w, h, p, Math.max(acts - 14, top + 120), top, name && lettering(name));
    },
  );
  $('#new').onclick = newPage;
  $('#explore').onclick = tourPage;
  $('#story').onclick = () => introPage(startPage);
  if (n)
    $('#cont').onclick = () => {
      if (n > 1) return whoPage();
      save.slot = 0;
      fleet.pick = null;
      toShips();
    };
  keysFor(n ? '#cont' : '#new');
}
/* a small picture of one player, for the lists */
const saveFaces = () =>
  panel
    .querySelectorAll('[data-slot] canvas')
    .forEach((cv) => icon(cv, (g, w, h) => heroPic(g, w, h, save.slots[cv.closest('[data-slot]').dataset.slot])));
/* ---- Who is playing: one big button for each save. From New game with four saves, each has a Delete button too ---- */
function whoPage(full) {
  const rows = planRows();
  page(
    `<div id="saves" class="sheet"><h2>${full ? 'New game' : 'Who is playing?'}</h2>${full ? '<p>That is four games, which is the most. Delete one to start another.</p>' : ''}<ul class="saves">${save.slots
      .map(
        (s, i) =>
          `<li><button class="save" data-slot="${i}"><canvas aria-hidden="true"></canvas><b>${esc(s.name)}</b><span>${doneOf(s, rows)} of ${STORY.length} done</span></button>${full ? `<button class="del" data-del="${i}" aria-label="Delete the game of ${esc(s.name)}">Delete</button>` : ''}</li>`,
      )
      .join('')}</ul></div>`,
    null,
    startPage,
  );
  saveFaces();
  panel.querySelectorAll('[data-slot]').forEach(
    (b) =>
      (b.onclick = () => {
        save.slot = +b.dataset.slot;
        keep();
        fleet.pick = null;
        toShips();
      }),
  );
  panel.querySelectorAll('[data-del]').forEach((b) => (b.onclick = () => dropPage(+b.dataset.del)));
  keysFor('[data-slot]');
  choices('[data-slot], [data-del]');
}
/* asked once more, with whose game it is, how far they got, and that it cannot be undone */
function dropPage(i) {
  const s = save.slots[i],
    n = doneOf(s);
  page(
    `<div id="dropping" class="sheet"><h2>Delete the game of ${esc(s.name)}?</h2><div class="who3" data-slot="${i}"><canvas aria-hidden="true"></canvas><p>${esc(s.name)} has done ${n} of ${STORY.length} missions.<br><b>This cannot be undone.</b></p></div><div class="row">${btn('keep', 'Keep it', 1)}<button id="bin" class="bad">Delete it</button></div></div>`,
    null,
    () => whoPage(true),
  );
  saveFaces();
  $('#keep').onclick = () => whoPage(true);
  $('#bin').onclick = () => {
    dropSave(i);
    sfx.tap();
    newPage();
  };
  keysFor('#keep');
}
/* ---- New game: a name, and Start. It always makes another save ---- */
function newPage() {
  if (save.slots.length >= MOST) return whoPage(true);
  page(
    `<div id="newgame" class="sheet"><h2>New game</h2><label for="nm">Name</label><input id="nm" maxlength="14" autocomplete="off" value="${esc(newName())}"><div class="row">${btn('begin', 'Start', 1)}</div></div>`,
    null,
    startPage,
  );
  let made = false;
  $('#begin').onclick = () => {
    if (made) return;
    made = true;
    addSave($('#nm').value.trim() || newName());
    fleet.pick = null;
    toShips();
  };
  $('#nm').onkeydown = (e) => e.key === 'Enter' && $('#begin').click();
  keysFor('#begin');
}
/* ---- Explore from the start page: pick a ship ---- */
function tourPage() {
  page(
    `<div id="tours" class="sheet"><h2>Explore</h2><p>Pick a ship and walk round it. Nothing is broken.</p><div class="tours">${SHIPS.map(
      ({ name, place }) => `<button data-tour="${place}"><canvas aria-hidden="true"></canvas><b>${name}</b></button>`,
    ).join('')}</div></div>`,
    null,
    startPage,
  );
  panel.querySelectorAll('[data-tour] canvas').forEach((cv, i) =>
    icon(cv, (g, w, h) => {
      g.fillStyle = '#0a0f10';
      g.fillRect(0, 0, w, h);
      fewStars(g, w, h, 30);
      hullIn(g, i, 8, 8, w - 16, h - 16, 1);
    }),
  );
  panel.querySelectorAll('[data-tour]').forEach((b) => (b.onclick = () => tour(b.dataset.tour)));
  keysFor('[data-tour]');
  choices('[data-tour]');
}
function tour(place) {
  touring = place;
  begin('explore');
}
/* ---- the ship page: three ships from Earth, one route through every mission under them, and Play ---- */
/* a mission's symbol: its ship's colour and shape, with its number on that ship (+ for an extra one), or a tick */
const symbol = (r, tick) => `<span class="sym" aria-hidden="true">${tick ? '✓' : r.n || '+'}</span>`,
  called = (r) => `${SHIPS[r.g].name} ${r.n ? 'mission ' + r.n : 'extra mission'}`;
/* where the missions of one ship go: in a row, up and down like a path. More than six make two rows, the second running back again, so
   that the route never jumps */
function routeSpot(i, many) {
  const wide = many > 6 ? Math.ceil(many / 2) : many,
    row = i < wide ? 1 : 2;
  return { wide, row, col: row === 1 ? i + 1 : 2 * wide - i, up: many <= 6 && i % 2 };
}
function shipPage() {
  const p = me(),
    rows = planRows(),
    go = nextUp(p, rows),
    sel =
      rows.find((r) => r.id === fleet.pick) || rows.find((r) => r.id === p.mission && !cleared(p, r)) || go || rows[0],
    all = rows.filter((r) => r.n && r.built).every((r) => cleared(p, r)),
    st = (r) => (cleared(p, r) ? 'done' : !r.built ? 'soon' : r === go && !all ? 'next' : 'open'),
    say = { done: ', done', next: ', next', soon: ', coming soon', open: '' },
    words = wordList(p, rows);
  fleet.pick = sel.id;
  const node = (r, i, many) => {
    const at = routeSpot(i, many);
    return `<button class="node ${st(r)}${at.up ? ' up' : ''}" style="grid-area:${at.row}/${at.col}" data-pick="${r.id}"${r.built ? ` data-mission="${r.id}"` : ''} data-n="${r.n || '+'}" tabindex="${r === sel ? 0 : -1}" aria-pressed="${r === sel}" aria-label="${called(r)}: ${esc(r.name)}${say[st(r)]}">${symbol(r, st(r) === 'done')}</button>`;
  };
  page(
    `<div id="fleet"><header class="fbar"><button id="who" aria-label="Change ${esc(p.name)}’s name and look"><canvas aria-hidden="true"></canvas><span><b>${esc(p.name)}</b><small>Change look</small></span></button><span class="cnt">${doneOf(p, rows)} of ${STORY.length} done</span><span class="gap"></span><button id="words">My words · ${words.filter((w) => w.got).length} of ${words.length}</button></header>` +
      `<div class="sky"><canvas class="scene" aria-hidden="true"></canvas><div class="ships">${SHIPS.map(
        ({ name, place }, i) => {
          const list = rows.filter((r) => r.g === i),
            mine = list.filter((r) => r.n),
            on = i === sel.g ? ' sel' : '';
          return (
            (on ? `<div class="box" data-place="${place}" style="grid-column:${i + 1}"></div>` : '') +
            `<button class="ship${on}" data-ship="${i}" data-place="${place}" style="grid-column:${i + 1}" aria-pressed="${!!on}" aria-label="${name}: ${mine.filter((r) => cleared(p, r)).length} of ${mine.length} done"><span class="art"></span><span class="nm">${name}</span></button>` +
            `<div class="route${on}" role="group" aria-label="Missions on the ${name}" data-place="${place}" style="grid-column:${i + 1};--wide:${routeSpot(0, list.length).wide}">${list.map((r, n) => node(r, n, list.length)).join('')}</div>`
          );
        },
      ).join('')}</div></div>` +
      `<div class="dock"><div class="pick"><span class="mark" data-place="${SHIPS[sel.g].place}" role="img" aria-label="${called(sel)}">${symbol(sel)}</span><div class="say"><h2>${esc(sel.name)}</h2><p>${sel.built ? '' : '<b class="soon">Coming soon.</b> '}${sel.line}</p></div><div class="acts"><button id="tour">Explore</button>${sel.built ? `<button id="play" class="go">${cleared(p, sel) ? 'Play again' : 'Play'}</button>` : ''}</div></div></div></div>`,
    (g, w, h) => {
      const c = g.canvas.getBoundingClientRect(),
        place = (a) => {
          const r = a.getBoundingClientRect();
          return [r.left - c.left, r.top - c.top, r.width, r.height];
        };
      fleetSky(
        g,
        w,
        h,
        [...panel.querySelectorAll('.ship .art')].map(place),
        // the route joins the missions in the order they are played: on a narrow screen, those of the one ship shown
        rows
          .filter((r) => r.n)
          .map((r) => panel.querySelector(`.node[data-pick="${r.id}"]`))
          .filter((b) => b.offsetParent)
          .map(place)
          .map(([x, y, bw, bh]) => [x + bw / 2, y + bh / 2]),
      );
    },
    startPage,
  );
  icon($('#who canvas'), (g, w, h) => heroPic(g, w, h, p));
  const again = (focus) => {
      shipPage();
      tapped = sprang = -Infinity; // the same page again: the next tap counts
      const q = focus && panel.querySelector(focus);
      if (q) q.focus({ preventScroll: true });
    },
    choose = (id, focus = `[data-pick="${id}"]`) => {
      fleet.pick = id;
      sfx.tap();
      again(focus);
    },
    ship = (i) => nextUp(p, rows, i).id,
    nodes = rows; // the arrow keys go from one mission to the next, and on to the next ship
  panel.querySelectorAll('[data-ship]').forEach((b) => {
    const i = +b.dataset.ship;
    b.onclick = () => choose(ship(i), `[data-ship="${i}"]`);
    b.onkeydown = (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) {
        e.preventDefault();
        choose(ship((i + d + SHIPS.length) % SHIPS.length), `[data-ship="${(i + d + SHIPS.length) % SHIPS.length}"]`);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        $('.node[aria-pressed=true]').focus();
      }
    };
  });
  panel.querySelectorAll('[data-pick]').forEach((b) => {
    const i = nodes.findIndex((r) => r.id === b.dataset.pick);
    b.onclick = () => (nodes[i] === sel ? null : choose(nodes[i].id));
    b.onkeydown = (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d || e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        choose(nodes[d ? (i + d + nodes.length) % nodes.length : e.key === 'Home' ? 0 : nodes.length - 1].id);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        $(`[data-ship="${sel.g}"]`).focus();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        ($('#play') || $('#tour')).focus();
      } else if ((e.key === 'Enter' || e.key === ' ') && nodes[i] === sel) {
        e.preventDefault();
        if (sel.built && !e.repeat) begin(sel.id);
      }
    };
  });
  $('#who').onclick = lookPage;
  $('#words').onclick = () => {
    sfx.tap();
    wordsPage();
  };
  $('#tour').onclick = () => tour(SHIPS[sel.g].place);
  if ($('#play')) $('#play').onclick = () => begin(sel.id);
  keysFor(sel.built ? '#play' : `[data-pick="${sel.id}"]`);
}
/* ---- My words: every word the missions teach, as a cloud. A word from a cleared mission is bright and opens its card ---- */
/* which entry in WORDS says what each word means */
const CARDS = {
  network: 'network',
  message: 'message',
  cable: 'cable',
  gateway: 'gateway',
  broadband: 'broadband',
  internet: 'internet',
  satellite: 'satellite',
  modem: 'modem',
  router: 'router',
  'ISP router': 'isp',
  LAN: 'lan',
  WAN: 'wan',
  'Wi-Fi': 'wifi',
  signal: 'signal',
  'swap test': 'swap',
  hardware: 'hardware',
  setting: 'setting',
  switch: 'switch',
  hub: 'hub',
  interference: 'interference',
  'access point': 'ap',
  firewall: 'firewall',
  virus: 'virus',
  'IP address': 'address',
  packet: 'packet',
  terminal: 'terminal',
  ping: 'ping',
  lease: 'lease',
  'MAC address': 'mac',
  'IP conflict': 'conflict',
  'default gateway': 'gate',
  'strong password': 'password',
  'guest Wi-Fi': 'guest',
  'internet provider': 'provider',
  hop: 'hop',
  'virus scan': 'scan',
  update: 'update',
};
const scramble = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 1009, 7);
/* every word in the missions with a number, mixed up the same way every time. `got` is the cleared mission that taught it, if any */
function wordList(p, rows = planRows()) {
  const mine = rows.filter((r) => r.n);
  return [...new Set(mine.flatMap((r) => r.words))]
    .sort((a, b) => scramble(a) - scramble(b))
    .map((word) => ({ word, got: mine.find((r) => cleared(p, r) && r.words.includes(word)) }));
}
function wordsPage(last) {
  const words = wordList(me()),
    got = words.filter((w) => w.got).length;
  page(
    `<div id="mywords"><p class="tally"><span>You have <b>${got}</b> of ${words.length} words. ${got ? 'Tap a bright one.' : 'Play a mission to find some.'}</span></p><h2>My words</h2><ul class="cloud">${words
      .map(({ word, got }) => {
        const size = `style="--s:${[22, 24, 28, 30, 34][scramble(word) % 5] + (got ? 8 : 0)}"`;
        return got
          ? `<li ${size}><button data-word="${esc(word)}"><span aria-hidden="true">✓ </span>${esc(word)}</button></li>`
          : SECRET.has(word)
            ? `<li ${size} class="secret"><span aria-hidden="true">?</span><span class="sr">a secret word, still to find</span></li>`
            : `<li ${size}><span>${esc(word)}<span class="sr">, still to learn</span></span></li>`;
      })
      .join('')}</ul></div>`,
    null,
    () => {
      shipPage();
      panel.querySelector('#words').focus({ preventScroll: true });
    },
  );
  panel.querySelectorAll('[data-word]').forEach(
    (b) =>
      (b.onclick = () => {
        sfx.tap();
        wordPage(b.dataset.word);
      }),
  );
  keysFor(last ? `[data-word="${last}"]` : got ? '[data-word]' : '#leave');
  choices('[data-word]');
}
/* one word: what it means, where it was learned, and that mission again */
function wordPage(word) {
  const from = wordList(me()).find((w) => w.word === word).got,
    [title, means] = WORDS[CARDS[word]] || [word, ''];
  page(
    `<div id="card" class="sheet"><h2>${esc(title)}</h2><p class="means">${means}</p><p class="from">You learned this in ${esc(from.name)}.</p><div class="row">${window.speechSynthesis ? '<button id="say" class="go" data-read>Read it to me</button>' : ''}<button id="again">Play ${esc(from.name)} again</button></div></div>`,
    null,
    () => wordsPage(word),
  );
  $('#again').onclick = () => {
    fleet.pick = from.id;
    begin(from.id);
  };
  choices('#say, #again');
  keysFor(window.speechSynthesis ? '#say' : '#again');
}
/* the player: their body, head and colour */
function heroPic(g, w, h, p) {
  const q = g.createLinearGradient(0, 0, 0, h);
  q.addColorStop(0, '#16201d');
  q.addColorStop(1, '#4a3a22');
  g.fillStyle = q;
  g.fillRect(0, 0, w, h);
  const s = Math.min(h / 158, w / 170);
  C(g, w * 0.5, h * 1.02, w * 0.5, '#2a3530', 4, INK, h * 0.16);
  g.translate(w * 0.52, h * 0.93);
  g.scale(s, s);
  operator(g, { t: 0.2, ...looks(p), dir: 1 });
  g.translate(-52, -96);
  drone(g, { t: 0.02, color: COLORS[p.color][1], dir: 1 });
}
/* ---- the name, the body, the head and the colour, from the ship page ---- */
function lookPage() {
  const p = me();
  page(
    `<div id="set" class="sheet"><h2>Name and look</h2><div class="who2"><canvas id="hero" aria-hidden="true"></canvas><div><label for="nm">Name</label><input id="nm" maxlength="14" autocomplete="off" value="${esc(p.name)}"><div class="lbl">Body</div><div class="row">${BODIES.map((s, i) => `<button data-b="${i}" aria-pressed="${i === (p.body || 0)}">${s}</button>`).join('')}</div><div class="lbl">Head</div><div class="row">${GEARS.map((s, i) => `<button data-t="${i}" aria-pressed="${i === p.gear}">${s}</button>`).join('')}</div><div class="lbl">Colour</div><div class="row">${COLORS.map((c, i) => `<button class="sw" data-c="${i}" aria-label="${c[0]}" aria-pressed="${i === p.color}" style="background:${c[1]}"></button>`).join('')}</div></div></div><div class="row">${btn('done', 'Done', 1)}</div></div>`,
    null,
    () => leave(),
  );
  icon($('#hero'), (g, w, h) => heroPic(g, w, h, p));
  tapped = sprang = -Infinity;
  const name = () => {
    p.name = $('#nm').value.trim() || p.name;
    keep();
  };
  panel.querySelectorAll('[data-b], [data-t], [data-c]').forEach(
    (b) =>
      (b.onclick = () => {
        name();
        const [k, i] = Object.entries(b.dataset)[0];
        p[{ b: 'body', t: 'gear', c: 'color' }[k]] = +i;
        sfx.tap();
        keep();
        lookPage();
        const q = $(`#set [data-${k}="${i}"]`);
        if (q) q.focus({ preventScroll: true });
      }),
  );
  $('#nm').onchange = name;
  $('#nm').onkeydown = (e) => e.key === 'Enter' && $('#done').click();
  const leave = () => {
    name();
    shipPage();
    keysFor('#who');
  };
  $('#done').onclick = leave;
  keysFor('#done');
}
function begin(id) {
  if (me() !== guest && !MISSIONS[id].free) {
    me().mission = id; // the ship page opens on it next time, unless it is cleared by then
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
  lay(mission().cables?.(), mission().via?.());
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
/* The Menu button, in play: keep playing on top, then the settings as switches, then the two ways out of the mission */
function menu(on = 'ok') {
  const tg = (id, s, v) =>
    `<button id="${id}" class="set" aria-pressed="${v}">${s}: ${v ? 'on' : 'off'}<i></i></button>`;
  show(
    `<h2>Paused</h2>${btn('ok', 'Keep playing', 1)}<h3>Settings</h3>${tg('sound', 'Sound', save.sound)}${tg('read', 'Read aloud button', save.read)}<h3 class="leave">${mission().free ? 'Leave' : 'Leave this mission'}</h3><div class="two">${btn('re', mission().debrief ? 'New case' : 'Start again')}${btn('home', 'Back to base')}</div>`,
  );
  panel.className = 'pause';
  $('#ok').onclick = shut;
  for (const k of ['sound', 'read'])
    $('#' + k).onclick = () => {
      save[k] = !save[k];
      keep();
      list();
      menu(k); // the keyboard stays on the switch just pressed
    };
  $('#re').onclick = startAgain;
  $('#home').onclick = home;
  choices('.pause button:not(#x)');
  keysFor('#' + on);
}
/* starting again throws away what has been done, so it asks first */
function startAgain() {
  const fresh = mission().debrief ? 'Start a new case' : 'Start again';
  sprung();
  show(
    `<h2>${fresh}?</h2><p>You will lose your place.</p><div class="two">${btn('ok', 'Keep playing', 1)}${btn('yes', fresh)}</div>`,
  );
  panel.className = 'pause';
  $('#ok').onclick = shut;
  $('#yes').onclick = () => begin(S.mission);
  choices('.pause button:not(#x)');
  keysFor('#ok');
}
