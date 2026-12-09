import { useState, type JSX } from 'react';
import clsx from 'clsx';
import { NextLesson } from '@/components/Layout/NextLesson';
import { PageHeader } from '@/components/Layout/PageHeader';
import { HEAT_BEADS_FUEL, HEAT_RULES, WEBER_FUEL } from '@/lib/guide/reference';

type Fuel = 'heat-beads' | 'weber';

/** One bar of fuel: drawn in SVG, so its length is the amount itself. */
function Bar({ fraction, used }: { fraction: number; used: boolean }): JSX.Element {
  return (
    <svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true" className="h-3 w-full">
      <rect width="100" height="10" rx="5" className="fill-stage-raised" />
      <rect
        width={Math.max(4, fraction * 100)}
        height="10"
        rx="5"
        className={clsx(
          'origin-left transform-fill motion-safe:animate-grow',
          used ? 'fill-art-ember' : 'fill-stage-foreground'
        )}
      />
    </svg>
  );
}

function Row({
  level,
  amount,
  note,
  fraction,
  usedFor,
}: {
  level: string;
  amount: string;
  note?: string;
  fraction: number;
  usedFor?: string;
}): JSX.Element {
  return (
    <li className="grid grid-cols-12 items-center gap-3 py-1.5">
      <span className="col-span-4 sm:col-span-3">
        {level}
        {usedFor && <span className="block text-micro text-art-flame-tip">used for {usedFor}</span>}
      </span>
      <span className="col-span-5 sm:col-span-6">
        <Bar fraction={fraction} used={!!usedFor} />
      </span>
      <span className="col-span-3 text-right font-mono font-bold whitespace-nowrap">
        {amount}
        {note && <span className="block font-sans text-micro font-normal text-stage-muted">{note}</span>}
      </span>
    </li>
  );
}

/** How much fuel for how much heat, and what the vents and lid do. */
export function HeatPage(): JSX.Element {
  const [fuel, setFuel] = useState<Fuel>('heat-beads');

  return (
    <div className="mx-auto max-w-wide px-4 pt-8 pb-12 sm:px-8">
      <PageHeader
        lessonKey="heat"
        title="Heat control"
        summary="The amount of fuel sets the heat. The vents only fine-tune it."
      />
      <div className="mt-8 grid gap-10 rounded-xl bg-stage p-5 text-stage-foreground sm:p-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div role="group" aria-label="Fuel" className="inline-flex gap-1 rounded-full border border-stage-raised p-1">
            {(
              [
                ['heat-beads', 'Heat Beads, by weight'],
                ['weber', 'Weber briquettes, by count'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={fuel === key}
                onClick={() => setFuel(key)}
                className={clsx(
                  'min-h-10 rounded-full px-4 text-caption font-semibold transition-colors',
                  fuel === key ? 'bg-art-flame-tip text-stage' : 'text-stage-foreground hover:bg-stage-raised'
                )}
              >
                {label}
              </button>
            ))}
          </div>
          {fuel === 'heat-beads'
            ? HEAT_BEADS_FUEL.map(group => (
                <section key={group.title} className="mt-6">
                  <h2 className="text-title font-bold">{group.title}</h2>
                  <ul className="mt-2">
                    {group.rows.map(row => (
                      <Row
                        key={row.level}
                        level={row.level}
                        amount={`${row.kg} kg`}
                        note={row.how}
                        fraction={row.kg / 3.5}
                        usedFor={row.usedFor}
                      />
                    ))}
                  </ul>
                </section>
              ))
            : WEBER_FUEL.map(group => (
                <section key={group.title} className="mt-6">
                  <h2 className="text-title font-bold">{group.title}</h2>
                  <ul className="mt-2">
                    {group.rows.map(row => (
                      <Row
                        key={row.level}
                        level={row.level}
                        amount={`${row.count[0]}–${row.count[1]}`}
                        fraction={row.count[1] / 50}
                        usedFor={row.usedFor}
                      />
                    ))}
                  </ul>
                </section>
              ))}
          <p className="mt-6 text-caption text-stage-muted">
            {fuel === 'heat-beads'
              ? 'Heat Beads’ own amounts for Classic briquettes. They don’t give a count: their briquettes are a different size to Weber’s.'
              : 'Weber’s counts for a 57 cm kettle, for Weber briquettes. A full chimney holds fewer big briquettes, so go by count, not by chimney.'}{' '}
            If it runs hot or cool, adjust by a handful next time.
          </p>
        </div>
        <ul className="lg:col-span-5">
          {HEAT_RULES.map(rule => (
            <li key={rule.title} className="border-t border-stage-raised py-3.5 first:border-t-0 first:pt-0">
              <strong className="block font-display text-title font-bold">{rule.title}</strong>
              <span className="text-stage-muted">{rule.text}</span>
            </li>
          ))}
        </ul>
      </div>
      <NextLesson from="heat" />
    </div>
  );
}
