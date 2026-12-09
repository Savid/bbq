import type { JSX } from 'react';
import type { CoalLook } from '@/lib/guide/kettle';
import type { NoteSpec } from './geometry';

/** Line weights, after ISO 128: visible edges, then leaders, dimensions and hidden lines. */
export const THICK = 1.75;
export const THIN = 1;
export const HIDDEN = '5 4';
export const CHAIN = '16 4 2 4';

/** The arrowhead both drawings use, its id prefixed so two drawings never clash. */
export function Defs({ prefix }: { prefix: string }): JSX.Element {
  return (
    <defs>
      <marker
        id={`${prefix}-arrow`}
        viewBox="0 0 10 10"
        refX="9"
        refY="5"
        markerWidth="7"
        markerHeight="7"
        markerUnits="userSpaceOnUse"
        orient="auto-start-reverse"
      >
        <path d="M0 1L10 5L0 9z" className="fill-art-ink" />
      </marker>
    </defs>
  );
}

/** Burning coals flicker out of step with each other. */
const EMBER = ['motion-safe:animate-ember-1', 'motion-safe:animate-ember-2', 'motion-safe:animate-ember-3'] as const;

const COAL_CLASSES: Record<CoalLook, string> = {
  hot: 'fill-art-hot stroke-surface',
  unlit: 'fill-art-fill-strong stroke-art-ink',
  ash: 'fill-surface stroke-art-ink-soft',
};

/** One briquette: grey when unlit, ember when burning, hollow once burnt out. */
export function Coal({ x, y, look, r = 9 }: { x: number; y: number; look: CoalLook; r?: number }): JSX.Element {
  return (
    <circle
      cx={Number(x.toFixed(1))}
      cy={Number(y.toFixed(1))}
      r={r}
      strokeWidth={THIN}
      strokeDasharray={look === 'ash' ? '3 2' : undefined}
      className={look === 'hot' ? `${COAL_CLASSES.hot} ${EMBER[Math.round(x + y) % 3] ?? ''}` : COAL_CLASSES[look]}
    />
  );
}

/** A wood chunk; charred once the fire has passed it. */
export function Chunk({ x, y, burnt }: { x: number; y: number; burnt: boolean }): JSX.Element {
  return (
    <path
      d={`M${(x - 11).toFixed(1)} ${(y - 6).toFixed(1)}l9-6 12 4 2 11-8 8-13-2z`}
      strokeWidth={THIN}
      className={burnt ? 'fill-art-fill-strong stroke-art-ink-soft' : 'fill-art-wood stroke-art-ink'}
    />
  );
}

/** The chimney starter side-on, its top-left at the origin (70 wide, 116 tall). */
export function Chimney({ hot }: { hot: boolean }): JSX.Element {
  const coals: [number, number][] = [
    [-22, 9],
    [-7, 9],
    [8, 9],
    [23, 9],
    [-15, -4],
    [0, -4],
    [15, -4],
  ];
  return (
    <g>
      <rect x="-35" y="0" width="70" height="116" rx="3" strokeWidth={THICK} className="fill-art-fill stroke-art-ink" />
      <path d="M-35 18H35" strokeWidth={THIN} strokeDasharray={HIDDEN} className="stroke-art-ink-soft" />
      <rect x="35" y="26" width="8" height="10" strokeWidth={THIN} className="fill-art-fill stroke-art-ink" />
      <rect
        x="43"
        y="14"
        width="12"
        height="58"
        rx="3"
        strokeWidth={THIN}
        className="fill-art-fill-strong stroke-art-ink"
      />
      {[-21, -7, 7, 21].map(x => (
        <circle
          key={x}
          cx={x}
          cy="100"
          r="4"
          strokeWidth={THIN}
          className={hot ? 'fill-art-hot stroke-art-hot' : 'fill-surface stroke-art-ink'}
        />
      ))}
      {coals.map(([x, y]) => (
        <Coal key={`${x},${y}`} x={x} y={y} r={7} look={hot ? 'hot' : 'unlit'} />
      ))}
    </g>
  );
}

/** A label on the drawing, haloed in the panel's colour, with a leader to what it names. */
/** `size` is the type size in drawing units, so a label reads the same on either drawing. */
export function Note({ text, x, y, align = 'middle', to, size }: NoteSpec & { size: number }): JSX.Element {
  return (
    <g>
      {to && (
        <>
          <path
            d={`M${x} ${y + (to[1] > y ? 9 : -9)}L${to[0]} ${to[1]}`}
            strokeWidth={THIN}
            className="stroke-art-ink"
          />
          <circle cx={to[0]} cy={to[1]} r="2.5" className="fill-art-ink" />
        </>
      )}
      <text
        x={x}
        y={y}
        textAnchor={align}
        dominantBaseline="middle"
        paintOrder="stroke"
        fontSize={size}
        strokeWidth={size / 4}
        strokeLinejoin="round"
        className="fill-foreground stroke-surface font-sans font-medium"
      >
        {text}
      </text>
    </g>
  );
}

const RISE = ['motion-safe:animate-rise-1', 'motion-safe:animate-rise-2', 'motion-safe:animate-rise-3'] as const;

/** Three thin lines of smoke or heat rising from a point, drifting up and fading. */
export function Rising({
  x,
  y,
  spread,
  heavy = false,
}: {
  x: number;
  y: number;
  spread: number;
  /** Wood smoke: drawn in full ink rather than soft. */
  heavy?: boolean;
}): JSX.Element {
  return (
    <g fill="none" strokeWidth={THIN} pointerEvents="none" className={heavy ? 'stroke-art-ink' : 'stroke-art-ink-soft'}>
      {RISE.map((cls, i) => (
        <path key={cls} d={`M${x + (i - 1) * spread} ${y}c-5-8 5-14 0-22s5-14 0-22`} className={cls} />
      ))}
    </g>
  );
}
