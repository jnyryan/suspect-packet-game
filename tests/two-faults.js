/* A mystery for the checks only: two things are broken, each takes two clues to prove, and there is no Null. See loose-cable.js */
GEAR.kettle = GEAR.fridge; // a suspect that is not a thing on the ship
MISSIONS.faults = {
  name: 'Two Faults',
  line: 'Two things at once.',
  state: () => ({ off: { tv: 1, fridge: 1 }, c: { ...healthy(), culprit: ['tv', 'kettle'] } }),
  open() {
    show(`${head('Two at once')}<ul class="clues">${CONTROLS}</ul>${START('Start')}`, { play: 1 });
    botIcon($('#pic'), 'juno');
    $('#ok').onclick = shut;
  },
  remind: ['router', 'wifi'],
  todo: () => [[!culprits().length, `Find what is broken (${(S.cured || []).length} of 2)`]],
  use(id) {
    if (id === 'spool') ['tv-a', 'tv-b', 'kettle-a', 'kettle-b', 'none'].forEach(learn);
    return false;
  },
  clue: (id) => (id === 'none' ? '' : `Clue ${id}`),
  hints: () => ['First hint', 'Second hint', 'Third hint'],
  debrief: {
    ask: 'What is broken?',
    names: { kettle: 'old kettle' },
    suspects: ['tv', 'router', 'kettle', 'laptop'],
    need: () => [],
    problem: () => 'Two things at once.',
    alibi: () => 'Not me.',
    weak: (p, d) => (p.every((c) => c.startsWith(d)) ? '' : 'Those are not both about it.'),
    solved: (d) => `It was the ${d}.`,
    fix(d) {
      delete S.off[d === 'tv' ? 'tv' : 'fridge'];
      if (!cured()) return finish('tv', 'fridge');
      list();
      canClose = true;
      shut();
    },
  },
  card: () => ({ badge: 'Both found', learned: 'One thing at a time.', last: 'two of them.' }),
};
