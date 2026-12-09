import { useId, useState, type JSX } from 'react';
import { centreScale, DONENESS_MAX, DONENESS_MIN, donenessName, shadeOpacity, SHADES } from '@/lib/guide/doneness';

const shadeClasses = {
  blue: 'fill-doneness-blue',
  rare: 'fill-doneness-rare',
  'medium-rare': 'fill-doneness-medium-rare',
  medium: 'fill-doneness-medium',
  'medium-well': 'fill-doneness-medium-well',
  well: 'fill-doneness-well',
} as const;

const CENTRE = 'M48 74C54 56 104 52 180 54s126 6 132 22c4 18 0 40-14 45s-66 6-118 6S60 126 54 116s-8-24-6-42z';

/** Drag to a temperature and watch a cut steak's centre change; it says the name and when to take it off. */
export function DonenessSlider(): JSX.Element {
  const [celsius, setCelsius] = useState(54);
  const id = useId();
  const scale = centreScale(celsius).toFixed(3);

  return (
    <div className="grid items-center gap-6 rounded-xl bg-stage p-5 text-stage-foreground sm:p-8 lg:grid-cols-12">
      <svg
        viewBox="0 0 360 170"
        role="img"
        aria-label="A steak cut in half, its centre changing colour with temperature"
        className="w-full lg:col-span-7"
      >
        <path
          d="M22 66C30 36 90 28 180 30s150 6 158 34c8 30 2 66-20 74s-80 10-140 10S36 144 26 128s-12-34-4-62z"
          className="fill-art-crust"
        />
        <path
          d="M34 70C40 46 96 40 180 42s138 6 146 28c6 24 2 54-16 60s-74 8-130 8S46 136 38 124s-10-30-4-54z"
          className="fill-doneness-well"
        />
        <g transform={`translate(180 90) scale(${scale}) translate(-180 -90)`}>
          {SHADES.map(({ shade }) => (
            <path key={shade} d={CENTRE} opacity={shadeOpacity(celsius, shade)} className={shadeClasses[shade]} />
          ))}
        </g>
        <path
          d="M60 31l-6 8M110 29l-6 8M160 29l-6 8M210 29l-6 8M260 31l-6 8M300 35l-6 8"
          strokeWidth={5}
          strokeLinecap="round"
          className="stroke-art-cavity"
        />
        <path
          d="M300 92c10 6 18 18 16 30"
          strokeWidth={7}
          strokeLinecap="round"
          fill="none"
          opacity={0.85}
          className="stroke-art-fat"
        />
      </svg>
      <div className="lg:col-span-5">
        <label htmlFor={id} className="font-semibold">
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
          className="mt-3 h-11 w-full accent-art-ember"
        />
        <p aria-live="polite" className="mt-2">
          <span className="block font-mono text-display font-bold text-art-flame-tip tabular-nums">
            {celsius}&nbsp;°C
          </span>
          <span className="mt-1 block font-display text-heading font-black">{donenessName(celsius)}</span>
        </p>
        <p className="mt-3 text-stage-muted">
          To end up here, take it off the grill at about {celsius - 3}&nbsp;°C and rest it 5 minutes.
        </p>
      </div>
    </div>
  );
}
