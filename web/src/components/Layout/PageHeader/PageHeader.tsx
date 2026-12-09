import type { JSX } from 'react';
import type { PageHeaderProps } from './PageHeader.types';

/** A page's title block: title, summary, a spec strip and the prep note. */
export function PageHeader({ title, summary, stats, before }: PageHeaderProps): JSX.Element {
  return (
    <header className="flex flex-col gap-2 pt-5">
      <h1 className="text-display">{title}</h1>
      {summary && <p className="max-w-narrow text-muted">{summary}</p>}
      {stats && (
        <dl className="mt-1 grid grid-cols-2 overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3 lg:grid-cols-5">
          {stats.map(stat => (
            <div key={stat.label} className="-mr-px -mb-px border-r border-b border-border bg-surface px-3 py-2">
              <dt className="text-caption text-muted">{stat.label}</dt>
              <dd className="text-secondary font-medium">{stat.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {before && (
        <details className="group rounded-lg border border-border bg-surface">
          <summary className="flex h-8 cursor-pointer list-none items-center gap-2 px-3 text-secondary font-medium [&::-webkit-details-marker]:hidden">
            <span aria-hidden="true" className="text-muted transition-transform duration-150 group-open:rotate-90">
              ›
            </span>
            Before you start
          </summary>
          <p className="max-w-narrow px-3 pb-2.5 pl-7 text-secondary">{before}</p>
        </details>
      )}
    </header>
  );
}
