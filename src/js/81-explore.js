/* ---------- Explore: walk round one of the three ships, with no mission, nothing wrong and nothing to win. `free` keeps it off the
   mission list and out of the progress. The start page and the ship page start it with tour(place) ---------- */
{
  const SHIPS = {
      shuttle: {
        name: 'the shuttle',
        at: { x: 2790, y: 1150, dir: 1 },
        host: 'spool',
        places: { spool: [2722, 1046] },
      },
      cargo: {
        name: 'the cargo ship',
        at: { x: CX + 452, y: 670, dir: 1 },
        host: 'beacon',
        places: {
          beacon: [CX + 1370, 640],
          spool: [CX + 1250, 610],
          crumb: [CX + 900, 560],
          ledger: [CX + 700, 590],
        },
      },
      ship: { name: 'the Star Cruiser', at: {}, host: 'juno' },
    },
    where = () => SHIPS[S?.where] || SHIPS.ship,
    /* what there is to try: the place's own things and who is on board, or everything on the big ship but Juno's table */
    sights = () =>
      S.where === 'ship' || !S.where
        ? Object.keys(STUFF).filter((id) => id !== 'breaker' && id !== 'table')
        : [...Object.keys(here.things || {}), ...Object.keys(where().places)];
  MISSIONS.explore = {
    get name() {
      return 'Explore ' + where().name;
    },
    free: true,
    night: 0.1,
    get place() {
      return S?.where === 'ship' ? undefined : S?.where;
    },
    get places() {
      return where().places;
    },
    state: () => ({ where: touring, ...SHIPS[touring].at }),
    mark: () => false,
    open() {
      show(
        `${head(this.name)}<p>Nothing is broken and nobody is in a hurry. Go anywhere and try everything.</p><ul class="clues">${CONTROLS}${S.where === 'ship' ? '<li><b>Follow a cable:</b> stand next to a device and its cable lights up. A little wave sign means it is on the Wi-Fi.</li>' : ''}</ul>${OK('Look round')}`,
        { play: 1 },
      );
      botIcon($('#pic'), where().host);
      $('#ok').onclick = shut;
    },
    todo() {
      const all = sights(),
        n = all.filter((id) => S.seen[id]).length;
      return [[n === all.length, `Things you have tried: ${n} of ${all.length}`]];
    },
    crew: () =>
      S.where === 'shuttle'
        ? {
            spool:
              'Our little shuttle. One box joins everything on board, and the line to the outside comes in at the back of it.',
          }
        : S.where === 'cargo'
          ? {
              beacon: 'My ship. Not fast, not pretty, but she flies. Have a look round.',
              spool: both(
                'Two boxes here, not one. Follow each cable and see where it goes.',
                'A separate modem and router on this ship. Follow each cable from the router to its device.',
              ),
              crumb: 'Nothing is broken and it was not me. Both of those are true today.',
              ledger: 'Five killbots, four crates, one of you. All counted.',
            }
          : {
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
            },
  };
}
