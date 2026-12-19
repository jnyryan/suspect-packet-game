/* ---------- HUD ---------- */
const ready = () => !!S && !!mission().debrief && !out() && !mission().debrief.need().length,
  judge = () => mission().judge || 'juno'; // who hears the evidence: Juno, at the ops table, unless the mission says otherwise
/* the red ! over a device the player has not looked at yet. The crew get none, or the ship is full of them. A mission can point at fewer things with mark(id) */
const todoMark = (id) => {
  const m = mission();
  return m.mark ? m.mark(id) : !m.guide && !S.seen[id] && !['spot', 'bot'].includes(STUFF[id].kind);
};
function list() {
  const li = (d, s, c = '') => `<li class="${d ? 'done' : c}">${s}</li>`,
    all = mission().todo(),
    now = all.findIndex(([done]) => !done),
    tight = here.view && vh < 500, // on a phone held sideways, a long list would cover what it is about
    from = tight ? now : 0;
  $('#list').innerHTML =
    (out() ? li(0, 'Restore power: breaker, in engineering at the back', 'hot') : '') +
    ((mission().guide || tight) && now >= 0 ? all.slice(from, now + 1) : all)
      .map(([done, text]) => li(done, text))
      .join(''); // a guided mission shows one step at a time
  paintChat();
  $('#clock').textContent = save.timer ? mmss(S.time) : '';
}
function useBtn() {
  const b = $('#use');
  b.hidden = !near;
  if (near) {
    const s = STUFF[near];
    b.textContent =
      mission().action?.(near) ||
      (judge() !== 'juno' && near === judge() && ready() && 'Call debrief') ||
      here.action?.(near) ||
      (!taught(near)
        ? 'Inspect'
        : s.kind === 'bot'
          ? 'Talk to ' + s.name.replace('Commander ', '')
          : near === 'table'
            ? ready()
              ? 'Call debrief'
              : 'Ops table'
            : near === 'breaker'
              ? 'Restore power'
              : near === 'scanner'
                ? 'Use terminal'
                : near === 'plates'
                  ? 'Use the switch'
                  : near === 'modem'
                    ? 'Check the modem'
                    : near === 'book'
                      ? 'Read lease log'
                      : near === 'core'
                        ? 'Talk to Vega'
                        : near === 'helm'
                          ? 'Fly the ship'
                          : near === 'chair'
                            ? 'Sit down'
                            : near === 'airlock'
                              ? 'Open airlock'
                              : near === 'dock'
                                ? 'Check the dock'
                                : 'Inspect ' + s.name);
  }
}
const NULL = `<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="25" fill="#1d0f17" stroke="#ff4f8b" stroke-width="4"/><path d="M14 25l12 4M46 25l-12 4M17 38q13 12 26 0M53 7L7 53" fill="none" stroke="#ff4f8b" stroke-width="4" stroke-linecap="round"/></svg>`;
const taunt = (s) => {
  sfx.glitch();
  msg('null', s);
};
