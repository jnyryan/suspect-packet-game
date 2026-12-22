/* ---------- Explore: walk round one of the three ships, with no mission, nothing wrong and nothing to win. `free` keeps it off the
   mission list and out of the progress. The start page and the ship page start it with tour(place) ---------- */
{
  const TOURS = {
      shuttle: {
        name: 'the shuttle',
        at: { x: 2820, y: 1165, dir: 1 },
        host: 'spool',
        places: { spool: [3220, 1222] },
      },
      cargo: {
        name: 'the cargo ship',
        at: { x: CX + 452, y: 670, dir: 1 },
        host: 'beacon',
        places: {
          beacon: [CX + 1370, 640],
          spool: [CX + 1250, 610],
          crumb: [CX + 900, 560],
        },
      },
      ship: { name: 'the Star Cruiser', at: {}, host: 'juno' },
    },
    where = () => TOURS[S?.where] || TOURS.ship,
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
    things: () => (S?.where === 'shuttle' ? BAY.things() : {}), // the shuttle is in its hangar here too
    state: () => ({ where: touring, ...TOURS[touring].at }),
    mark: () => false,
    /* the shuttle's things and the cargo ship's autopilot belong to the missions that are about them. Here they just say what they are */
    use(id) {
      if (S.where === 'shuttle' && BAY.use(id)) return true;
      const lamp = (on) =>
        `<i class="lamp${on ? ' on' : ''}" role="img" aria-label="Link light ${on ? 'on' : 'off'}"></i>`;
      if (S.where === 'shuttle') {
        const said = {
          hatch: 'That door goes outside. We are staying in here.',
          pilot: 'The helm, with the pilot computer built in. It flies us, and messages from far away arrive on it.',
          cargo: 'The cargo computer. It knows what we are carrying.',
          desk: 'Your tech workstation. Your laptop goes here when there is a job on.',
        }[id];
        if (said) talk('spool', said);
        else if (id === 'box') {
          const { lit } = boxLinks();
          show(
            `${head('The gateway')}<dl class="facts"><dt>On board</dt><dd>${['pilot', 'cargo', 'laptop'].map((k) => lamp(lit[k])).join('')}</dd><dt>Outside</dt><dd>${lamp(lit.line)}</dd></dl><p class="tip">The gateway joins everything on board, and joins the shuttle to the outside too.</p>${more('It does every job: four sockets are for the shuttle’s own computers, and the one by itself is for the line from outside.')}${OK()}`,
          );
          gearPic('box', 0.62, 58);
          $('#ok').onclick = shut;
        } else return false;
        return true;
      }
      if (S.where === 'cargo' && id === 'autopilot') {
        show(
          `${head('Autopilot')}<dl class="facts"><dt>Status</dt><dd>Ready</dd></dl><p class="tip">It flies the ship when nobody is at the helm.</p>${OK()}`,
        );
        gearPic('autopilot', 0.8, 48);
        $('#ok').onclick = shut;
        return true;
      }
      return false;
    },
    open() {
      opening({
        speaker: where().host,
        tag: 'Explore',
        say: 'Go anywhere and try everything.',
        name: this.name,
        problem: 'Nothing is broken, and nobody is in a hurry.',
        mission: 'Walk round and look at everything.',
        extra:
          S.where === 'ship'
            ? '<li><b>Follow a cable:</b> stand next to a device and its cable lights up. A little wave sign means it is on the Wi-Fi.</li>'
            : '',
        ok: 'Look round',
      });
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
              spool: 'Two boxes here, not one. Follow each cable and see where it goes.',
              crumb: 'Nothing is broken and it was not me. Both of those are true today.',
            }
          : {
              juno: 'No orders today. Have a look round. The bridge is at the front, and the cargo bay is downstairs.',
              spool: 'See the orange box? Nearly every cable on the ship ends there. Pick a colour and follow it!',
              ledger: 'I keep count of everything on this ship. Today that includes you.',
              latch: 'You may look at anything. I will be looking at you.',
              beacon: 'Look for the little wave sign. It means no cable: messages go through the air.',
              crumb: 'Nothing is broken and it was not me. Both of those are true today.',
              core: `Welcome, ${me().name}. There is no mission today. Ask me anything you like.`,
            },
  };
}
