import { useState, type JSX } from 'react';
import clsx from 'clsx';
import { Icon } from '@/components/Graphics/Icon';
import { NextLesson } from '@/components/Layout/NextLesson';
import { PageHeader } from '@/components/Layout/PageHeader';
import { FIXES, type Fix, type FixArea } from '@/lib/guide/reference';

const AREAS: readonly FixArea[] = ['The fire', 'Smoke and gauges', 'The food'];

function Answer({ fix }: { fix: Fix }): JSX.Element {
  return (
    <div className="motion-safe:animate-fade-in">
      <p className="text-caption text-muted">Why</p>
      <p className="text-secondary">{fix.why}</p>
      <p className="mt-3 text-caption text-muted">Do this</p>
      <ol className="mt-1 grid gap-1.5">
        {fix.fixes.map((f, i) => (
          <li key={f} className="flex gap-2.5 text-secondary">
            <span className="grid size-5 shrink-0 place-items-center rounded-full border border-border-strong font-mono text-micro">
              {i + 1}
            </span>
            {f}
          </li>
        ))}
      </ol>
    </div>
  );
}

/**
 * What's going wrong? The usual problems grouped by where they show up; tap
 * one for why it happens and what to do: beside the list on a wide screen,
 * right under it on a phone.
 */
export function FixPage(): JSX.Element {
  const [picked, setPicked] = useState(FIXES[0]?.problem ?? '');
  const fix = FIXES.find(f => f.problem === picked) ?? FIXES[0];

  return (
    <div>
      <PageHeader
        title="What’s going wrong?"
        summary="Tap the problem. Small changes, then wait 15 minutes before changing anything else."
      />
      <div className="mt-4 grid items-start gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-6">
          {AREAS.map(area => (
            <section key={area} aria-labelledby={`fix-${area}`}>
              <h2 id={`fix-${area}`} className="text-caption font-medium text-muted">
                {area}
              </h2>
              <ul className="mt-1 overflow-hidden rounded-lg border border-border bg-surface">
                {FIXES.filter(f => f.area === area).map(f => {
                  const on = f.problem === fix?.problem;
                  return (
                    <li key={f.problem} className="border-t border-border first:border-t-0">
                      <button
                        type="button"
                        aria-expanded={on}
                        onClick={() => setPicked(f.problem)}
                        className={clsx(
                          'relative flex min-h-11 w-full items-center gap-2.5 px-3 text-left text-secondary',
                          on
                            ? 'bg-sunken font-medium before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-accent'
                            : 'hover:bg-sunken'
                        )}
                      >
                        <span className="flex-1">{f.problem}</span>
                        <Icon
                          name="arrow"
                          className={clsx(
                            'size-4 text-muted transition-transform duration-150',
                            on && 'rotate-90 lg:rotate-0'
                          )}
                        />
                      </button>
                      {on && (
                        <div className="border-t border-border p-3 lg:hidden">
                          <Answer fix={f} />
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
        {fix && (
          <section
            aria-label={fix.problem}
            className="rounded-lg border border-border bg-surface p-4 max-lg:hidden lg:sticky lg:top-14 lg:col-span-6"
          >
            <h2 className="text-heading">{fix.problem}</h2>
            <div key={fix.problem} className="mt-3">
              <Answer fix={fix} />
            </div>
          </section>
        )}
      </div>
      <NextLesson from="fix" />
    </div>
  );
}
