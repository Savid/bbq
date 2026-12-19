import type { JSX } from 'react';
import clsx from 'clsx';
import type { IconName } from '@/lib/guide/lessons';
import type { IconProps } from './Icon.types';

const PATHS: Record<IconName, readonly string[]> = {
  kettle: ['M4 12a8 6 0 0 1 16 0z', 'M5 12a7 6 0 0 0 14 0', 'M9 17.5 7 22M15 17.5l2 4.5M12 4v2'],
  light: ['M8 11h8v10H8z', 'M16 14h3v4h-3', 'M12 3c2.2 2 2.2 4.3 0 6-2.2-1.7-2.2-4 0-6z'],
  steak: ['M5 14c-1-5 4-9 9-8.5s7 4.5 5.5 8.5-6 5.5-10 5-4-2-4.5-5z', 'M9 13c2 1.5 5 1.5 7-1'],
  lamb: [
    'M3.5 14c0-3.6 2.8-6.3 6.3-6.3s6.2 2.6 6.2 6-2.8 5.8-6.3 5.8-6.2-2-6.2-5.5z',
    'M7 14.2c0-1.8 1.4-3 3-3s3 1.2 3 2.9-1.4 2.9-3 2.9-3-1-3-2.8z',
    'M15.5 11 20 6.5M19 5l2.5 2.5',
  ],
  chicken: ['M4 13c0-4 3.5-6.5 8-6.5s8 2.5 8 6-3.5 6-8.5 6S4 16.5 4 13z', 'M4.5 12 2 10.5M6 16.5 4.5 19M15 18.5l1 2.5'],
  pork: [
    'M4.5 13a7.5 6.5 0 1 0 15 0 7.5 6.5 0 1 0-15 0z',
    'M7 8.2 5.5 4l4 2.4M17 8.2 18.5 4l-4 2.4',
    'M9.3 15a2.7 2 0 1 0 5.4 0 2.7 2 0 1 0-5.4 0z',
    'M11.1 15h.01M12.9 15h.01',
  ],
  ribs: ['M6 8h8a3 3 0 0 1 3 3v3a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-3a3 3 0 0 1 3-3z', 'M17 10h4M17 13h4M17 16h4'],
  corn: [
    'M7.5 16.5c-1.8-1.8-.4-6.3 3-9.6s7.8-4.8 9.6-3c1.8 1.8.4 6.3-3 9.6s-7.8 4.8-9.6 3z',
    'M10 10.5l3.5 3.5M13 7.5l3.5 3.5',
    'M7.5 16.5 3 21M8 12c-2.5 1-4 4-4.5 7.5 3.5-.5 6.5-2 7.5-4.5',
  ],
  tray: ['M3 14h18l-2.5 5h-13z', 'M12 4c1.8 2.4 1.8 4.4 0 6-1.8-1.6-1.8-3.6 0-6z'],
  heat: ['M4 17a8 8 0 1 1 16 0', 'M12 17l4.5-5', 'M12 15.8a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z'],
  temps: ['M10 13.5V5a2 2 0 0 1 4 0v8.5a4 4 0 1 1-4 0z', 'M12 9v7'],
  wood: [
    'M6 7a3 5 0 1 0 0 10 3 5 0 0 0 0-10z',
    'M6 7h12a3 5 0 0 1 0 10H6',
    'M6 10.7a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6z',
  ],
  fix: ['M15 3.5a5 5 0 0 0-4.6 6.9L3.5 17.3a2.2 2.2 0 0 0 3.2 3.2l6.9-6.9A5 5 0 0 0 20.5 9l-3 1.3-3-3z'],
  plan: ['M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16z', 'M12 9v4l3 2M9 2h6'],
  finish: ['M12 3v8', 'M6.5 7a8 8 0 1 0 11 0'],
  flame: ['M12 3c4 4 6 7 6 10a6 6 0 0 1-12 0c0-2 1-4 3-5 0 2 1 3 2 3 0-3 0-5 1-8z'],
  book: ['M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z', 'M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5'],
  x: ['M6 6l12 12M18 6 6 18'],
  arrow: ['M5 12h14', 'M13 6l6 6-6 6'],
  back: ['M19 12H5', 'M11 6l-6 6 6 6'],
  play: ['M7 4.5v15l12.5-7.5z'],
  pause: ['M8 5v14M16 5v14'],
  sun: [
    'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z',
    'M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
  ],
};

/** A line icon drawn in the text colour. */
export function Icon({ name, className }: IconProps): JSX.Element {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={clsx('shrink-0', className ?? 'size-5')}
    >
      {PATHS[name].map(d => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
