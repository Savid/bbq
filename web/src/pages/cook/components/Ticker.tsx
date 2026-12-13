import type { JSX } from 'react';

/**
 * Text whose changed characters roll up into place, like a flip clock: each
 * character is keyed by its place from the right, so only the ones that
 * differ from last time mount again and play the tick. Screen readers read the
 * whole text once.
 */
export function Ticker({ text }: { text: string }): JSX.Element {
  const chars = [...text];
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex overflow-y-clip whitespace-pre">
        {chars.map((char, i) => (
          <span key={`${chars.length - i}:${char}`} className="inline-block motion-safe:animate-tick">
            {char}
          </span>
        ))}
      </span>
    </>
  );
}
