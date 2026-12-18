/* A tiny mission for the checks only. tests/run.py adds it to a copy of the game, so it never ships. */
MISSIONS.loose = {
  name: 'Loose Cable',
  line: 'Something on the ship is unplugged.',
  state: () => ({ x: 1274, y: 1395, off: { fridge: 1 } }),
  open() {
    show(`${head('Welcome')}<ul class="clues">${CONTROLS}</ul>${OK('Start')}`, { play: 1 });
    botIcon($('#pic'), 'juno');
    $('#ok').onclick = shut;
  },
  todo: () => [[linked('fridge'), 'Plug in the smart fridge']],
  mark: (id) => id === 'fridge' && !linked('fridge'),
  step: () => (S.steps = (S.steps || 0) + 1),
  crew: () => ({ juno: 'The smart fridge is unplugged.' }),
  use(id) {
    if (id !== 'fridge') return false;
    show(
      `${head('Smart fridge')}<p>Its cable is on the floor.</p><div class="row">${btn('fit', 'Plug it in')}</div>${OK()}`,
    );
    devIcon($('#pic'), 'fridge');
    $('#ok').onclick = shut;
    $('#fit').onclick = () => {
      delete S.off.fridge;
      finish('fridge');
    };
    return true;
  },
  card: () => ({ badge: 'Cable connected', learned: 'A cable carries messages between devices.' }),
};
