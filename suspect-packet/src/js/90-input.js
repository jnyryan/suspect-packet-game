/* ---------- input ---------- */
const K = (e) => (e.key.length === 1 ? e.key.toLowerCase() : e.key);
addEventListener('keydown', (e) => {
  const k = K(e),
    typing = e.target.tagName === 'INPUT';
  if (!shade.hidden && canClose && !e.repeat && (k === 'Escape' || (k === 'e' && !typing))) {
    e.preventDefault();
    shut();
    return;
  }
  if (typing) return;
  if (mail && !e.repeat) skipMail();
  if (mode !== 'play') return;
  if (k.startsWith('Arrow') || k === ' ') e.preventDefault();
  keys[k] = 1;
  if ((k === 'e' || k === ' ' || (k === 'Enter' && e.target.tagName !== 'BUTTON')) && near && !e.repeat) {
    e.preventDefault();
    use(near);
  }
  if (k === 'n' && !e.repeat) fold();
});
addEventListener('keyup', (e) => {
  delete keys[K(e)];
});
// the game sits in a frame: after a click elsewhere it must ask for the keyboard back
function wake() {
  window.focus();
  cv.focus({ preventScroll: true });
}
const away = () => {
  $('#away').hidden = document.hasFocus();
};
addEventListener('blur', () => {
  keys = {};
  away();
});
addEventListener('focus', away);
const world = (e) => ({ x: (e.clientX - vw / 2) / sc + cam.x, y: (e.clientY - vh / 2) / sc + cam.y });
let lastGo = 0;
function aim(e, first) {
  const p = world(e);
  goal = null;
  if (first) {
    let bd = 1e9;
    for (const id in STUFF) {
      const s = STUFF[id],
        w = (s.hw || 36) + 16;
      if (Math.abs(p.x - s.x) < w && p.y < s.y + 22 && p.y > s.y - TALL[id] - 24) {
        const d = Math.abs(p.x - s.x) + Math.abs(p.y - s.y + 40) * 0.5;
        if (d < bd) {
          bd = d;
          goal = id;
        }
      }
    }
    if (goal) {
      const s = STUFF[goal],
        d = Math.hypot(Math.max(0, Math.abs(s.x - S.x) - (s.wide || 0)), s.y + (s.ay || 30) - S.y);
      if (goal === near && d < 110) {
        const a = goal;
        goal = null;
        path_ = [];
        tapped = performance.now();
        use(a);
        return;
      }
      path_ =
        s.kind === 'bot'
          ? route(s.x + (S.x < s.x ? -66 : 66), s.y + 6)
          : goal === 'table'
            ? route(s.x, s.y + 44)
            : route(s.wide ? Math.max(s.x - s.wide, Math.min(s.x + s.wide, S.x)) : s.x, s.y + (s.ay || 36));
      return;
    }
  }
  path_ = route(p.x, p.y);
}
cv.addEventListener('pointerdown', (e) => {
  if (mode === 'float' && F.a > 1.5) {
    floatEnd();
    return;
  }
  wake();
  if (mail) skipMail();
  if (mode !== 'play') return;
  held = e.pointerId;
  try {
    cv.setPointerCapture(e.pointerId);
  } catch (_) {}
  aim(e, true);
});
cv.addEventListener('pointermove', (e) => {
  if (mode !== 'play' || held !== e.pointerId || goal || performance.now() - lastGo < 130) return;
  lastGo = performance.now();
  aim(e, false);
});
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => (held = null));
$('#use').onclick = () => near && use(near);
$('#bMenu').onclick = () => mode === 'play' && menu();
addEventListener('resize', size);
