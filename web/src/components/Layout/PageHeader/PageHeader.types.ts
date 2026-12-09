import type { ReactNode } from 'react';

export interface PageHeaderProps {
  title: string;
  summary?: ReactNode;
  /** The cook at a glance: fuel, heat, time and so on. */
  stats?: readonly { label: string; value: string }[];
  /** Prep that happens before the fire, folded away. */
  before?: string;
}
