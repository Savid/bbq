import type { LessonKey } from '@/lib/guide/lessons';

export interface NextLessonProps {
  /** The page it sits on; it links to the one after. */
  from: LessonKey;
}
