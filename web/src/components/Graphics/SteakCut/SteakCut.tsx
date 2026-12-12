import type { JSX } from 'react';
import { centreScale, shadeOpacity, SHADES } from '@/lib/guide/doneness';
import type { SteakCutProps } from './SteakCut.types';

const shadeClasses = {
  blue: 'fill-doneness-blue',
  rare: 'fill-doneness-rare',
  'medium-rare': 'fill-doneness-medium-rare',
  medium: 'fill-doneness-medium',
  'medium-well': 'fill-doneness-medium-well',
  well: 'fill-doneness-well',
} as const;

const OUTER = 'M22 66C30 36 90 28 180 30s150 6 158 34c8 30 2 66-20 74s-80 10-140 10S36 144 26 128s-12-34-4-62z';
const INNER = 'M34 70C40 46 96 40 180 42s138 6 146 28c6 24 2 54-16 60s-74 8-130 8S46 136 38 124s-10-30-4-54z';
const CENTRE = 'M48 74C54 56 104 52 180 54s126 6 132 22c4 18 0 40-14 45s-66 6-118 6S60 126 54 116s-8-24-6-42z';

/** Units per centimetre of thickness in the side-on drawing; 4 cm fills its height. */
const CM = 17;
const MID = 40;
const LEFT = 8;
const RIGHT = 196;

/** The pink centre's colour at `celsius`, as stacked shades. */
function Shades({ celsius, d, children }: { celsius: number; d?: string; children?: JSX.Element }): JSX.Element {
  return (
    <>
      {SHADES.map(({ shade }) =>
        d ? (
          <path key={shade} d={d} opacity={shadeOpacity(celsius, shade)} className={shadeClasses[shade]} />
        ) : (
          <g key={shade} opacity={shadeOpacity(celsius, shade)} className={shadeClasses[shade]}>
            {children}
          </g>
        )
      )}
    </>
  );
}

/** Side-on: a slab cut through, its height the steak's thickness, measured off on the right as on a drawing. */
function Section({ celsius, thickness }: { celsius: number; thickness: number }): JSX.Element {
  const h = thickness * CM;
  const top = MID - h / 2;
  const bottom = MID + h / 2;
  // The grey band under the crust grows as the steak cooks through.
  const band = 3 + (h / 2 - 3) * (1 - centreScale(celsius)) * 0.9;
  const dim = RIGHT + 18;
  return (
    <>
      <rect x={LEFT} y={top} width={RIGHT - LEFT} height={h} rx={h * 0.28} className="fill-doneness-crust" />
      <rect
        x={LEFT + 3}
        y={top + 3}
        width={RIGHT - LEFT - 6}
        height={h - 6}
        rx={h * 0.24}
        className="fill-doneness-well"
      />
      <Shades celsius={celsius}>
        <rect
          x={LEFT + band + 4}
          y={top + band}
          width={Math.max(0, RIGHT - LEFT - 2 * band - 8)}
          height={Math.max(0, h - 2 * band)}
          rx={Math.max(0, h / 2 - band) * 0.6}
        />
      </Shades>
      <rect
        x={LEFT}
        y={top}
        width={RIGHT - LEFT}
        height={h}
        rx={h * 0.28}
        fill="none"
        strokeWidth={1.75}
        className="stroke-art-ink"
      />
      {/* Extension lines, the dimension line and its oblique ticks, after ISO 128. */}
      <g strokeWidth={1} className="stroke-art-ink-soft">
        <path d={`M${RIGHT + 4} ${top}H${dim + 6}M${RIGHT + 4} ${bottom}H${dim + 6}`} />
        <path d={`M${dim} ${top - 6}V${bottom + 6}`} className="stroke-art-ink" />
        <path
          d={`M${dim - 4} ${top + 4}l8 -8M${dim - 4} ${bottom + 4}l8 -8`}
          strokeWidth={1.5}
          className="stroke-art-ink"
        />
      </g>
      <text x={dim + 9} y={MID} dominantBaseline="central" fontSize={20} className="fill-foreground font-mono">
        {thickness}
      </text>
    </>
  );
}

/** A steak cut open: from above, or side-on at its thickness. Its centre is the colour of `celsius`. */
export function SteakCut({ celsius, thickness, className }: SteakCutProps): JSX.Element {
  if (thickness !== undefined) {
    return (
      <svg viewBox="0 0 260 80" aria-hidden="true" className={className}>
        <Section celsius={celsius} thickness={thickness} />
      </svg>
    );
  }
  const scale = centreScale(celsius).toFixed(3);
  return (
    <svg viewBox="0 0 360 170" aria-hidden="true" className={className}>
      <path d={OUTER} strokeWidth={2} className="fill-doneness-crust stroke-art-ink" />
      <path d={INNER} className="fill-doneness-well" />
      <g transform={`translate(180 90) scale(${scale}) translate(-180 -90)`}>
        <Shades celsius={celsius} d={CENTRE} />
      </g>
    </svg>
  );
}
