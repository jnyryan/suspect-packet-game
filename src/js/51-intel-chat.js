/* ---------- intel chat: clues, squad lines and Null all land here ---------- */
const chat = $('#chat'),
  feed = $('#feed'),
  WHO = { pip: 'Pip, clue saved', null: 'Null', you: 'You' };
let drawn = 0,
  drawnFor = null,
  unread = 0;
function msg(who, text, clue, anon) {
  S.chat.push({ who, text, clue: clue ? 1 : 0, ...(anon ? { anon: 1 } : {}) });
  if (chat.classList.contains('shut')) unread++;
  paintChat();
  flash();
  pipTell(who, text, anon);
}
function flash() {
  chat.classList.remove('new');
  void chat.offsetWidth;
  chat.classList.add('new');
}
/* the answer to anything that has not been taught yet */
function later() {
  const line = 'That is a job for another day.';
  if (S.chat[S.chat.length - 1]?.text === line) {
    flash();
    pipTell('pip', line); // asked again: the bubble comes back if it was shut or left behind
  } else msg('pip', line);
}
function paintChat() {
  if (!S) return;
  S.chat = S.chat || [];
  if (drawnFor !== S) {
    drawnFor = S;
    drawn = 0;
    feed.replaceChildren();
  }
  for (; drawn < S.chat.length; drawn++) {
    const m = S.chat[drawn],
      e = document.createElement('div'),
      c = document.createElement('canvas'),
      b = document.createElement('div'),
      n = document.createElement('b');
    e.className = 'msg' + (m.clue ? ' clue' : m.who === 'null' ? ' null' : m.who === 'you' ? ' you' : '');
    n.textContent = m.anon ? '???' : m.who === 'pip' && !m.clue ? 'Pip' : WHO[m.who] || cap(STUFF[m.who].name); // anon: nobody knows who yet
    b.append(n, m.text);
    e.append(c, b);
    feed.append(e);
    if (CREW[m.who]) botIcon(c, m.who);
    else if (m.who === 'core' || m.who === 'bots')
      icon(c, (g, w, h) => {
        g.translate(w / 2, h * (m.who === 'core' ? 1.3 : 1.5));
        g.scale(w / 90, w / 90);
        m.who === 'core' ? GEAR.core(g, 1, {}) : killbot(g, 0, { n: 3 });
      });
    else
      icon(c, (g, w, h) => {
        g.translate(w / 2, h / 2);
        g.scale(w / 84, w / 84);
        if (m.who === 'null') mask(g, 0, 0, 30);
        else if (m.who === 'pip') {
          g.translate(0, 2);
          drone(g, { t: 0.02, color: COLORS[me().color][1] });
        } else {
          const [x, y, s] = bodyOf(me()).face;
          g.translate(2 - x * s, 3 - y * s); // the head, in the middle
          g.scale(s, s);
          operator(g, { t: 0.2, ...looks(me()), dir: 1 });
        }
      });
  }
  const k = S.clues.length;
  $('#count').textContent =
    (unread ? `${unread} new, ` : '') +
    (mission().clue ? `${k} ${k === 1 ? 'clue' : 'clues'}, ` : '') +
    (chat.classList.contains('shut') ? 'show' : 'hide');
  $('#ask').hidden = !k || S.fixed || S.won || S.hints >= helpful();
  feed.scrollTop = feed.scrollHeight;
  chatH = chat.offsetHeight;
}
function fold(to) {
  const shut_ = to === undefined ? !chat.classList.contains('shut') : to;
  chat.classList.toggle('shut', shut_);
  $('#fold').setAttribute('aria-expanded', !shut_);
  if (!shut_) unread = 0;
  document.body.classList.toggle('chatty', !shut_ && !chat.hidden);
  paintChat();
}
function chatOn(on) {
  chat.hidden = !on;
  document.body.classList.toggle('chatty', on && !chat.classList.contains('shut'));
  if (on) paintChat();
}
$('#fold').onclick = () => {
  fold();
  if (mode === 'play') cv.focus({ preventScroll: true });
};
$('#ask').onclick = () => {
  const h = mission().hints()[S.hints];
  msg('you', S.hints ? 'Anything else?' : 'Any ideas, Pip?');
  S.hints++;
  msg('pip', h);
  if (mode === 'play') cv.focus({ preventScroll: true });
};
const nq = (s) => `<div class="nq">${NULL}<p>${s}</p></div>`;
/* a message from nobody knows who. Never say who it is, and never draw Null's mask or use pink */
const unknown = (s) =>
  `<div class="nq who"><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="25" fill="#141b19" stroke="#8b9a92" stroke-width="4"/><path d="M22 24a8 8 0 1 1 12 7c-3 2-4 3-4 7M30 45v1" fill="none" stroke="#8b9a92" stroke-width="5" stroke-linecap="round"/></svg><p><b>unknown</b><br>${s}</p></div>`;

/* ---------- Pip's bubble ----------
   What Pip says, and what Null says through Pip, is also a bubble by Pip in the play field, so that nobody has to open Intel to
   read it. It is the same text as the chat line, which keeps it all. It stays until the player walks PIP_RADIUS away from where
   it was said, shuts it with the x, or a newer one comes. It never shows over a panel. Pip stays where he is: the bubble goes to
   the first spot beside him that is clear of whatever the player is working with. */
const PIP_RADIUS = 320, // world units from where it was said, at the zoom every ship shares
  PIP_PAD = 8; // clear space round whatever it must not cover, in screen pixels
