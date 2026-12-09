import type { JSX } from 'react';
import { NextLesson } from '@/components/Layout/NextLesson';
import { PageHeader } from '@/components/Layout/PageHeader';
import { FIXES } from '@/lib/guide/reference';

/** The usual problems: why they happen and what to do. */
export function FixPage(): JSX.Element {
  return (
    <div className="mx-auto max-w-wide px-4 pt-8 pb-12 sm:px-8">
      <PageHeader
        lessonKey="fix"
        title="Fix it"
        summary="The usual problems, why they happen and what to do. Small changes, then wait 15 minutes before changing anything else."
      />
      <div className="mt-8 grid items-start gap-3 md:grid-cols-2">
        {FIXES.map((fix, i) => (
          <details
            key={fix.problem}
            open={i < 2}
            className="group rounded-lg border-2 border-border bg-surface transition-colors open:border-accent"
          >
            <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
              <span className="font-mono text-micro text-muted">{String(i + 1).padStart(2, '0')}</span>
              <h2 className="flex-1 text-title font-bold">{fix.problem}</h2>
              <span
                aria-hidden="true"
                className="grid size-8 place-items-center rounded-full bg-sunken text-lead transition-transform group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <div className="px-4 pb-4 pl-12">
              <p className="text-caption text-muted italic">{fix.why}</p>
              <ul className="mt-2 grid list-disc gap-1 pl-5">
                {fix.fixes.map(f => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          </details>
        ))}
      </div>
      <NextLesson from="fix" />
    </div>
  );
}
