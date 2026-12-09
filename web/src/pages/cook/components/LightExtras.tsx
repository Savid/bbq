import type { JSX } from 'react';
import { useTimer } from '@/hooks/useTimer';
import { LIGHT_KIT } from '@/lib/guide/reference';

const CHIMNEY_MINUTES = [25, 30, 40] as const;

/** Quick chimney timers, the kit to lay out, and lighting without a chimney. */
export function LightExtras(): JSX.Element {
  const { start } = useTimer();

  return (
    <div className="mt-12 grid gap-10 lg:grid-cols-2">
      <section aria-labelledby="chimney-timer">
        <h2 id="chimney-timer" className="text-title font-bold">
          Chimney timer
        </h2>
        <p className="mt-1 text-muted">Heat Beads Classic take 25–30 minutes; Competition about 40.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {CHIMNEY_MINUTES.map(m => (
            <button
              key={m}
              type="button"
              onClick={() => start(m, 'Chimney')}
              className="flex min-h-11 items-center gap-1 rounded-full border-2 border-accent px-5 font-mono font-bold text-accent transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              {m}
              <span className="font-sans font-semibold">min</span>
            </button>
          ))}
        </div>
        <div className="mt-8 rounded-lg border border-dashed border-border-strong p-5">
          <h3 className="text-title font-bold">No chimney?</h3>
          <p className="mt-1">
            Weber’s way for indirect: fill the Char-Baskets, tuck two firelighters under each, light them and wait 25–30
            minutes, until the briquettes are about 80% ashed over.
          </p>
        </div>
      </section>
      <section aria-labelledby="kit">
        <h2 id="kit" className="text-title font-bold">
          On the bench before you start
        </h2>
        <ul className="mt-4 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
          {LIGHT_KIT.map((item, i) => (
            <li key={item} className="flex items-baseline gap-3 bg-surface px-4 py-3">
              <span className="font-mono text-micro text-muted">{String(i + 1).padStart(2, '0')}</span>
              {item}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
