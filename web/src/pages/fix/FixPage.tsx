import type { JSX } from 'react';
import { NextLesson } from '@/components/Layout/NextLesson';
import { PageHeader } from '@/components/Layout/PageHeader';
import { FIXES } from '@/lib/guide/reference';

/** The usual problems, one line each; open one for why it happens and what to do. */
export function FixPage(): JSX.Element {
  return (
    <div>
      <PageHeader
        title="Fix it"
        summary="The usual problems, why they happen and what to do. Small changes, then wait 15 minutes before changing anything else."
      />
      <div className="mt-4 max-w-page overflow-hidden rounded-lg border border-border bg-surface">
        {FIXES.map((fix, i) => (
          <details key={fix.problem} open={i < 2} className="group border-t border-border first:border-t-0">
            <summary className="flex h-9 cursor-pointer list-none items-center gap-2.5 px-3 hover:bg-sunken [&::-webkit-details-marker]:hidden">
              <span
                aria-hidden="true"
                className="w-3 text-muted transition-transform duration-150 group-open:rotate-90"
              >
                ›
              </span>
              <h2 className="flex-1 text-secondary font-medium">{fix.problem}</h2>
              <span className="text-caption text-muted max-sm:hidden">{fix.why}</span>
            </summary>
            <div className="px-3 pb-3 pl-8 text-secondary">
              <p className="text-muted sm:hidden">{fix.why}</p>
              <ul className="mt-1 grid list-disc gap-0.5 pl-4 marker:text-muted">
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
