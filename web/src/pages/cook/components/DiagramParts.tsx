import type { JSX, ReactNode } from 'react';
import type { Point } from './hamSolid';

/*
 * The pieces every step diagram shares: a panel 360 units wide, close to a
 * phone's own pixels, so 15-unit type stays readable there; its line weights;
 * and a label with a leader to what it names.
 */

export const TYPE = 15;
export const line = { strokeWidth: 1.8, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
export const thin = { ...line, strokeWidth: 1.1 } as const;

export /** A label, with a line to the thing it names: `do` and `dont` (start-aligned) carry a tick or a cross as well as a colour. */
function Tag({
  x,
  y,
  to,
  align = 'start',
  tone,
  children,
}: {
  x: number;
  y: number;
  to?: Point;
  align?: 'start' | 'middle' | 'end';
  tone?: 'do' | 'dont';
  children: string;
}): JSX.Element {
  const lead = tone ? 22 : 0;
  const textX = align === 'start' ? x + lead : x;
  const above = to ? to[1] > y : false;
  return (
    <g>
      {to && (
        <>
          <path
            d={`M${align === 'start' ? textX + 14 : align === 'end' ? x - 14 : x} ${y + (above ? 7 : -13)}L${to[0]} ${to[1]}`}
            {...thin}
            className="stroke-foreground"
          />
          <circle cx={to[0]} cy={to[1]} r={3} strokeWidth={1.5} className="fill-foreground stroke-surface" />
        </>
      )}
      {tone && (
        <g transform={`translate(${x + 8} ${y - 5})`}>
          <circle r={8} className={tone === 'do' ? 'fill-ok' : 'fill-danger'} />
          <path
            d={tone === 'do' ? 'M-3.6 .2-1 2.8 3.8-2.6' : 'M-3-3 3 3M3-3-3 3'}
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="fill-none stroke-surface"
          />
        </g>
      )}
      <text x={textX} y={y} textAnchor={align} fontSize={TYPE} className="fill-foreground font-sans font-semibold">
        {children}
      </text>
    </g>
  );
}

/** One picture in a step diagram, with its title above it. */
export function Panel({
  title,
  height,
  children,
}: {
  title: string;
  height: number;
  children: ReactNode;
}): JSX.Element {
  return (
    <div className="border-t border-border px-2 pt-2 first:border-t-0">
      <p className="px-1 text-title font-semibold">{title}</p>
      <svg viewBox={`0 0 360 ${height}`} aria-hidden="true" className="block w-full">
        {children}
      </svg>
    </div>
  );
}
