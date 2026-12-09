import type { JSX } from 'react';
import clsx from 'clsx';
import { NextLesson } from '@/components/Layout/NextLesson';
import { PageHeader } from '@/components/Layout/PageHeader';
import { WOOD_HOW_TO, WOOD_NEVER, WOODS } from '@/lib/guide/reference';

/** Smoking woods as specimen cards, strength on a five-step meter. */
export function WoodPage(): JSX.Element {
  return (
    <div className="mx-auto max-w-wide px-4 pt-8 pb-12 sm:px-8">
      <PageHeader
        lessonKey="wood"
        title="Smoking wood guide"
        summary="Match the wood’s strength to the meat. Cherry is the safe all-rounder; strong woods go in one or two chunks at a time."
      />
      <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {WOODS.map((w, i) => (
          <li key={w.name} className="flex flex-col rounded-lg border border-border bg-surface p-4">
            <div className="flex items-start justify-between gap-2">
              <span className="font-mono text-micro text-muted">No. {String(i + 1).padStart(2, '0')}</span>
              <span className="flex flex-wrap justify-end gap-1">
                {w.native && (
                  <span className="rounded-full bg-sunken px-2 py-0.5 text-micro font-semibold">Australian native</span>
                )}
                {w.region && (
                  <span className="rounded-full bg-foreground px-2 py-0.5 text-micro font-semibold text-background">
                    {w.region}
                  </span>
                )}
              </span>
            </div>
            <h2 className="mt-2 text-title font-bold">{w.name}</h2>
            <div role="img" aria-label={`Strength ${w.level} out of 5`} className="mt-3 flex gap-1">
              {[1, 2, 3, 4, 5].map(m => (
                <span
                  key={m}
                  className={clsx(
                    'h-2 flex-1 rounded-full',
                    m <= w.level ? 'origin-left bg-art-wood motion-safe:animate-grow' : 'bg-sunken'
                  )}
                />
              ))}
            </div>
            <span className="mt-1 font-mono text-micro font-semibold tracking-wide text-muted uppercase">
              {w.strength}
            </span>
            <p className="mt-3 text-caption font-semibold">Best with: {w.bestWith}</p>
            <p className="mt-1 text-caption text-muted">{w.text}</p>
          </li>
        ))}
      </ul>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <section aria-labelledby="wood-how" className="rounded-lg bg-sunken p-6">
          <h2 id="wood-how" className="text-title font-bold">
            How to use it
          </h2>
          <ul className="mt-3 grid list-disc gap-1.5 pl-5">
            {WOOD_HOW_TO.map(t => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="wood-never" className="rounded-lg border-2 border-danger p-6">
          <h2 id="wood-never" className="text-title font-bold text-danger">
            Never burn these
          </h2>
          <ul className="mt-3 grid list-disc gap-1.5 pl-5">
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
