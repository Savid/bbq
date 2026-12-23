/**
 * A leg ham as a solid, for the step diagrams: a row of round slices from the
 * hock (or the rounded hip end) to the cut face, seen three-quarters on, so
 * its outline, the scoring round it and the foil on it all follow one shape.
 * The shapes are drawn after butchers' photos of Australian half hams (Pryde
 * Butchery's chump end, Gold Coast Fresh Meat Centre's shank end).
 */

export type Point = readonly [number, number];
/** One slice: its centre, and its radius up and down. */
type Slice = readonly [number, number, number];

/** How round the slices look from where we stand: 1 is face on. */
const SQUASH = 0.6;

export interface Solid {
  /** The last slice's place, where the cut face is. */
  end: number;
  slice: (u: number) => Slice;
}

function solid(slices: readonly Slice[]): Solid {
  const end = slices.length - 1;
  const at = (i: number): Slice => slices[Math.max(0, Math.min(end, i))] ?? [0, 0, 0];
  return {
    end,
    slice: u => {
      const i = Math.min(end - 1, Math.max(0, Math.floor(u)));
      const t = u - i;
      const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      const mix = (k: 0 | 1 | 2): number =>
        0.5 *
        (2 * b[k] +
          (c[k] - a[k]) * t +
          (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t ** 2 +
          (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
      return [mix(0), mix(1), Math.max(0.1, mix(2))];
    },
  };
}

/** A half with the hock on: a narrow shank widening to the cut. */
export const HOCK_HALF = solid([
  [15, 100, 5],
  [22, 100, 14],
  [37, 100, 18],
  [55, 100, 17],
  [74, 101, 18],
  [94, 102, 23],
  [114, 104, 32],
  [134, 106, 43],
  [154, 108, 54],
  [174, 110, 63],
  [194, 111, 70],
  [214, 112, 75],
  [234, 113, 77],
  [254, 113, 77],
]);

/** The other half: the rounded chump, no hock. */
export const CHUMP_HALF = solid(
  Array.from({ length: 14 }, (_, i): Slice => {
    const x = 84 + (i * 170) / 13;
    const r = 77 * (1 - ((254 - x) / 174) ** 2.7) ** (1 / 2.1);
    return [x, 113 + (77 - r) * 0.5, r];
  })
);

/** A whole leg: longer, and narrowing again to a smaller cut at the hip. */
export const WHOLE_LEG = solid([
  [12, 102, 4],
  [18, 102, 11],
  [30, 102, 14],
  [46, 102, 13.5],
  [63, 103, 15],
  [81, 105, 20],
  [99, 107, 28],
  [117, 109, 39],
  [135, 111, 50],
  [153, 112, 60],
  [171, 113, 67],
  [189, 113, 71],
  [207, 113, 72],
  [225, 113, 70],
  [243, 113, 65],
  [260, 113, 58],
]);

const f1 = (p: Point): string => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
export const path = (points: readonly Point[], close = true): string =>
  `M${points.map(f1).join('L')}${close ? 'Z' : ''}`;

/** A point on slice `u`'s rim, `a` radians clockwise from its right. */
export function rim(s: Solid, u: number, a: number): Point {
  const [x, y, r] = s.slice(u);
  return [x + SQUASH * r * Math.cos(a), y + r * Math.sin(a)];
}

/** Where slice `u`'s rim meets the ham's outline: over the top, and underneath. Between them, by the left, it shows. */
function edges(s: Solid, u: number): readonly [number, number] | undefined {
  const h = 0.01;
  const [x0, y0, r0] = s.slice(Math.max(0, u - h));
  const [x1, y1, r1] = s.slice(Math.min(s.end, u + h));
  const [a, b, dr] = [(x1 - x0) / SQUASH, y1 - y0, r1 - r0];
  const size = Math.hypot(a, b);
  if (Math.abs(dr) >= size) return undefined;
  const mid = Math.atan2(b, a);
  const off = Math.acos(-dr / size);
  // Angles run clockwise from the right, so the top is about 3π/2 and the bottom π/2.
  return [mid - off + 2 * Math.PI, mid + off];
}

/** The visible part of slice `u`'s rim, from the top round the left to the bottom. */
export function ring(s: Solid, u: number, steps = 24): Point[] {
  const e = edges(s, u) ?? [1.5 * Math.PI, 0.5 * Math.PI];
  return Array.from({ length: steps + 1 }, (_, i) => rim(s, u, e[0] + ((e[1] - e[0]) * i) / steps));
}

/** The ham's skin between two slices. */
export function band(s: Solid, from: number, to: number): Point[] {
  const top: Point[] = [];
  const bottom: Point[] = [];
  let first: number | undefined;
  const steps = Math.max(2, Math.round((to - from) * 8));
  for (let i = 0; i <= steps; i++) {
    const u = from + ((to - from) * i) / steps;
    const e = edges(s, u);
    if (!e) continue;
    first ??= u;
    top.push(rim(s, u, e[0]));
    bottom.push(rim(s, u, e[1]));
  }
  const start = first ?? from;
  return [...top, ...ring(s, to), ...bottom.reverse(), ...ring(s, start).reverse()];
}

/** Two sets of slanting cuts round the fat between two slices, crossing in diamonds. */
export function diamonds(s: Solid, from: number, to: number, gap: number): string {
  const out: string[] = [];
  const turn = 5.4;
  for (const slant of [1, -1]) {
    for (let c = from - turn; c <= to + turn; c += gap) {
      const run: Point[] = [];
      for (let i = 0; i <= 40; i++) {
        const u = c + slant * turn * (i / 40 - 0.5);
        const e = u >= from && u <= to ? edges(s, u) : undefined;
        if (e) run.push(rim(s, u, e[0] + ((e[1] - e[0]) * i) / 40));
        else if (run.length) break;
      }
      if (run.length > 1) out.push(path(run, false));
    }
  }
  return out.join('');
}

/** The same jitter every time: crinkles that don't dance between renders. */
export function jitter(seed: number): () => number {
  let n = seed;
  return () => (n = (n * 16807) % 2147483647) / 2147483647 - 0.5;
}

/**
 * Foil over a cut face, one corner turned back to show the meat: the sheet
 * and the turned corner, as outlines round the face's centre.
 */
export function foilSheet(s: Solid): { sheet: string; corner: string; creases: string } {
  const [x, y, r] = s.slice(s.end);
  const onFace = ([a, b]: Point): Point => [x + SQUASH * r * a, y + r * b];
  const wobble = jitter(7);
  const edge = Array.from({ length: 48 }, (_, i): Point => {
    const a = (i / 48) * 2 * Math.PI;
    const k = 1.09 + wobble() * 0.05;
    return [k * Math.cos(a), k * Math.sin(a)];
  });
  // The fold runs across the upper right; what's past it turns back over the sheet.
  const n: Point = [0.62, -0.785];
  const past = (p: Point): number => p[0] * n[0] + p[1] * n[1] - 0.34;
  const sheet: Point[] = [];
  const corner: Point[] = [];
  edge.forEach((p, i) => {
    const q = edge[(i + 1) % edge.length] ?? p;
    const [a, b] = [past(p), past(q)];
    if (a <= 0) sheet.push(p);
    else corner.push([p[0] - 1.7 * a * n[0], p[1] - 1.7 * a * n[1]]);
    if (a <= 0 !== b <= 0) {
      const t = a / (a - b);
      const cross: Point = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      sheet.push(cross);
      corner.push(cross);
    }
  });
  const crease = jitter(23);
  const creases = Array.from({ length: 16 }, () => {
    const p: Point = [crease() * 1.7, crease() * 1.7];
    const q: Point = [p[0] + crease() * 0.7, p[1] + crease() * 0.7];
    const m: Point = [(p[0] + q[0]) / 2 + crease() * 0.2, (p[1] + q[1]) / 2 + crease() * 0.2];
    return [p, m, q].every(v => Math.hypot(...v) < 0.98 && past(v) < -0.08) ? path([p, m, q].map(onFace), false) : '';
  }).join('');
  return { sheet: path(sheet.map(onFace)), corner: path(corner.map(onFace)), creases };
}

/** The ham seen from straight above, hock at the top: its outline about (0, 0), its cuts, and half its length. */
export function above(
  s: Solid,
  k: number
): { outline: Point[]; cuts: string; half: number; width: (y: number) => number } {
  const [x0] = s.slice(0);
  const [x1] = s.slice(s.end);
  const half = ((x1 - x0) / 2) * k;
  const rows = Array.from({ length: s.end * 6 + 1 }, (_, i): Point => {
    const [x, , r] = s.slice(i / 6);
    return [r * k * 1.12, (x - x0) * k - half];
  });
  const width = (y: number): number => rows.find(row => row[1] >= y)?.[0] ?? 0;
  const cuts: string[] = [];
  for (const slant of [1, -1]) {
    for (let c = -200; c <= 200; c += 11) {
      const run: Point[] = [];
      for (let y = -half * (hasHockTop(s) ? 0.42 : 0.86); y < half - 5; y += 2) {
        const x = slant * (0.8 * y + c);
        if (Math.abs(x) < width(y) - 3) run.push([x, y]);
        else if (run.length) break;
      }
      if (run.length > 2) cuts.push(path([run[0] ?? [0, 0], run.at(-1) ?? [0, 0]], false));
    }
  }
  const outline = [...rows.map(([w, y]): Point => [-w, y]), ...[...rows].reverse()];
  return { outline, cuts: cuts.join(''), half, width };
}
const hasHockTop = (s: Solid): boolean => s !== CHUMP_HALF;

/** The ham cut lengthways, side on: the fat, the meat inside it, `inset` of the way in. */
export function lengthways(s: Solid, inset = 1, drop = 0): Point[] {
  const us = Array.from({ length: s.end * 4 + 1 }, (_, i) => i / 4);
  const top = us.map((u): Point => {
    const [x, y, r] = s.slice(u);
    return [x, y - r * inset + r * drop];
  });
  const bottom = us.map((u): Point => {
    const [x, y, r] = s.slice(u);
    return [x, y + r * inset + r * drop];
  });
  return [...top, ...bottom.reverse()];
}
