/* ---------- drawing helpers ---------- */
const cache = {},
  path = (d) => cache[d] || (cache[d] = new Path2D(d));
function P(g, d, fill, lw = 4, stroke = INK) {
  const p = path(d);
  if (fill) {
    g.fillStyle = fill;
    g.fill(p);
  }
  if (lw) {
    g.lineWidth = lw;
    g.strokeStyle = stroke;
    g.stroke(p);
  }
}
function R(g, x, y, w, h, r, fill, lw = 4, stroke = INK) {
  r = Math.min(r, w / 2, h / 2);
  P(
    g,
    `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`,
    fill,
    lw,
    stroke,
  );
}
function C(g, x, y, r, fill, lw = 4, stroke = INK, ry = r) {
  g.beginPath();
  g.ellipse(x, y, r, ry, 0, 0, 7);
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (lw) {
    g.lineWidth = lw;
    g.strokeStyle = stroke;
    g.stroke();
  }
}
function T(g, s, x, y, size, fill = INK, font = 'Trebuchet MS') {
  g.font = `600 ${size}px "${font}","Segoe UI",system-ui,sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = fill;
  g.fillText(s, x, y);
}
function eye(g, x, y, r, t = 0) {
  const b = !still && t % 4.3 < 0.12;
  C(g, x, y, r, '#fff', 3, INK, b ? 1.5 : r);
  if (!b) C(g, x + r * 0.15, y + r * 0.1, r * 0.5, INK, 0);
}
