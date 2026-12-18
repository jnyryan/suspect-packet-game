/* ---------- Explore: walk round one of the three ships, with no mission, nothing wrong and nothing to win. `free` keeps it off the
   mission list and out of the progress. The start page and the ship page start it with tour(place) ---------- */
{
  const SHIPS = {
      shuttle: {
        name: 'the shuttle',
        at: { x: 2790, y: 1150, dir: 1 },
        host: 'spool',
        places: { spool: [3086, 1112] },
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
    /* the shuttle's things and the cargo ship's autopilot belong to the missions that are about them. Here they just say what they are */
    use(id) {
      const lamp = (on) =>
        `<i class="lamp${on ? ' on' : ''}" role="img" aria-label="Link light ${on ? 'on' : 'off'}"></i>`;
      if (S.where === 'shuttle') {
        const said = {
          hatch: 'That door goes outside. We are staying in here.',
          pilot: 'The pilot computer. It flies us, and messages from far away arrive on it.',
          cargo: 'The cargo computer. It knows what we are carrying.',
          desk: 'Your table. Your laptop goes here when there is a job on.',
        }[id];
        if (said) talk('spool', said);
        else if (id === 'box') {
          const { lit } = boxLinks();
          show(
            `${head('The gateway')}<dl class="facts"><dt>LAN</dt><dd>${['pilot', 'cargo', 'laptop'].map((k) => lamp(lit[k])).join('')}</dd><dt>WAN</dt><dd>${lamp(lit.line)}</dd></dl><p class="tip">${both(
              'The gateway joins everything on board, and joins the shuttle to the outside too.',
              'The gateway does every job: the LAN sockets for the shuttle’s own computers, and one WAN socket for the line from outside.',
            )}</p>${OK()}`,
          );
          gearPic('box', 0.62, 58);
          $('#ok').onclick = shut;
        } else return false;
        return true;
      }
      if (S.where === 'cargo' && id === 'autopilot') {
        show(
          `${head('Autopilot')}<dl class="facts"><dt>Status</dt><dd>Ready</dd></dl><p class="tip">${both('It flies the ship when nobody is at the helm.', 'It flies the ship when nobody is at the helm. Nothing is wrong with it today.')}</p>${OK()}`,
        );
        gearPic('autopilot', 0.8, 48);
        $('#ok').onclick = shut;
        return true;
      }
      return false;
    },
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
              'Our little shuttle. The gateway joins everything on board, and the line to the outside comes in at the back of it.',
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
