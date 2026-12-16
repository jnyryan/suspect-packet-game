/* ---------- modem: where the ship's network (LAN) meets everything outside it (WAN) ---------- */
function modem() {
  const on = S.wan !== false;
  show(
    `${head('Modem')}<dl class="facts"><dt>Inside the hull</dt><dd>LAN, the ship’s own network</dd><dt>Outside the hull</dt><dd>WAN, the link to everyone else</dd><dt>Link to Earth</dt><dd>${on ? 'Online' : 'Unplugged'}</dd>${pro() ? '<dt>Broadband</dt><dd>500 Mbps down, 50 Mbps up</dd>' : ''}</dl><p class="tip">The modem is a translator. It turns the signal from the dish outside into packets a cable can carry, and back again. ${pro() ? 'Broadband means the link is wide enough to carry a lot of data at once.' : 'At home, the “dish” is a fibre, cable or phone line from the street.'}</p><div class="row">${btn('plug', on ? 'Unplug it and see what breaks' : 'Plug it back in')}</div>${OK()}`,
  );
  gearPic('modem', 1.05, 46);
  $('#ok').onclick = shut;
  $('#plug').onclick = () => {
    S.wan = !on;
    packs = packs.filter((p) => !p.gate);
    shut();
    if (on) {
      sfx.down();
      msg(
        'core',
        'Link to Earth is down. Every packet from outside has stopped. Look at the cables: the ship’s own devices are still talking to each other. That is the LAN, and it does not need the internet.',
      );
      if (hacked()) {
        msg('null', 'hey. i was using that.');
        msg(
          'juno',
          'Unplugging keeps Null out, but it does not undo what Null already changed. We still need to find it.',
        );
      }
    } else {
      sfx.up();
      msg('core', 'Link to Earth restored. The blue packets coming in from the dish are WAN traffic.');
    }
  };
}
let hub = 0;
function hubMode() {
  shut();
  hub = t + 9;
  focus = { x: 1060, y: 330 };
  packs = [];
  mode = 'watch';
  msg(
    'spool',
    'Pretend it is an old hub. A hub can’t read addresses, so it copies every packet to every cable. Look at the mess!',
  );
  setTimeout(
    () => {
      if (mode !== 'watch' || !S || S.fixed) return;
      focus = null;
      mode = 'play';
      packs = [];
      msg('spool', 'Back to being a switch. It reads the address and uses one cable only. Much less noise.');
    },
    still ? 5000 : 9000,
  );
}
