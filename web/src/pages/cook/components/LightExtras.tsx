import type { JSX } from 'react';
import { useTimer } from '@/hooks/useTimer';
import { LIGHT_KIT } from '@/lib/guide/reference';

const CHIMNEY_MINUTES = [25, 30, 40] as const;

/** Quick chimney timers, the kit to lay out, and lighting without a chimney. */
export function LightExtras(): JSX.Element {
  const { start } = useTimer();

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-2">
      <section aria-labelledby="chimney-timer">
        <h2 id="chimney-timer" className="text-title">
          Chimney timer
        </h2>
        <p className="mt-0.5 text-secondary text-muted">Heat Beads Classic take 25–30 minutes; Competition about 40.</p>
        <div className="mt-2 flex gap-2">
          {CHIMNEY_MINUTES.map(m => (
            <button
              key={m}
              type="button"
              onClick={() => start(m, 'Chimney')}
              className="h-8 rounded-md border border-border px-3 font-mono text-secondary hover:bg-sunken"
            >
              {m} min
            </button>
          ))}
        </div>
        <h2 className="mt-6 text-title">No chimney?</h2>
        <p className="mt-0.5 text-secondary">
          Weber’s way for indirect: fill the Char-Baskets, tuck two firelighters under each, light them and wait 25–30
          minutes, until the briquettes are about 80% ashed over.
        </p>
      </section>
      <section aria-labelledby="kit">
        <h2 id="kit" className="text-title">
          On the bench before you start
        </h2>
        <ul className="mt-2 grid overflow-hidden rounded-lg border border-border bg-surface sm:grid-cols-2">
          {LIGHT_KIT.map((item, i) => (
            <li key={item} className="flex gap-2.5 border-b border-border px-3 py-1.5 text-secondary">
              <span className="font-mono text-caption text-muted">{String(i + 1).padStart(2, '0')}</span>
              {item}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
