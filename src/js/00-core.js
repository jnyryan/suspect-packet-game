const $ = (s) => document.querySelector(s),
  INK = '#0c1210',
  still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd = (n) => Math.floor(Math.random() * n),
  pick = (a) => a[rnd(a.length)],
  mix = (a) => {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) {
      const j = rnd(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';'),
  cap = (s) => s[0].toUpperCase() + s.slice(1),
  mmss = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
