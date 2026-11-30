// Small geometry helpers for the illustrations.
export type P = [number, number];

const f = (n: number) => Math.round(n * 100) / 100;

/** Catmull-Rom spline through points, as SVG cubic segments (no leading M). */
export function curveThrough(pts: P[], closed = false, tension = 1): string {
  const n = pts.length;
  const at = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = '';
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const c1: P = [p1[0] + ((p2[0] - p0[0]) / 6) * tension, p1[1] + ((p2[1] - p0[1]) / 6) * tension];
    const c2: P = [p2[0] - ((p3[0] - p1[0]) / 6) * tension, p2[1] - ((p3[1] - p1[1]) / 6) * tension];
    d += ` C ${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}

/** Closed smooth shape through points. */
export const smoothClosed = (pts: P[], tension = 1) => `M ${f(pts[0][0])} ${f(pts[0][1])}${curveThrough(pts, true, tension)} Z`;

/** Right-half outline (top centre → bottom centre) mirrored around x = cx into a full loop. */
export function mirrorLoop(right: P[], cx = 50): P[] {
  const left = right.slice(1, -1).reverse().map(([x, y]) => [2 * cx - x, y] as P);
  return [...right, ...left];
}

export const mirrorX = ([x, y]: P, cx = 50): P => [2 * cx - x, y];
export const M = ([x, y]: P) => `M ${f(x)} ${f(y)}`;
export const L = ([x, y]: P) => ` L ${f(x)} ${f(y)}`;
export const Q = ([cx, cy]: P, [x, y]: P) => ` Q ${f(cx)} ${f(cy)} ${f(x)} ${f(y)}`;

/** Linear interpolation of x at height y along a polyline of side points. */
export function xAt(side: P[], y: number): number {
  for (let i = 0; i < side.length - 1; i++) {
    const [x1, y1] = side[i], [x2, y2] = side[i + 1];
    if (y >= y1 && y <= y2) return y2 === y1 ? x1 : x1 + ((x2 - x1) * (y - y1)) / (y2 - y1);
  }
  return y < side[0][1] ? side[0][0] : side[side.length - 1][0];
}

/** Lighten or darken a hex colour (amount -1..1). */
export function shade(hex: string, amount: number): string {
  const h = hex.replace('#', '');
  const c = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  const out = c.map((v) => Math.round(amount >= 0 ? v + (255 - v) * amount : v * (1 + amount)));
  return '#' + out.map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
}

export const safeId = (id: string) => id.replace(/[^a-zA-Z0-9_-]/g, '');