let pipSay = null; // { for: S, who, text, at, x, y, side, key }
function pipTell(who, text, anon) {
  if (!S || (who !== 'pip' && who !== 'null')) return;
  const line = who === 'null' ? `${anon ? '???' : 'Null'} says: ${text}` : text,
    more = pipSay?.for === S && pipSay.at === t && who === 'pip' && pipSay.who === 'pip'; // two lines at once are one bubble
  pipSay = {
    for: S,
    who,
    text: more ? pipSay.text + ' ' + text : line,
    at: t,
    x: S.x,
    y: S.y,
    side: pipSay?.side,
    key: pipSay?.key,
  };
}
const pipBox = $('#pipsay'),
  pipText = pipBox.querySelector('span');
let pipShown = '';
function pipShut() {
  pipSay = null;
  pipSpeech();
}
pipBox.querySelector('button').onclick = () => {
  pipShut();
  if (mode === 'play') cv.focus({ preventScroll: true });
};
const hits = (a, b) => a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1];
/* the places on the screen that the bubble must leave free: [x, y, w, h] */
function pipKeepClear() {
  const L = [];
  for (const q of ['#job', '#chat', '#use', '#meter', '#away']) {
    const b = $(q).getBoundingClientRect();
    if (b.width) L.push([b.left, b.top, b.width, b.height]);
  }
  if (hint?.box) L.push(hint.box);
  if (guideBox) L.push(guideBox);
  const thing = (id) => {
    const s = STUFF[id];
    if (!s) return;
    const w = (s.hw || 36) + (s.wide || 0),
      [x, y] = toScreen(s.x - w, s.y - (TALL[id] || 0));
    L.push([x, y, w * 2 * sc, (TALL[id] || 0) * sc]);
  };
  if (near) thing(near);
  const id = mission().guide?.();
  if (typeof id === 'string') thing(id);
  else if (id?.x !== undefined) {
    const [x, y] = toScreen(id.x, id.y);
    L.push([x - 40, y - 60, 80, 80]);
  }
  const [px, py] = toScreen(S.x, S.y);
  L.push([px - 11 * sc, py - 30 * sc, 22 * sc, 34 * sc]); // the player, who is about 28 units tall
  return L.map(([x, y, w, h]) => [x - PIP_PAD, y - PIP_PAD, w + 2 * PIP_PAD, h + 2 * PIP_PAD]);
}
function pipSpeech() {
  if (pipSay && (!S || pipSay.for !== S)) pipSay = null;
  if (pipSay && mode === 'play' && Math.hypot(S.x - pipSay.x, S.y - pipSay.y) > PIP_RADIUS) pipSay = null; // walked away from it
  const on = !!pipSay && mode === 'play' && !$('#hud').hidden;
  if (!on) {
    if (!pipBox.hidden) {
      if (document.activeElement && pipBox.contains(document.activeElement) && mode === 'play')
        cv.focus({ preventScroll: true });
      pipBox.hidden = true;
    }
    return;
  }
  pipBox.hidden = false;
  if (pipShown !== pipSay.text) {
    pipShown = pipSay.text;
    pipText.textContent = pipSay.text;
    pipBox.classList.toggle('null', pipSay.who === 'null' && !pipSay.text.startsWith('???'));
  }
  const w = pipBox.offsetWidth,
    h = pipBox.offsetHeight,
    [qx, qy] = toScreen(pet.x, pet.y),
    r = 12 * sc + 14, // Pip's own size, and a gap
    clamp = (x, y) => [Math.max(8, Math.min(vw - w - 8, x)), Math.max(8, Math.min(vh - h - 8, y))],
    // beside Pip first, then slid along that side, then a step further out each time, until it is clear of everything
    spots = [];
  for (const far of [0, 1, 2, 3, 4, 5, 6])
    for (const slide of [0, -0.55, 0.55])
      for (const side of ['above', 'left', 'right', 'below']) {
        const up = side === 'above' || side === 'below',
          gap = r + far * 28,
          [x, y] = up
            ? clamp(qx - w / 2 + slide * w, qy + (side === 'above' ? -gap - h : gap))
            : clamp(qx + (side === 'left' ? -gap - w : gap), qy - h / 2 + slide * h);
        spots.push({ key: side + slide + far, side, x, y });
      }
  const keep = spots.findIndex((p) => p.key === pipSay.key);
  if (keep > 0) spots.unshift(...spots.splice(keep, 1)); // the one it had, so that it does not jump about
  const avoid = pipKeepClear(),
    cost = (p) => {
      const b = [p.x, p.y, w, h];
      let c = Math.hypot(p.x + w / 2 - qx, p.y + h / 2 - qy) / 1e4; // nearer Pip is better, when nothing is clear
      for (const a of avoid)
        if (hits(a, b))
          c += Math.min(w, a[0] + a[2] - p.x, p.x + w - a[0]) * Math.min(h, a[1] + a[3] - p.y, p.y + h - a[1]) + 1;
      return c;
    },
    pick = spots.find((p) => cost(p) < 1) || spots.reduce((a, p) => (cost(p) < cost(a) ? p : a)), // the first that covers nothing
    { side, x, y } = pick;
  pipSay.key = pick.key;
  pipSay.side = side;
  pipBox.style.left = Math.round(x) + 'px';
  pipBox.style.top = Math.round(y) + 'px';
  pipBox.dataset.side = side;
  pipBox.style.setProperty(
    '--tail',
    Math.round(
      side === 'above' || side === 'below'
        ? Math.max(20, Math.min(w - 20, qx - x))
        : Math.max(20, Math.min(h - 20, qy - y)),
    ) + 'px',
  );
}
