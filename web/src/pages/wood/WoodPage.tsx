import { useState, type JSX } from 'react';
import clsx from 'clsx';
import { NextLesson } from '@/components/Layout/NextLesson';
import { PageHeader } from '@/components/Layout/PageHeader';
import { WOOD_HOW_TO, WOOD_NEVER, WOODS } from '@/lib/guide/reference';

const MEATS = ['Beef', 'Pork', 'Lamb', 'Chicken', 'Seafood'] as const;
type Meat = (typeof MEATS)[number] | 'Any';

/** What are you smoking? Pick the meat and the table keeps only the woods for it, mildest first. */
export function WoodPage(): JSX.Element {
  const [meat, setMeat] = useState<Meat>('Any');
  const woods =
    meat === 'Any'
      ? WOODS
      : WOODS.filter(w => w.bestWith.toLowerCase().includes(meat.toLowerCase())).toSorted((a, b) => a.level - b.level);
  return (
    <div>
      <PageHeader
        title="Smoking wood guide"
        summary="Match the wood’s strength to the meat. Cherry is the safe all-rounder; strong woods go in one or two chunks at a time."
      />
      <div role="group" aria-label="What are you smoking?" className="mt-4">
        <p className="text-caption text-muted">What are you smoking?</p>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {(['Any', ...MEATS] as const).map(m => (
            <button
              key={m}
              type="button"
              aria-pressed={meat === m}
              onClick={() => setMeat(m)}
              className={clsx(
                'h-9 rounded-md border px-3 text-secondary font-medium',
                meat === m
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-border bg-surface hover:border-border-strong'
              )}
            >
              {m}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="mt-2 text-caption text-muted">
          {meat === 'Any'
            ? `All ${WOODS.length} woods.`
            : `${woods.length} woods for ${meat.toLowerCase()}, mildest first.`}
        </p>
      </div>
      <table className="mt-2 w-full border-collapse text-left text-secondary">
        <thead>
          <tr className="border-b border-border text-caption text-muted">
            <th className="py-1.5 pr-3 font-medium">Wood</th>
            <th className="py-1.5 pr-3 font-medium">Strength</th>
            <th className="py-1.5 pr-3 font-medium max-md:hidden">Best with</th>
            <th className="py-1.5 font-medium max-lg:hidden">Notes</th>
          </tr>
        </thead>
        <tbody>
          {woods.map(w => (
            <tr key={w.name} className="border-b border-border align-top">
              <td className="py-1.5 pr-3">
                <span className="font-medium">{w.name}</span>
                {(w.native || w.region) && (
                  <span className="block text-caption text-muted">
                    {[w.native && 'Australian native', w.region && `${w.region} only`].filter(Boolean).join(' · ')}
                  </span>
                )}
                <span className="block text-caption text-muted md:hidden">{w.bestWith}</span>
              </td>
              <td className="py-1.5 pr-3">
                <span role="img" aria-label={`Strength ${w.level} out of 5`} className="flex gap-0.5 pt-1.5">
                  {[1, 2, 3, 4, 5].map(m => (
                    <span
                      key={m}
                      className={clsx('h-1.5 w-3 rounded-sm', m <= w.level ? 'bg-art-wood' : 'bg-sunken')}
                    />
                  ))}
                </span>
                <span className="mt-1 block text-caption text-muted">{w.strength}</span>
              </td>
              <td className="py-1.5 pr-3 max-md:hidden">{w.bestWith}</td>
              <td className="py-1.5 text-muted max-lg:hidden">{w.text}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section aria-labelledby="wood-how">
          <h2 id="wood-how" className="text-title">
            How to use it
          </h2>
          <ul className="mt-1 grid list-disc gap-1 pl-4 text-secondary marker:text-muted">
            {WOOD_HOW_TO.map(t => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="wood-never" className="border-l-2 border-danger pl-4">
          <h2 id="wood-never" className="text-title text-danger">
            Never burn these
          </h2>
          <ul className="mt-1 grid list-disc gap-1 pl-4 text-secondary marker:text-danger">
            {WOOD_NEVER.map(t => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>
      </div>
      <NextLesson from="wood" />
    </div>
  );
}
