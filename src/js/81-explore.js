/* ---------- Explore the ship: no mission, nothing wrong, nothing to win. `free` keeps it off the mission list and out of the
   progress, and it is started by its own button on the title screen ---------- */
{
  const sights = () => Object.keys(STUFF).filter((id) => id !== 'breaker' && id !== 'table'); // the table is Juno's
  MISSIONS.explore = {
    name: 'Explore the ship',
    free: true,
    night: 0.1,
    state: () => ({}),
    mark: () => false,
    open() {
      show(
        `${head('Explore the ship')}<p>Nothing is broken and nobody is in a hurry. Go anywhere and try everything.</p><ul class="clues">${CONTROLS}<li><b>Follow a cable:</b> stand next to a device and its cable lights up. A little wave sign means it is on the Wi-Fi.</li></ul>${OK('Look round')}`,
        { play: 1 },
      );
      botIcon($('#pic'), 'juno');
      $('#ok').onclick = shut;
    },
    todo() {
      const all = sights(),
        n = all.filter((id) => S.seen[id]).length;
      return [[n === all.length, `Things you have tried: ${n} of ${all.length}`]];
    },
    crew: () => ({
      juno: 'No orders today. Have a look round. The bridge is at the front, and the cargo bay is downstairs.',
      spool: both(
        'See the orange box? Nearly every cable on the ship ends there. Pick a colour and follow it!',
        'Every cable ends at the switch. Pick a colour and follow it to its device. Some things have none: they use the Wi-Fi.',
      ),
      ledger: 'I keep count of everything on this ship. Today that includes you.',
      latch: 'You may look at anything. I will be looking at you.',
      beacon: both(
        'Look for the little wave sign. It means no cable: messages go through the air.',
        'The wave sign marks what is on the Wi-Fi. It all goes by radio to one access point, down in the cargo bay.',
      ),
      crumb: 'Nothing is broken and it was not me. Both of those are true today.',
      core: `Welcome, ${me().name}. There is no mission today. Ask me anything you like.`,
    }),
  };
}
