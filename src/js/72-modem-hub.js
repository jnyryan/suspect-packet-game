/* ---------- modem: where the ship's network (LAN) meets everything outside it (WAN) ---------- */
function modem() {
  const on = S.wan !== false,
    sides = taught('wan'),
    parcels = taught('packet') ? 'packets' : 'messages';
  show(
    `${head('Modem')}<dl class="facts">${fact('Inside the hull', 'LAN, the ship’s own network', 'wan')}${fact('Outside the hull', 'WAN, the link to everyone else', 'wan')}${fact('Link to Earth', on ? 'Online' : 'Unplugged')}</dl><p class="tip">The modem is a translator. It turns what comes in from the dish outside into ${parcels} a cable can carry, and back again. At home, the “dish” is a fibre, cable or phone line from the street.</p><div class="row">${btn('plug', on ? 'Unplug it and see what breaks' : 'Plug it back in')}</div>${OK()}`,
  );
  gearPic('modem', 1.05, 46);
  $('#ok').onclick = shut;
  $('#plug').onclick = () => {
    plugModem(!on);
    shut();
    if (on) {
      msg(
        'core',
        `Link to Earth is down. Every ${parcels.slice(0, -1)} from outside has stopped. Look at the cables: the ship’s own devices are still talking to each other. ${sides ? 'That is the LAN, and it does not need the internet.' : 'They do not need the internet for that.'}`,
      );
      if (hacked()) {
        msg('null', 'hey. i was using that.');
        msg(
          'juno',
          taught('virus')
            ? 'Unplugging will not help. Null’s virus is already on board. We still need to find what it changed.'
            : 'Unplugging will not undo anything. We still need to find what is wrong.',
        );
      }
    } else
      msg(
        'core',
        `Link to Earth restored. The blue ${parcels} coming in from the dish are ${sides ? 'WAN traffic' : 'from outside'}.`,
      );
  };
}
/* pull the modem's plug, or put it back. Nothing that came from outside is left on the cables */
function plugModem(on) {
  S.wan = on;
  packs = packs.filter((p) => !p.gate);
  on ? sfx.up() : sfx.down();
}
let hub = 0;
function hubMode() {
  shut();
  hub = t + 9;
  focus = { x: STUFF.plates.x, y: 100 };
  packs = [];
  mode = 'watch';
  msg(
    'spool',
    `Pretend it is an old hub. A hub cannot tell who a ${parcel(1)} is for, so it copies every one to every cable. Look at the mess!`,
  );
  setTimeout(
    () => {
      if (mode !== 'watch' || !S || S.fixed) return;
      focus = null;
      mode = 'play';
      packs = [];
      msg(
        'spool',
        `Back to being a switch. It reads who each ${parcel(1)} is for, and uses one cable only. Much tidier.`,
      );
    },
    still ? 5000 : 9000,
  );
}
