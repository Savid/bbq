import type { JSX } from 'react';
import { useTimer } from '@/hooks/useTimer';
import type { Fuel } from '@/lib/guide/fuel';
import { lightKit } from '@/lib/guide/reference';

/** Quick chimney timers for the fuel, the kit to lay out, and lighting without a chimney. */
export function LightExtras({ fuel }: { fuel: Fuel }): JSX.Element {
  const { start } = useTimer();

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-2">
      <section aria-labelledby="chimney-timer">
        <h2 id="chimney-timer" className="text-title">
          Chimney timer
        </h2>
        <p className="mt-0.5 text-secondary text-muted">
          {fuel.name} take {fuel.ash.replace(' min', ' minutes')} to ash over in a chimney.
        </p>
        <div className="mt-2 flex gap-2">
          {fuel.timers.map(m => (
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
          {fuel.byCount
            ? 'Weber’s way: fill the Char-Baskets, tuck 2 firelighters under each, light them and wait 25–30 minutes, until the briquettes are about 80% ashed over.'
            : `Heat Beads’ way: about 2.5 kg of ${fuel.name} in a pyramid on the charcoal grate over 3 firelighters, lid off and vents open. Light them and leave it 30–40 minutes, undisturbed, until the beads are covered in light-coloured ash.`}
        </p>
      </section>
      <section aria-labelledby="kit">
        <h2 id="kit" className="text-title">
          On the bench before you start
        </h2>
        <ul className="mt-2 grid overflow-hidden rounded-lg border border-border bg-surface sm:grid-cols-2">
          {lightKit(fuel).map((item, i) => (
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
