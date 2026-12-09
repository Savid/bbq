import type { JSX } from 'react';
import { Icon } from '@/components/Graphics/Icon';
import { groupOf, lesson } from '@/lib/guide/lessons';
import type { PageHeaderProps } from './PageHeader.types';

/** A page's title block: section eyebrow, title, summary, spec strip and the prep note. */
export function PageHeader({ lessonKey, title, summary, stats, before }: PageHeaderProps): JSX.Element {
  const group = groupOf(lessonKey);
  const index = group.lessons.indexOf(lessonKey) + 1;

  return (
    <header className="flex flex-col gap-3 motion-safe:animate-rise-in">
      <p className="flex items-center gap-2 font-mono text-micro font-semibold tracking-wide text-accent uppercase">
        <Icon name={lesson(lessonKey).icon} className="size-4" />
        {group.name}
        {group.lessons.length > 1 && (
          <span className="text-muted">
            {String(index).padStart(2, '0')} / {String(group.lessons.length).padStart(2, '0')}
          </span>
        )}
      </p>
      <h1 className="text-heading font-black lg:text-display">{title}</h1>
      {summary && <p className="max-w-narrow text-lead text-muted">{summary}</p>}
      {stats && (
        <dl className="-mx-4 mt-2 flex snap-x scroll-px-4 gap-px overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-5 sm:overflow-hidden sm:rounded-md sm:border sm:border-border sm:bg-border sm:px-0">
          {stats.map(stat => (
            <div
              key={stat.label}
              className="flex min-w-36 shrink-0 snap-start flex-col gap-0.5 rounded-md bg-surface px-3.5 py-2.5 max-sm:mr-2 max-sm:border max-sm:border-border sm:min-w-0 sm:rounded-none"
            >
              <dt className="font-mono text-micro font-semibold tracking-wide text-muted uppercase">{stat.label}</dt>
              <dd className="font-semibold">{stat.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {before && (
        <details className="group mt-1 rounded-md border border-border bg-surface">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2.5 px-4 py-2 font-semibold [&::-webkit-details-marker]:hidden">
            <Icon name="book" className="size-4.5 text-accent" />
            Before you start
            <span aria-hidden="true" className="ml-auto text-muted transition-transform group-open:rotate-180">
              ▾
            </span>
          </summary>
          <p className="max-w-narrow px-4 pb-3 pl-11">{before}</p>
        </details>
      )}
    </header>
  );
}
