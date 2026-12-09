import { useEffect, useState, type JSX } from 'react';
import clsx from 'clsx';
import { KettleStage } from '@/components/Graphics/KettleStage';
import { NextLesson } from '@/components/Layout/NextLesson';
import { PageHeader } from '@/components/Layout/PageHeader';
import { PARTS, PARTS_STATE } from '@/lib/guide/parts';

/** Every part of the Master-Touch: pick a number on either drawing, or a part in the list. */
export function KettlePage(): JSX.Element {
  const [selected, setSelected] = useState(1);
  const [moved, setMoved] = useState<1 | -1 | 0>(0);
  const part = PARTS[selected] ?? PARTS[0];
  const pick = (i: number): void => {
    const next = (i + PARTS.length) % PARTS.length;
    setMoved(next > selected ? 1 : -1);
    setSelected(next);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const target = e.target instanceof HTMLElement ? e.target : null;
      if (target && /^(INPUT|SELECT|TEXTAREA)$/.test(target.tagName)) return;
      if (e.key === 'ArrowRight') pick(selected + 1);
      if (e.key === 'ArrowLeft') pick(selected - 1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  if (!part) throw new Error('no parts');

  return (
    <div className="mx-auto max-w-wide px-4 pt-8 pb-12 sm:px-8">
      <PageHeader
        lessonKey="kettle"
        title="Know your kettle"
        summary="Every part of the 57 cm Master-Touch and what it’s for. Tap a number on either drawing, or any part in the list."
      />
      <section aria-label="Parts" className="mt-8 flex flex-col gap-4 xl:flex-row">
        <div className="min-w-0 xl:flex-1">
          <KettleStage
            state={PARTS_STATE}
            parts={{ list: PARTS, selected, onSelect: pick }}
            onSwipe={dir => pick(selected + dir)}
          />
        </div>
        <div className="flex flex-col rounded-lg border border-border bg-surface p-5 shadow-lift xl:w-card xl:shrink-0">
          <div
            key={selected}
            aria-live="polite"
            className={clsx(
              'flex flex-1 flex-col gap-2',
              moved === 1 && 'motion-safe:animate-slide-in',
              moved === -1 && 'motion-safe:animate-slide-in-back'
            )}
          >
            <span aria-hidden="true" className="font-display text-display font-black text-accent italic">
              {String(selected + 1).padStart(2, '0')}
            </span>
            <p className="font-mono text-micro font-semibold tracking-wide text-muted uppercase">
              Part {selected + 1} of {PARTS.length}
            </p>
            <h2 className="text-heading font-bold">{part.name}</h2>
            <p className="text-lead">{part.text}</p>
          </div>
          <div className="mt-6 flex gap-2">
            <button
              type="button"
              onClick={() => pick(selected - 1)}
              className="min-h-12 flex-1 rounded-md border-2 border-border-strong font-semibold"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => pick(selected + 1)}
              className="min-h-12 flex-2 rounded-md bg-accent font-semibold text-accent-foreground shadow-ember"
            >
              Next part
            </button>
          </div>
        </div>
      </section>
      <ol className="mt-8 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {PARTS.map((p, i) => (
          <li key={p.name}>
            <button
              type="button"
              aria-pressed={i === selected}
              onClick={() => pick(i)}
              className={clsx(
                'grid size-full grid-cols-8 gap-x-3 rounded-md border-2 p-3 text-left transition-colors',
                i === selected ? 'border-accent bg-surface' : 'border-border hover:border-border-strong'
              )}
            >
              <span
                className={clsx(
                  'row-span-2 grid size-8 place-items-center rounded-full font-mono text-caption font-bold',
                  i === selected ? 'bg-accent text-accent-foreground' : 'bg-foreground text-background'
                )}
              >
                {i + 1}
              </span>
              <strong className="col-span-7">{p.name}</strong>
              <span className="col-span-7 line-clamp-2 text-caption text-muted">{p.text}</span>
            </button>
          </li>
        ))}
      </ol>
      <NextLesson from="kettle" />
    </div>
  );
}
