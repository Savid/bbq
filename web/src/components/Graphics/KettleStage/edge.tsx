import type { JSX, ReactNode } from 'react';
import { THICK, THIN } from './paint';

/**
 * Chops or steaks stood up on their fat edge over the coals, three to a bundle
 * pressed face to face, the first bundle held in tongs. Both drawings share
 * this; `body` paints one piece's outline as that drawing paints its meat.
 */
type Body = (d: string, key: string) => ReactNode;

/** Tongs: two arms meeting at a hinge, their jaws pressed on either side of what they hold. */
const TONGS = 'stroke-art-ink fill-none';

/** Where the two bundles stand about the side's centre, from above. */
const BUNDLES = [-40, 40] as const;

/** Three pieces from above: each a bar as long as the piece, as wide as it is thick, side by side. */
export function EdgeTop({
  x,
  y,
  length,
  thick = 9,
  body,
}: {
  x: number;
  y: number;
  length: number;
  thick?: number;
  body: Body;
}): JSX.Element {
  const half = length / 2;
  const span = thick * 3 + 2;
  return (
    <g>
      {BUNDLES.map((dy, b) => {
        const top = y + dy - span / 2;
        return (
          <g key={dy}>
            {[0, 1, 2].map(i => {
              const t = top + i * (thick + 1);
              const d = `M${x - half + 4} ${t}h${length - 8}q4 0 4 4v${thick - 8}q0 4-4 4h${-(length - 8)}q-4 0-4-4v${-(thick - 8)}q0-4 4-4z`;
              return body(d, `${dy}:${i}`);
            })}
            {b === 0 && (
              <path
                d={`M${x - half + 6} ${top - 2}H${x + half - 2}L${x + half + 46} ${y + dy - 2}M${x - half + 6} ${top + span + 2}H${x + half - 2}L${x + half + 46} ${y + dy + 2}`}
                strokeWidth={THICK}
                className={TONGS}
              />
            )}
          </g>
        );
      })}
    </g>
  );
}

/**
 * The same side on: each bundle a piece standing on its edge, the two behind
 * it showing above, with the fat edge on the grate (whose bars are at y 279);
 * the tongs hold the second bundle, clear of the label over the first.
 */
export function EdgeSide({
  x,
  length,
  height,
  body,
}: {
  x: number;
  length: number;
  height: number;
  body: Body;
}): JSX.Element {
  const half = length / 2;
  const bundles = [-46, 46];
  return (
    <g>
      {bundles.map((dx, b) => {
        const cx = x + dx;
        const piece = (o: number): string => {
          const top = 279 - height - o;
          return `M${cx - half + 6 + o} ${top}h${length - 12}q6 0 6 6v${height - 6}H${cx - half + o}v${-(height - 6)}q0-6 6-6z`;
        };
        return (
          <g key={dx}>
            {[4, 2, 0].map(o => body(piece(o), `${dx}:${o}`))}
            <path d={`M${cx - half} 276H${cx + half}`} strokeWidth={THIN * 3} className="stroke-art-corn" />
            {b === 1 && (
              <path
                d={`M${cx - 6} ${279 - height + 4}L${cx + 4} ${279 - height - 4}L${cx + 58} ${279 - height - 30}M${cx + 6} ${279 - height + 4}L${cx + 10} ${279 - height - 2}L${cx + 60} ${279 - height - 24}`}
                strokeWidth={THICK}
                className={TONGS}
              />
            )}
          </g>
        );
      })}
    </g>
  );
}
