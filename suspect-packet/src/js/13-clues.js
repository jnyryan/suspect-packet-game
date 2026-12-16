/* ---------- intel ---------- */
function clueText(id) {
  const c = S.c,
    n = dupe();
  if (id === 'scan') return `Terminal: arp-scan shows two devices answering to ${ip(n)}.`;
  if (id === 'plates') return `Switch: ${The(c.victim)} and ${The(c.culprit)} both grab packets sent to .${n}.`;
  if (id === 'book')
    return `Lease log: the router gave .${n} to ${The(c.victim)}. ${cap(The(c.culprit))} is not in the log.`;
  if (id === 'router') return 'Router: lights normal, cables secure, other devices work through it.';
  if (id === 'joined') return `Latch: ${The(others()[0])} only joined the ship last night.`;
  const d = id.slice(2);
  return `${cap(DEV[d].name)}: ${ip(c.addr[d])}, ${d === c.culprit ? 'set by hand' : 'given by the router'}.`;
}
function learn(id) {
  if (S.clues.includes(id)) return false;
  S.clues.push(id);
  sfx.clue();
  msg('pip', clueText(id), 1);
  list();
  return true;
}
function proof(p) {
  const cu = 'd:' + S.c.culprit,
    shared = p.some((x) => x === 'scan' || x === 'plates'),
    who = p.some((x) => x === 'book' || x === cu);
  if ((shared && who) || (p.includes(cu) && (p.includes('book') || p.includes('d:' + S.c.victim)))) return 'good';
  return shared ? 'noWho' : who ? 'noShare' : 'none';
}
