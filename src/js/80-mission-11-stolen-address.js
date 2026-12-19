/* ---------- mission: Stolen Address. One device was given another one's address by hand ---------- */
{
  const CRY = {
    tv: 'The wall screen keeps losing the star map. We are flying half blind.',
    console: 'The games console keeps dropping out. The night shift is not happy.',
    laptop: 'The field laptop connects, drops, then connects again. We need it.',
    fridge: 'The smart fridge keeps going offline. Yes, the fridge. Nobody is safe.',
  };
  function newCase(first) {
    const [culprit, victim] = first ? ['console', 'tv'] : mix(IDS),
      pool = first ? [20, 11, 12, 13, 14, 21] : mix(Array.from({ length: 20 }, (_, i) => i + 10)).slice(0, 6),
      addr = {};
    let i = 1;
    addr[victim] = addr[culprit] = pool[0];
    for (const d of IDS) if (addr[d] === undefined) addr[d] = pool[i++];
    return { culprit, victim, addr, street: pool.slice().sort((a, b) => a - b) };
  }
  function fix() {
    const c = S.c,
      n = dupe(),
      o = others(),
      spare = c.street.find((x) => !answers(x).length),
      opts = mix([n, c.addr[o[0]], spare, 1, ...(pro() ? [300] : [])]);
    show(
      `${head(`Lock Null out of the ${nm(c.culprit)}`)}<p>Give it an address nobody else is using.</p><div class="row">${opts.map((x) => `<button class="num" data-f="${x}">${ip(x)}</button>`).join('')}</div><p class="tip" id="log" aria-live="polite">Pick carefully. A taken address just moves the problem.</p>${READ()}`,
      { close: false },
    );
    devIcon($('#pic'), c.culprit, 'null');
    panel.querySelectorAll('[data-f]').forEach(
      (b) =>
        (b.onclick = () => {
          const x = +b.dataset.f,
            l = $('#log');
          if (x === spare) {
            c.addr[c.culprit] = x;
            finish(c.victim, c.culprit);
          } else {
            sfx.no();
            l.classList.add('bad');
            l.textContent =
              x === 1
                ? 'That is the router’s own address.'
                : x === 300
                  ? 'Invalid. No part of an address goes above 255.'
                  : x === n
                    ? 'That is the stolen address.'
                    : `${cap(The(o[0]))} is already using that one.`;
          }
        }),
    );
  }
  MISSIONS[STOLEN] = {
    name: 'Stolen Address',
    level: 11,
    line: 'Two devices keep dropping out.',
    words: ['IP conflict'],
    remind: ['address', 'packet', 'switch', 'ping', 'arp', 'lease', 'hand', 'mac'],
    cmds: ['arp-scan', 'ping', 'flag', 'help'], // flag is made up for this mission, and is in no other
    hacked: true,
    state: () => ({
      c: newCase(save.slots.every((s) => !record(s, STOLEN).plays)), // the first ever case is always the same
      tasks: { scan: false, plates: false },
    }),
    open() {
      sfx.alarm();
      show(
        `${head('Network under attack')}<p class="tip">“${CRY[S.c.victim]} This is Null’s work. Find out what was changed.”</p><ul class="clues">${CONTROLS}<li><b>Solve it:</b> use the terminal and the switch, then call the debrief. Everything you find is saved in the Intel chat for you.</li></ul>${START('Move out')}`,
        { play: 1 },
      );
      botIcon($('#pic'), 'juno');
      after = () => taunt('knock knock. i borrowed an address. good luck finding it :)');
      $('#ok').onclick = shut;
    },
    todo() {
      const n = IDS.filter((d) => S.seen[d]).length;
      return [
        [n === 4, `Inspect the devices (${n} of 4)`],
        [S.tasks.scan, 'Flag the bad address on the terminal'],
        [S.tasks.plates, 'Sort the packets at the switch'],
        [S.fixed, 'Call the debrief'],
      ];
    },
    use(id) {
      if (id === 'latch' && pro()) learn('joined');
      if (id !== 'plates') return false;
      board();
      return true;
    },
    taskDone() {
      if (S.power === 'on') after = () => blackout('getting warm. let me get the lights for you :)');
    },
    crew: () => ({
      juno: 'Null got into one of our devices and changed a setting. Find which one. Then meet me at the ops table with two pieces of intel.',
      spool: 'Every cable is solid and every link light is on. So it is not the hardware. Somebody changed something.',
      ledger: 'A ledger is a book of records, and mine is never wrong. One device, one address. Check the lease log.',
      latch: pro()
        ? `${cap(The(others()[0]))} joined the network last night. New arrival, same night as the attack. I would lock it up now.`
        : 'I trust nobody. Neither should you. Somebody set an address by hand on this ship.',
      beacon:
        'Get on the terminal in the barracks and type arp-scan. Every device has to answer. If two answer to one address, you have found your problem.',
      crumb: 'I defuse bombs for a living and everyone still thinks I broke the router. I bumped it ONCE.',
    }),
    about(id) {
      if (id === 'core')
        return {
          status:
            'The bridge, the cargo bay and the terminal are all healthy. The trouble is in one of four devices: the wall screen, the games console, the field laptop or the smart fridge.',
        };
      if (id === 'router') return { tip: `Watch the packets marked ${dupe()}. Do they always go to the same place?` };
      if (id === 'scanner')
        return {
          tip: S.tasks.scan
            ? 'Address flagged. It is in the Intel chat. Leave the terminal when you are ready.'
            : pro()
              ? 'Find the address with a problem and flag it. Press Tab to complete a command.'
              : S.arp
                ? 'One address shows up twice. Use flag with that address.'
                : 'Start with arp-scan. It makes every device on the network answer.',
        };
      return {
        status: id === S.c.victim ? 'Keeps dropping out' : id === S.c.culprit && 'Cuts out now and then too',
        tip: pro() && 'No two devices on one network should have the same IP address. Compare this with the others.',
      };
    },
    clue(id) {
      const c = S.c,
        n = dupe();
      if (id === 'scan') return `Terminal: arp-scan shows two devices answering to ${ip(n)}.`;
      if (id === 'plates') return `Switch: ${The(c.victim)} and ${The(c.culprit)} both grab packets sent to .${n}.`;
      if (id === 'book')
        return `Lease log: the router gave .${n} to ${The(c.victim)}. ${cap(The(c.culprit))} is not in the log.`;
      if (id === 'router') return 'Router: lights normal, cables secure, other devices work through it.';
      if (id === 'joined') return `Latch: ${The(others()[0])} only joined the ship last night.`;
      const d = id.slice(2);
      return `${cap(DEV[d].name)}: ${ip(c.addr[d])}, ${byHand(d) ? 'set by hand' : 'given by the router'}.`;
    },
    hints: () => [
      'Two devices are cutting out, not one. Compare their addresses.',
      `The lease log says who .${dupe()} belongs to. Who is using it without being in the log?`,
    ],
    debrief: {
      ask: 'Which device did Null hijack?',
      suspects: [...IDS, 'router'],
      need: () =>
        [
          !S.tasks.scan && 'flag the bad address on the terminal in the barracks',
          !S.tasks.plates && 'sort the packets at the switch in the server bay',
        ].filter(Boolean),
      problem: () => CRY[S.c.victim],
      alibi(d) {
        const [a, b] = others();
        if (d === 'router')
          return `${cap(The(a))} and ${The(b)} run through me all day with no trouble. Check my lights.`;
        if (d === S.c.victim) return `.${dupe()} is MY address. The router gave it to me. Read the lease log.`;
        return `I’m the only one on .${S.c.addr[d]}. Scan me. I’m clean.`;
      },
      // proof is one clue that the address is shared and one that shows who took it
      weak(p) {
        const cu = 'd:' + S.c.culprit,
          shared = p.some((x) => x === 'scan' || x === 'plates'),
          who = p.some((x) => x === 'book' || x === cu);
        if ((shared && who) || (p.includes(cu) && (p.includes('book') || p.includes('d:' + S.c.victim)))) return '';
        if (shared) return 'That proves two devices share an address. Now show me which one stole it.';
        if (who) return 'That tells me how it got its address. Now show me the address is causing trouble.';
        return 'Those two don’t connect. Try another pair.';
      },
      solved: () =>
        `Null typed .${dupe()} into ${The(S.c.culprit)} by hand. That address already belonged to ${The(S.c.victim)}, so packets went to either one and both kept dropping out.`,
      fix,
    },
    card: () => ({
      badge: 'Network secured',
      learned: `<b>What you just fixed:</b> an IP address conflict. ${pro() ? 'Two devices on one network held the same address, so replies could go to either. Engineers avoid it by letting the router assign addresses with DHCP, or by keeping manual ones out of the range it uses.' : 'Every device needs its own IP address. When two share one, packets go to the wrong place and both cut out.'}`,
      home: 'With a parent, look at the Wi-Fi settings on a phone or laptop. Is its address automatic, or set by hand?',
    }),
  };
}
