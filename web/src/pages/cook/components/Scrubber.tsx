import type { JSX, KeyboardEvent } from 'react';
import clsx from 'clsx';
import { Icon } from '@/components/Graphics/Icon';
import type { Scrubber as ScrubberState } from '@/pages/cook/hooks/useScrubber';

interface ScrubberProps {
  scrubber: ScrubberState;
  titles: readonly string[];
  /** Number every step under the slider. Default true. */
  ticks?: boolean;
}

/**
 * The cook's timeline under the drawing: play, a slider that moves the
 * drawing continuously between steps, and a numbered tick for each step.
 */
export function Scrubber({ scrubber, titles, ticks = true }: ScrubberProps): JSX.Element {
  const { pos, playing, scrub, settle, goTo, togglePlay } = scrubber;
  const count = titles.length;
  const at = Math.round(pos);

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>): void => {
    const to = { ArrowRight: at + 1, ArrowUp: at + 1, ArrowLeft: at - 1, ArrowDown: at - 1, Home: 0, End: count - 1 }[
      e.key
    ];
    if (to === undefined) return;
    e.preventDefault();
    goTo(to);
  };

  return (
    <div className={clsx('flex gap-2 pt-2', ticks ? 'items-start' : 'items-center')}>
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? 'Pause' : 'Play through the steps'}
        aria-pressed={playing}
        className="grid size-8 shrink-0 place-items-center rounded-md border border-border bg-surface text-foreground hover:bg-sunken"
      >
        <Icon name={playing ? 'pause' : 'play'} className="size-4" />
      </button>
      <div className="min-w-0 flex-1">
        <input
          type="range"
          min={0}
          max={count - 1}
          step="any"
          value={pos}
          aria-label="Step"
          aria-valuetext={`Step ${at + 1} of ${count}: ${titles[at] ?? ''}`}
          onChange={e => scrub(Number(e.target.value))}
          onPointerUp={settle}
          onBlur={() => {
            if (pos !== at) settle();
          }}
          onKeyDown={onKeyDown}
          className="block h-6 w-full cursor-ew-resize accent-accent"
        />
        <ol className={clsx('flex justify-between px-1', !ticks && 'hidden')} aria-label="Jump to a step">
          {titles.map((title, i) => (
            <li key={title}>
              <button
                type="button"
                title={title}
                aria-label={`Jump to ${i + 1}`}
                onClick={() => goTo(i)}
                className={clsx(
                  'grid h-5 min-w-4 place-items-center rounded-sm font-mono text-micro',
                  i === at ? 'font-medium text-accent' : 'text-muted hover:text-foreground'
                )}
              >
                {i + 1}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
