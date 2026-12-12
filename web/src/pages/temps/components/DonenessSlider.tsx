import { useId, useState, type JSX } from 'react';
import clsx from 'clsx';
import { SteakCut } from '@/components/Graphics/SteakCut';
import { DONENESS_MAX, DONENESS_MIN, donenessName, type DonenessShade } from '@/lib/guide/doneness';

/** The doneness bands to compare at a glance, at Weber's target temperatures. */
const MULTIPLES: readonly { at: number; shade: DonenessShade }[] = [
  { at: 49, shade: 'rare' },
  { at: 54, shade: 'medium-rare' },
  { at: 60, shade: 'medium' },
  { at: 66, shade: 'medium-well' },
  { at: 68, shade: 'well' },
];

/** Drag to a temperature and watch a cut steak's centre change; it says the name and when to take it off. */
export function DonenessSlider(): JSX.Element {
  const [celsius, setCelsius] = useState(54);
  const id = useId();

  return (
    <div className="rounded-lg border border-border bg-surface p-3">
      <div className="grid items-center gap-4 sm:grid-cols-12">
        <SteakCut celsius={celsius} className="w-full sm:col-span-5" />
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
              <SteakCut celsius={m.at} className="w-full" />
              <span className="block font-mono text-caption">{m.at} °C</span>
              <span className="block text-caption text-muted max-sm:hidden">{donenessName(m.at)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
