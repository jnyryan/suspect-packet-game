/* ---------- HUD ---------- */
const ready = () => S && S.tasks.scan && S.tasks.plates && !out();
function list() {
  const li = (d, s, c = '') => `<li class="${d ? 'done' : c}">${s}</li>`,
    n = IDS.filter((d) => S.seen[d]).length;
  $('#list').innerHTML =
    (out() ? li(0, 'Restore power: breaker, far left of the ops deck', 'hot') : '') +
    li(n === 4, `Inspect the devices (${n} of 4)`) +
    li(S.tasks.scan, 'Flag the bad address on the terminal') +
    li(S.tasks.plates, 'Sort the packets at the switch') +
    li(S.fixed, 'Call the debrief');
  paintChat();
  $('#clock').textContent = save.timer ? mmss(S.time) : '';
}
function useBtn() {
  const b = $('#use');
  b.hidden = !near;
  if (near) {
    const s = STUFF[near];
    b.textContent =
      s.kind === 'bot'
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
                            : 'Inspect ' + s.name;
  }
}
const NULL = `<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="25" fill="#1d0f17" stroke="#ff4f8b" stroke-width="4"/><path d="M14 25l12 4M46 25l-12 4M17 38q13 12 26 0M53 7L7 53" fill="none" stroke="#ff4f8b" stroke-width="4" stroke-linecap="round"/></svg>`;
const taunt = (s) => {
  sfx.glitch();
  msg('null', s);
};
