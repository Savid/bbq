import type { ReactNode } from 'react';
import type { LessonKey } from '@/lib/guide/lessons';

export interface PageHeaderProps {
  /** The lesson this page teaches; names its section in the eyebrow. */
  lessonKey: LessonKey;
  title: string;
  summary?: ReactNode;
  /** The cook at a glance: fuel, heat, time and so on. */
  stats?: readonly { label: string; value: string }[];
  /** Prep that happens before the fire, folded away. */
  before?: string;
}
