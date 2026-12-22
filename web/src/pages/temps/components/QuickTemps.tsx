import { useState, type JSX } from 'react';
import clsx from 'clsx';
import { MEAT_TEMPS } from '@/lib/guide/reference';

/** The meat-temperature rows, sorted into what you'd say is on the grill. */
const KINDS: readonly { name: string; prefix: RegExp; rows: (food: string) => boolean }[] = [
  { name: 'Steak', prefix: /^Steak, /, rows: f => f.startsWith('Steak') || f.startsWith('Marinated') },
  { name: 'Lamb', prefix: /^Lamb, /, rows: f => f.startsWith('Lamb') },
  { name: 'Chicken', prefix: /^Chicken(, )?/, rows: f => f.startsWith('Chicken') },
  { name: 'Pork', prefix: /^Pork, /, rows: f => /^(Pork(,| belly)|Ham)/.test(f) },
  { name: 'Mince', prefix: /^$/, rows: f => f.startsWith('Burgers') },
  { name: 'Low and slow', prefix: /^$/, rows: f => /pulled|short ribs|Brisket/.test(f) },
];

/** Pick what's on the grill and get its numbers, big. */
export function QuickTemps(): JSX.Element {
  const [kind, setKind] = useState(0);
  const chosen = KINDS[kind] ?? KINDS[0];
  const rows = chosen ? MEAT_TEMPS.filter(t => chosen.rows(t.food)) : [];

  return (
    <section aria-labelledby="quick" className="rounded-lg border border-border bg-surface p-3">
      <h2 id="quick" className="text-title">
        What’s on the grill?
      </h2>
      <div role="group" aria-label="Food" className="mt-2 flex flex-wrap gap-1.5">
        {KINDS.map((k, i) => (
          <button
            key={k.name}
            type="button"
            aria-pressed={i === kind}
            onClick={() => setKind(i)}
            className={clsx(
              'h-9 rounded-full border px-3.5 text-secondary font-medium',
              i === kind
                ? 'border-foreground bg-foreground text-background'
                : 'border-border hover:border-border-strong'
            )}
          >
            {k.name}
          </button>
        ))}
      </div>
      <ul aria-label={`${chosen?.name ?? ''} temperatures`} className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {rows.map(t => (
          <li key={t.food} className="flex flex-col rounded-md border border-border px-2.5 py-2">
            <span className="text-caption text-muted first-letter:uppercase">
              {chosen ? t.food.replace(chosen.prefix, '') : t.food}
            </span>
            <span className="font-mono text-display font-medium text-target">{t.off}</span>
            <span className="text-caption text-muted">{t.target === t.off ? t.note : `rests to ${t.target}`}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-caption text-muted">The big number is when it comes off the grill.</p>
    </section>
  );
}
