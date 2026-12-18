const EPS = 1e-6;

function onSeg(px, py, ax, ay, bx, by, cross) {
  return (
    Math.abs(cross) <= EPS * Math.max(1, Math.hypot(bx - ax, by - ay)) &&
    px >= Math.min(ax, bx) - EPS &&
    px <= Math.max(ax, bx) + EPS &&
    py >= Math.min(ay, by) - EPS &&
    py <= Math.max(ay, by) + EPS
  );
}

export function segHit([x1, y1], [x2, y2], [x3, y3], [x4, y4]) {
  const d1 = (x4 - x3) * (y1 - y3) - (y4 - y3) * (x1 - x3);
  const d2 = (x4 - x3) * (y2 - y3) - (y4 - y3) * (x2 - x3);
  const d3 = (x2 - x1) * (y3 - y1) - (y2 - y1) * (x3 - x1);
  const d4 = (x2 - x1) * (y4 - y1) - (y2 - y1) * (x4 - x1);
  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) return true;
  if (
    onSeg(x1, y1, x3, y3, x4, y4, d1) ||
    onSeg(x2, y2, x3, y3, x4, y4, d2) ||
    onSeg(x3, y3, x1, y1, x2, y2, d3) ||
    onSeg(x4, y4, x1, y1, x2, y2, d4)
  ) return true;
  const dx1 = Math.abs(x1 - x2);
  const dy1 = Math.abs(y1 - y2);
  const dx2 = Math.abs(x3 - x4);
  const dy2 = Math.abs(y3 - y4);
  if (dx1 < Math.min(1, dy1 * 0.25) && dx2 < Math.min(1, dy2 * 0.25) && Math.abs(x1 - x3) < 2) return Math.min(y1, y2) < Math.max(y3, y4) && Math.max(y1, y2) > Math.min(y3, y4);
  if (dy1 < Math.min(1, dx1 * 0.25) && dy2 < Math.min(1, dx2 * 0.25) && Math.abs(y1 - y3) < 2) return Math.min(x1, x2) < Math.max(x3, x4) && Math.max(x1, x2) > Math.min(x3, x4);
  return false;
}

export function leadHits([[x1, y1], [x2, y2]], poly) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const L = Math.hypot(dx, dy);
  if (L <= EPS) return false;
  const k = Math.min(0.5, L / 2) / L;
  const a = [x1, y1];
  const b = [x2 - dx * k, y2 - dy * k];
  for (let i = 0; i < poly.length - 1; i++) if (segHit(a, b, poly[i], poly[i + 1])) return true;
  return false;
}
