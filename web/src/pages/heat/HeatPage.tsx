import { useState, type JSX } from 'react';
import clsx from 'clsx';
import { NextLesson } from '@/components/Layout/NextLesson';
import { PageHeader } from '@/components/Layout/PageHeader';
import { HEAT_BEADS_FUEL, HEAT_RULES, WEBER_FUEL } from '@/lib/guide/reference';

type Fuel = 'heat-beads' | 'weber';

interface Row {
  level: string;
  amount: string;
  note?: string;
  fraction: number;
  usedFor?: string;
}

/** A word-sized bar: its length is the amount, on the same scale in every row. */
function Bar({ fraction, used }: { fraction: number; used: boolean }): JSX.Element {
  return (
    <svg viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true" className="h-1.5 w-full">
      <rect width="100" height="6" className="fill-sunken" />
      <rect width={Math.max(3, fraction * 100)} height="6" className={used ? 'fill-art-hot' : 'fill-art-ink-soft'} />
    </svg>
  );
}

function FuelTable({ title, rows }: { title: string; rows: readonly Row[] }): JSX.Element {
  return (
    <table className="w-full border-collapse text-left text-secondary">
      <caption className="pb-1 text-left text-secondary font-medium">{title}</caption>
      <tbody>
        {rows.map(row => (
          <tr key={row.level} className="border-t border-border">
            <td className="w-36 py-1.5 pr-3">
              {row.level}
              {row.usedFor && <span className="block text-caption text-muted">used for {row.usedFor}</span>}
            </td>
            <td className="py-1.5 pr-3">
              <Bar fraction={row.fraction} used={!!row.usedFor} />
            </td>
            <td className="w-24 py-1.5 text-right font-mono whitespace-nowrap">
              {row.amount}
              {row.note && <span className="block font-sans text-caption text-muted">{row.note}</span>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** How much fuel for how much heat, and what the vents and lid do. */
export function HeatPage(): JSX.Element {
  const [fuel, setFuel] = useState<Fuel>('heat-beads');
  const groups =
    fuel === 'heat-beads'
      ? HEAT_BEADS_FUEL.map(g => ({
          title: g.title,
          rows: g.rows.map(r => ({
            level: r.level,
            amount: `${r.kg} kg`,
            note: r.how,
            fraction: r.kg / 3.5,
            usedFor: r.usedFor,
          })),
        }))
      : WEBER_FUEL.map(g => ({
          title: g.title,
          rows: g.rows.map(r => ({
            level: r.level,
            amount: `${r.count[0]}–${r.count[1]}`,
            fraction: r.count[1] / 50,
            usedFor: r.usedFor,
          })),
        }));

  return (
    <div>
      <PageHeader title="Heat control" summary="The amount of fuel sets the heat. The vents only fine-tune it." />
      <div className="mt-4 grid gap-8 xl:grid-cols-12">
        <section aria-label="Fuel" className="xl:col-span-7">
          <div role="group" aria-label="Fuel" className="inline-flex gap-px rounded-md border border-border bg-border">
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
                  'h-7 px-2.5 text-caption font-medium first:rounded-l-md last:rounded-r-md',
                  fuel === key ? 'bg-foreground text-background' : 'bg-surface text-muted hover:text-foreground'
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="mt-3 grid gap-5">
            {groups.map(g => (
              <FuelTable key={g.title} title={g.title} rows={g.rows} />
            ))}
          </div>
          <p className="mt-3 text-caption text-muted">
            {fuel === 'heat-beads'
              ? 'Heat Beads’ own amounts for Classic briquettes. They don’t give a count: their briquettes are a different size to Weber’s.'
              : 'Weber’s counts for a 57 cm kettle, for Weber briquettes. A full chimney holds fewer big briquettes, so go by count, not by chimney.'}{' '}
            If it runs hot or cool, adjust by a handful next time.
          </p>
        </section>
        <dl className="xl:col-span-5">
          {HEAT_RULES.map(rule => (
            <div key={rule.title} className="border-t border-border py-2 first:border-t-0 first:pt-0">
              <dt className="text-secondary font-medium">{rule.title}</dt>
              <dd className="text-secondary text-muted">{rule.text}</dd>
            </div>
          ))}
        </dl>
      </div>
      <NextLesson from="heat" />
    </div>
  );
}
