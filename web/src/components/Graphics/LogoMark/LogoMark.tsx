import { useId, type JSX } from 'react';
import clsx from 'clsx';
import type { LogoMarkProps } from './LogoMark.types';

/**
 * The mark: a kettle on a firebox-dark tile, fire glowing through the seam
 * between lid and bowl, smoke curling off the vent. No words.
 */
export function LogoMark({ className }: LogoMarkProps): JSX.Element {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const seam = `${id}-seam`;
  const glow = `${id}-glow`;

  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={clsx('shrink-0 overflow-visible', className ?? 'size-11')}>
      <defs>
        <linearGradient id={seam} x1="0" x2="1">
          <stop offset="0" stopColor="currentColor" className="text-art-ember-deep" />
          <stop offset="0.5" stopColor="currentColor" className="text-art-flame-tip" />
          <stop offset="1" stopColor="currentColor" className="text-art-ember-deep" />
        </linearGradient>
        <radialGradient id={glow}>
          <stop offset="0" stopColor="currentColor" stopOpacity={0.8} className="text-art-glow" />
          <stop offset="1" stopColor="currentColor" stopOpacity={0} className="text-art-ember" />
        </radialGradient>
      </defs>
      <rect width="48" height="48" rx="12" className="fill-stage" />
      <ellipse
        cx="24"
        cy="25.8"
        rx="22"
        ry="7"
        fill={`url(#${glow})`}
        className="origin-center transform-fill motion-safe:animate-breathe"
      />
      <g className="fill-stage-foreground">
        <path d="M8 23.5a16 15 0 0 1 32 0z" />
        <rect x="19" y="5.5" width="10" height="3.4" rx="1.7" />
        <path d="M9 28h30a15 11 0 0 1-30 0z" />
      </g>
      <path d="M22 8.6v2.4M26 8.6v2.4" strokeWidth={1.6} className="stroke-stage-foreground" />
      <circle cx="31.5" cy="15.5" r="1.6" className="fill-stage" />
      <path
        d="M13 19.5a11.5 11 0 0 1 6-7"
        fill="none"
        strokeWidth={1.4}
        strokeLinecap="round"
        className="stroke-stage"
      />
      <rect x="6.5" y="24.6" width="35" height="2.4" rx="1.2" fill={`url(#${seam})`} />
      <path
        d="M15.5 36.5 11.5 45M32.5 36.5l4 8.5M24 39v6"
        strokeWidth={2.6}
        strokeLinecap="round"
        className="stroke-stage-foreground"
      />
      <path
        d="M31.5 12c-2-2.5 1.5-4 0-6.5"
        fill="none"
        strokeWidth={1.5}
        strokeLinecap="round"
        className="stroke-stage-muted motion-safe:animate-wisp"
      />
    </svg>
  );
}
