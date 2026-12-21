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
}
function flash() {
  chat.classList.remove('new');
  void chat.offsetWidth;
  chat.classList.add('new');
}
/* the answer to anything that has not been taught yet */
function later() {
  const line = 'That is a job for another day.';
  if (S.chat[S.chat.length - 1]?.text === line) flash();
  else msg('pip', line);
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
