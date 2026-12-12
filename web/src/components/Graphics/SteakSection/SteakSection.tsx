import type { JSX } from 'react';
import { centreScale, shadeOpacity, SHADES } from '@/lib/guide/doneness';
import type { SteakSectionProps } from './SteakSection.types';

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

/** A steak cut in half, its centre the colour of `celsius`. */
export function SteakSection({ celsius, className }: SteakSectionProps): JSX.Element {
  const scale = centreScale(celsius).toFixed(3);
  return (
    <svg viewBox="0 0 360 170" aria-hidden="true" className={className}>
      <path d={OUTER} strokeWidth={2} className="fill-doneness-crust stroke-art-ink" />
      <path d={INNER} className="fill-doneness-well" />
      <g transform={`translate(180 90) scale(${scale}) translate(-180 -90)`}>
        {SHADES.map(({ shade }) => (
          <path key={shade} d={CENTRE} opacity={shadeOpacity(celsius, shade)} className={shadeClasses[shade]} />
        ))}
      </g>
    </svg>
  );
}
