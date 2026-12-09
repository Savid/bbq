import { useId, useState, type JSX } from 'react';
import clsx from 'clsx';
import {
  centreScale,
  DONENESS_MAX,
  DONENESS_MIN,
  donenessName,
  shadeOpacity,
  SHADES,
  type DonenessShade,
} from '@/lib/guide/doneness';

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

/** The doneness bands to compare at a glance, at Weber's target temperatures. */
const MULTIPLES: readonly { at: number; shade: DonenessShade }[] = [
  { at: 49, shade: 'rare' },
  { at: 54, shade: 'medium-rare' },
  { at: 60, shade: 'medium' },
  { at: 66, shade: 'medium-well' },
  { at: 68, shade: 'well' },
];

/** A steak cut in half, its centre the colour of `celsius`. */
function Steak({ celsius, className }: { celsius: number; className?: string }): JSX.Element {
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

/** Drag to a temperature and watch a cut steak's centre change; it says the name and when to take it off. */
export function DonenessSlider(): JSX.Element {
  const [celsius, setCelsius] = useState(54);
  const id = useId();

  return (
    <div className="rounded-lg border border-border bg-surface p-3">
      <div className="grid items-center gap-4 sm:grid-cols-12">
        <Steak celsius={celsius} className="w-full sm:col-span-5" />
        <div className="sm:col-span-7">
          <label htmlFor={id} className="text-secondary font-medium">
            Drag to the temperature inside the steak
          </label>
          <input
            id={id}
            type="range"
            min={DONENESS_MIN}
            max={DONENESS_MAX}
            step={1}
            value={celsius}
            onChange={e => setCelsius(Number(e.target.value))}
            className="mt-1 h-6 w-full accent-accent"
          />
          <p aria-live="polite" className="flex items-baseline gap-3">
            <span className="font-mono text-display">{celsius}&nbsp;°C</span>
            <span className="text-title">{donenessName(celsius)}</span>
          </p>
          <p className="mt-0.5 text-secondary text-muted">
            Take it off at <span className="font-mono text-target">{celsius - 3}&nbsp;°C</span> and rest it 5 minutes.
          </p>
        </div>
      </div>
      <ul aria-label="Doneness at a glance" className="mt-3 grid grid-cols-5 gap-2 border-t border-border pt-3">
        {MULTIPLES.map(m => (
          <li key={m.at}>
            <button
              type="button"
              onClick={() => setCelsius(m.at)}
              aria-pressed={celsius === m.at}
              className={clsx(
                'w-full rounded-md border p-1 text-center',
                celsius === m.at ? 'border-accent' : 'border-transparent hover:border-border'
              )}
            >
              <Steak celsius={m.at} className="w-full" />
              <span className="block font-mono text-caption">{m.at} °C</span>
              <span className="block text-caption text-muted max-sm:hidden">{donenessName(m.at)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
