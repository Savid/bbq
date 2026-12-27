/**
 * How many short ribs fit inside a snake, laid out from above. Sizes from
 * Texas A&M and AmazingRibs: plate ribs are 20–30 cm long with the meat on top
 * of the bone, about 6.5 cm a bone; chuck ribs 10–15 cm, about 5 cm a bone.
 * Single ribs go a finger or two apart, racks 5 cm (AmazingRibs: 2 inches lets
 * each cook as if it were alone). The meat should stay clear of the snake;
 * an end over its inside row is what Weber shields with foil.
 */
import { GRATE_R, SNAKE_START, snakeRings, TOP_UNITS_PER_CM, type KettleState, type Piece } from './kettle';

/** Clear of the snake, its ends over the snake's inside row under foil, or too many to fit. */
type Fit = 'clear' | 'foil' | 'no';

export interface Layout {
  pieces: readonly Piece[];
  fit: Fit;
  /** How far the meat reaches over the snake, in cm: 0 when it's clear. */
  overCm: number;
}

const cm = (v: number): number => v * TOP_UNITS_PER_CM;

const SIZES = {
  plate: { w: 6.5, l: 20, bone: 4, bones: 3 },
  chuck: { w: 5, l: 13, bone: 2, bones: 4 },
} as const;

/** Space left between the meat and the snake, and kept from the grate's edge. */
const CLEAR = cm(1);
const EDGE = cm(2);

/** How far a point is over the snake, or off the grate (Infinity); 0 or less is clear, and over the snake's gap clearest of all. */
function over(x: number, y: number, rings: ReturnType<typeof snakeRings>, sweep: number): number {
  const rad = Math.hypot(x, y);
  if (rad > GRATE_R - EDGE) return Infinity;
  const pad = (rings.r / Math.max(rad, 1)) * (180 / Math.PI);
  const a = (Math.atan2(y, x) * 180) / Math.PI;
  // Degrees back from the snake's head, the way it runs.
  const back = (((SNAKE_START - a) % 360) + 360) % 360;
  const onSnake = back <= sweep + pad || back >= 360 - pad;
  return onSnake ? rad - (rings.inner - CLEAR) : -GRATE_R;
}

/** Points round a piece's meat: its corners and along its edges. */
function outline(p: Piece): [number, number][] {
  const out: [number, number][] = [];
  const t = (p.angle * Math.PI) / 180;
  const [cx, cy, ax, ay] = [Math.cos(t), Math.sin(t), -Math.sin(t), Math.cos(t)];
  for (let i = 0; i <= 4; i++) {
    for (let j = 0; j <= 4; j++) {
      if (i !== 0 && i !== 4 && j !== 0 && j !== 4) continue;
      const u = (i / 4 - 0.5) * p.l;
      const v = (j / 4 - 0.5) * p.w;
      out.push([p.x + u * cx + v * ax, p.y + u * cy + v * ay]);
    }
  }
  return out;
}

/**
 * `count` pieces in `rows` rows, the rows end to end along the bones with
 * `spread` more between them, at `angle`, centred `d` towards the open end.
 */
function arrange(
  size: (typeof SIZES)[keyof typeof SIZES],
  racks: boolean,
  count: number,
  rows: number,
  angle: number,
  centre: [number, number],
  spread: number
): Piece[] {
  const w = cm(racks ? size.w * size.bones : size.w);
  const l = cm(size.l);
  const gap = cm(racks ? 5 : 2);
  const cols = Math.ceil(count / rows);
  const t = (angle * Math.PI) / 180;
  const pieces: Piece[] = [];
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / cols);
    const inRow = Math.min(cols, count - row * cols);
    const col = i % cols;
    const u = (row - (rows - 1) / 2) * (l + gap + spread);
    const v = (col - (inRow - 1) / 2) * (w + gap);
    pieces.push({
      x: centre[0] + u * Math.cos(t) - v * Math.sin(t),
      y: centre[1] + u * Math.sin(t) + v * Math.cos(t),
      w,
      l,
      angle,
      // Bones point outwards from the middle row.
      tip: row < (rows - 1) / 2 ? -1 : 1,
      bone: cm(size.bone),
      bones: racks ? size.bones : 1,
    });
  }
  return pieces;
}

const RANK: Record<Fit, number> = { clear: 0, foil: 1, no: 2 };

/**
 * The best layout for this many pieces inside the snake: tried in one to
 * three rows, either way round, slid from the middle towards the snake's open
 * end, and the one with the least meat over the snake kept.
 */
const LAYOUTS = new Map<string, Layout>();

export function ribLayout(
  s: Pick<KettleState, 'big' | 'snakeBase' | 'snakeTop' | 'sweep'>,
  cut: 'plate' | 'chuck',
  racks: boolean,
  count: number
): Layout {
  // The same answers lay out the same way: worked out once.
  const key = `${String(s.big)}${s.snakeBase}${s.snakeTop}${s.sweep}${cut}${String(racks)}${count}`;
  const known = LAYOUTS.get(key);
  if (known) return known;
  const layout = search(s, cut, racks, count);
  LAYOUTS.set(key, layout);
  return layout;
}

