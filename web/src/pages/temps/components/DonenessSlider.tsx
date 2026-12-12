import { useId, useState, type JSX } from 'react';
import clsx from 'clsx';
import { useNavigate } from '@tanstack/react-router';
import { Icon } from '@/components/Graphics/Icon';
import { SteakSection as Steak } from '@/components/Graphics/SteakSection';
import { editSession } from '@/lib/guide/session';
import { STEAK_DONENESS } from '@/lib/guide/steak';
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
  const navigate = useNavigate();
  const doneness = STEAK_DONENESS.find(d => d.label === donenessName(celsius));

  // Carry the doneness to the steak's docket, keeping its other answers; a doneness means a plain steak.
  const cookIt = (): void => {
    if (!doneness) return;
    editSession('steak', s => ({ ...s, answers: { ...s.answers, kind: 'plain', doneness: doneness.value } }));
    void navigate({ to: '/steak' });
  };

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
          {doneness && (
            <button
              type="button"
              onClick={cookIt}
              className="mt-2 flex h-9 items-center gap-1.5 rounded-md bg-accent px-3 text-secondary font-semibold text-accent-foreground"
            >
              <Icon name="steak" className="size-4" />
              Cook a {doneness.label.toLowerCase()} steak
              <Icon name="arrow" className="size-4" />
            </button>
          )}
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
