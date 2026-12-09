import type { CookKey } from '@/lib/guide/cooks';

export interface CookPageProps {
  /** The cook this page steps through: lighting the chimney, or one of the four cooks. */
  cook: CookKey;
}