function search(
  s: Pick<KettleState, 'big' | 'snakeBase' | 'snakeTop' | 'sweep'>,
  cut: 'plate' | 'chuck',
  racks: boolean,
  count: number
): Layout {
  const rings = snakeRings(s);
  const size = SIZES[cut];
  // The middle of the gap between the snake's tail and head.
  const open = SNAKE_START + (360 - s.sweep) / 2;
  const toOpen = (open * Math.PI) / 180;
  let best: { layout: Layout; worst: number; d: number; stuck: number } | undefined;
  for (let rows = 1; rows <= Math.min(3, count); rows++) {
    // Rows can sit apart: one over the pan in the middle, the next out in the snake's gap.
    for (let spread = 0; spread <= (rows > 1 ? cm(8) : 0); spread += cm(1)) {
      for (const turn of [0, 90]) {
        for (let d = 0; d <= cm(14); d += cm(1)) {
          const pieces = arrange(
            size,
            racks,
            count,
            rows,
            open + turn,
            [d * Math.cos(toOpen), d * Math.sin(toOpen)],
            spread
          );
          const worst = Math.max(...pieces.flatMap(p => outline(p).map(([x, y]) => over(x, y, rings, s.sweep))));
          // Ends over the snake get Weber's foil shield; past its outside edge, or off the grate, it doesn't fit.
          const band = rings.inner + rings.r * 2 * rings.base.length;
          const fit: Fit = worst <= 0 ? 'clear' : worst <= band - (rings.inner - CLEAR) - rings.r ? 'foil' : 'no';
          // Then as many ribs as can be with an end to probe from, its handle clear of the beads.
          const ended = pieces.map(p => withEnds(p, rings, s.sweep, fit === 'foil'));
          const stuck = ended.filter(p => !p.entry).length;
          const better =
            !best ||
            RANK[fit] < RANK[best.layout.fit] ||
            (RANK[fit] === RANK[best.layout.fit] &&
              (stuck < best.stuck ||
                (stuck === best.stuck && (fit === 'clear' ? d + spread < best.d : worst < best.worst))));
          if (better)
            best = {
              layout: { pieces: ended, fit, overCm: Math.max(0, Math.round(worst / TOP_UNITS_PER_CM)) },
              worst,
              d: d + spread,
              stuck,
            };
        }
      }
    }
  }
  if (!best) return { pieces: [], fit: 'no', overCm: Infinity };
  return best.layout;
}

/** A hand's width: the least foil worth wrapping round an end. */
const HAND = cm(8);

/** How far a probe's handle reaches past the end it goes in from, and how far clear of the beads it stays, beyond the meat's own 1 cm. */
const HANDLE = cm(3.5);
const HANDLE_CLEAR = cm(1);

/**
 * What each end of a piece needs, from where it sits against the snake.
 * Foil goes under an end that sits over the beads or right beside them, as
 * Weber shield it: from the end in past the last of the beads, at least a
 * hand wide, never more than half the rib. A probe goes in from an end whose
 * handle then sits clear of the beads, over the pan or the gap.
 */
function withEnds(p: Piece, rings: ReturnType<typeof snakeRings>, sweep: number, foiled: boolean): Piece {
  const t = (p.angle * Math.PI) / 180;
  const at = (u: number, v: number): number =>
    over(p.x + u * Math.cos(t) - v * Math.sin(t), p.y + u * Math.sin(t) + v * Math.cos(t), rings, sweep);
  const reach = (sign: 1 | -1): number => {
    let deepest = -1;
    for (let k = 0; k <= 20; k++) {
      const inward = (k / 20) * (p.l / 2);
      const u = sign * (p.l / 2 - inward);
      if ([-0.5, 0, 0.5].some(f => at(u, f * p.w) > 0)) deepest = inward;
    }
    return deepest < 0 ? 0 : Math.min(p.l / 2, Math.max(HAND, deepest + cm(2)));
  };
  const foil = foiled ? { lo: reach(-1), hi: reach(1) } : undefined;
  // How near the beads a handle out of each end comes: the more negative, the further clear.
  const handle = (sign: 1 | -1): number =>
    (sign > 0 ? foil?.hi : foil?.lo)
      ? Infinity
      : Math.max(...[0, 0.5, 1].map(f => at(sign * (p.l / 2 + f * HANDLE), 0)));
  const [lo, hi] = [handle(-1), handle(1)];
  const ok = (v: number): boolean => v <= -HANDLE_CLEAR;
  // Both clear: the end further out, so a row's handles don't meet the next row's between them.
  const out =
    Math.hypot(p.x + (p.l / 2) * Math.cos(t), p.y + (p.l / 2) * Math.sin(t)) >=
    Math.hypot(p.x - (p.l / 2) * Math.cos(t), p.y - (p.l / 2) * Math.sin(t))
      ? 1
      : -1;
  const entry = ok(lo) && ok(hi) ? out : ok(lo) ? -1 : ok(hi) ? 1 : undefined;
  return { ...p, ...(foil ? { foil } : {}), ...(entry ? { entry } : {}) };
}
