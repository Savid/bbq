import type { IconName } from '@/lib/guide/lessons';

export interface IconProps {
  name: IconName;
  /** Tailwind size class; defaults to size-5. */
  className?: string;
}
