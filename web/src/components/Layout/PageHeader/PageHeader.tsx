import type { JSX } from 'react';
import type { PageHeaderProps } from './PageHeader.types';

/** A page's title block: title and summary. */
export function PageHeader({ title, summary }: PageHeaderProps): JSX.Element {
  return (
    <header className="flex flex-col gap-2 pt-5">
      <h1 className="text-display">{title}</h1>
      {summary && <p className="max-w-narrow text-muted">{summary}</p>}
    </header>
  );
}
