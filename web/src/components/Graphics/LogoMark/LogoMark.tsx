import type { JSX } from 'react';
import clsx from 'clsx';
import type { LogoMarkProps } from './LogoMark.types';

/**
 * The mark: a kettle in silhouette on an ink tile, the lid lifted off the
 * bowl by one line of ember. No words.
 */
export function LogoMark({ className }: LogoMarkProps): JSX.Element {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={clsx('shrink-0', className ?? 'size-7')}>
      <rect width="48" height="48" rx="10" className="fill-foreground" />
      <g className="fill-background">
        <path d="M10 22.5a14 13 0 0 1 28 0z" />
        <rect x="20" y="6.5" width="8" height="3" rx="1" />
        <path d="M11 27.5h26a13 10 0 0 1-26 0z" />
      </g>
      <rect x="8" y="24" width="32" height="2" className="fill-art-hot" />
      <path
        d="M16 35.5 12.5 43M32 35.5l3.5 7.5M24 38v5"
        strokeWidth={2.4}
        strokeLinecap="round"
        className="stroke-background"
      />
    </svg>
  );
}
