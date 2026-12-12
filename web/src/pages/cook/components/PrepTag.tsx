import type { JSX } from 'react';

/** Marks a step that gets the food ready, away from the fire. */
export function PrepTag(): JSX.Element {
  return (
    <span className="mr-1.5 inline-block rounded-sm border border-border-strong px-1 align-middle font-mono text-micro font-medium text-muted">
      Prep
    </span>
  );
}
