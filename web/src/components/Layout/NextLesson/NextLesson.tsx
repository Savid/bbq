import type { JSX } from 'react';
import { Link } from '@tanstack/react-router';
import { Icon } from '@/components/Graphics/Icon';
import { nextLesson } from '@/lib/guide/lessons';
import type { NextLessonProps } from './NextLesson.types';

/** The way on to the next lesson, at the foot of a page. */
export function NextLesson({ from }: NextLessonProps): JSX.Element {
  const next = nextLesson(from);
  return (
    <div className="mt-8 flex justify-end border-t border-border pt-3">
      <Link
        to={next.path}
        className="group flex items-center gap-2 rounded-md px-2 py-1 text-secondary hover:bg-sunken"
      >
        <span className="text-muted">Next</span>
        <span className="font-medium">{next.name}</span>
        <Icon
          name="arrow"
          className="size-4 text-muted transition-transform duration-150 group-hover:translate-x-0.5"
        />
      </Link>
    </div>
  );
}
