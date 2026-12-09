import { useEffect, useState, type JSX } from 'react';
import { KettleStage } from '@/components/Graphics/KettleStage';
import { NextLesson } from '@/components/Layout/NextLesson';
import { PageHeader } from '@/components/Layout/PageHeader';
import { PARTS, PARTS_STATE } from '@/lib/guide/parts';

/**
 * Every part of the Master-Touch, laid out like a product manual: numbered
 * on the drawings, indexed beside them, the picked part open in the index.
 */
export function KettlePage(): JSX.Element {
  const [selected, setSelected] = useState(1);
  const part = PARTS[selected] ?? PARTS[0];
  const pick = (i: number): void => setSelected((i + PARTS.length) % PARTS.length);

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
    <div>
      <PageHeader
        title="Know your kettle"
        summary="Every part of the 57 cm Master-Touch and what it’s for. Pick a number on either drawing, or a part in the index."
      />
      <section aria-label="Parts" className="mt-4 flex flex-col gap-4 lg:flex-row-reverse lg:items-start">
        <div className="sticky top-21 z-10 -mx-4 bg-background px-4 pb-2 lg:top-14 lg:mx-0 lg:min-w-0 lg:flex-1 lg:px-0 lg:pb-0">
          <KettleStage
            state={PARTS_STATE}
            parts={{ list: PARTS, selected, onSelect: pick }}
            onSwipe={dir => pick(selected + dir)}
          />
        </div>
        <div className="lg:w-steps lg:shrink-0">
          <p className="flex h-7 items-center text-caption text-muted">
            Part {selected + 1} of {PARTS.length}
          </p>
          <ol className="mt-1 overflow-hidden rounded-lg border border-border bg-surface">
            {PARTS.map((p, i) =>
              i === selected ? (
                <li
                  key={p.name}
                  aria-current="true"
                  className="relative border-t border-border p-3 before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-accent first:border-t-0"
                >
                  <div className="flex gap-2.5">
                    <span className="grid size-5 shrink-0 place-items-center rounded-full bg-accent font-mono text-micro font-medium text-accent-foreground">
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1 motion-safe:animate-fade-in">
                      <h2 className="text-title">{p.name}</h2>
                      <p className="mt-1">{p.text}</p>
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => pick(selected - 1)}
                          className="h-8 rounded-md border border-border px-2.5 text-secondary font-medium hover:bg-sunken"
                        >
                          Back
                        </button>
                        <button
                          type="button"
                          onClick={() => pick(selected + 1)}
                          className="h-8 rounded-md bg-accent px-3 text-secondary font-medium text-accent-foreground"
                        >
                          Next part
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ) : (
                <li key={p.name} className="border-t border-border first:border-t-0">
                  <button
                    type="button"
                    onClick={() => pick(i)}
                    className="flex h-8 w-full items-center gap-2.5 px-3 text-left text-secondary hover:bg-sunken"
                  >
                    <span className="grid size-5 shrink-0 place-items-center rounded-full border border-border font-mono text-micro text-muted">
                      {i + 1}
                    </span>
                    {p.name}
                  </button>
                </li>
              )
            )}
          </ol>
        </div>
      </section>
      <NextLesson from="kettle" />
    </div>
  );
}
