import type { JSX } from 'react';
import { Link } from '@tanstack/react-router';
import { Icon } from '@/components/Graphics/Icon';
import { nextLesson } from '@/lib/guide/lessons';
import type { NextLessonProps } from './NextLesson.types';

/** The way on to the next lesson, at the foot of a page. */
export function NextLesson({ from }: NextLessonProps): JSX.Element {
  const next = nextLesson(from);
  return (
    <div className="mt-16 flex justify-end">
      <Link
        to={next.path}
        className="group flex items-center gap-4 rounded-lg border border-border bg-surface py-3 pr-4 pl-5 transition-colors hover:border-accent"
      >
        <span className="flex flex-col">
          <span className="font-mono text-micro font-semibold tracking-wide text-muted uppercase">Next up</span>
          <span className="font-display text-title font-bold">{next.name}</span>
        </span>
        <span className="grid size-11 place-items-center rounded-full bg-accent text-accent-foreground transition-transform group-hover:translate-x-1">
          <Icon name="arrow" />
        </span>
      </Link>
    </div>
  );
}
