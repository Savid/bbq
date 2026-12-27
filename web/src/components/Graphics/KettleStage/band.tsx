import type { JSX } from 'react';
import { BAND_MARKS, bandHandleX } from './geometry';
import { THICK, THIN } from './paint';

const MARKS = BAND_MARKS;

/*
 * The Master-Touch's stainless ash-catcher band from the front, 168 wide and
 * 64 tall, as cut on the real one: a row of air holes, the One-Touch slot,
 * then its marks left to right. Weber's: a solid oval, shut; wavy lines,
 * smoke; a grate with air through it, open; then an arrow to the bucket, to
 * sweep the ash out. The handle's two legs come down out of the slot just
 * right of the mark it's set to.
 */

function Handle({ x, ghost = false }: { x: number; ghost?: boolean }): JSX.Element {
  return (
    <path
      d={`M${x - 6} 34V56a6 6 0 0 0 12 0V34`}
      fill="none"
      strokeWidth={2}
      opacity={ghost ? 0.35 : 1}
      strokeDasharray={ghost ? '3 2' : undefined}
      className="stroke-art-ink"
    />
  );
}

export function OneTouchBand({ vents, from }: { vents: number; from?: number }): JSX.Element {
  const y = MARKS.y;
  return (
    <g>
      <path d="M0 0H168L164 64H4Z" strokeWidth={THICK} className="fill-surface stroke-art-ink" />
      {[16, 36, 56, 76, 96, 116, 136, 156].map(x => (
        <ellipse
          key={x}
          cx={x}
          cy={11}
          rx={5.5}
          ry={4.5}
          strokeWidth={THIN}
          className="fill-art-fill-strong stroke-art-ink"
        />
      ))}
      <path d="M22 34H146" strokeWidth={4} className="stroke-art-ink" />
      <g className="fill-art-ink">
        <ellipse cx={MARKS.shut} cy={y} rx={6} ry={3.6} />
        <path
          d={`M${MARKS.smoke - 4} ${y + 5}c-3-3 3-5 0-10M${MARKS.smoke + 1} ${y + 5}c-3-3 3-5 0-10`}
          fill="none"
          strokeWidth={1.6}
          strokeLinecap="round"
          className="stroke-art-ink"
        />
        <ellipse cx={MARKS.open} cy={y} rx={6.5} ry={2.6} />
        <path
          d={`M${MARKS.open - 3} ${y + 6}c-2-4 3-8 1-12M${MARKS.open + 3} ${y + 6}c-2-4 3-8 1-12`}
          fill="none"
          strokeWidth={1.3}
          strokeLinecap="round"
          className="stroke-art-ink"
        />
        <path
          d={`M${MARKS.open - 3.5} ${y - 7}l2.5-1 .5 2.6M${MARKS.open + 2.5} ${y - 7}l2.5-1 .5 2.6`}
          fill="none"
          strokeWidth={1.1}
          className="stroke-art-ink"
        />
        <path d={`M100 ${y}H140`} strokeWidth={1.6} className="stroke-art-ink" />
        <path d={`M98 ${y}l5-3v6zM142 ${y}l-5-3v6z`} />
        <path d={`M147 ${y - 5}h10l-1.5 10h-7z`} />
        <path d={`M149 ${y - 7}h6`} strokeWidth={1.4} className="stroke-art-ink" />
      </g>
      {from !== undefined && <Handle x={bandHandleX(from)} ghost />}
      <Handle x={bandHandleX(vents)} />
    </g>
  );
}
