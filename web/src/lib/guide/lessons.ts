/** The guide's pages, in reading order, and the four groups the navigation shows. */

export type LessonKey =
  | 'kettle'
  | 'light'
  | 'steak'
  | 'lamb-chops'
  | 'chicken'
  | 'pork'
  | 'ham'
  | 'short-ribs'
  | 'corn'
  | 'drip-tray'
  | 'heat'
  | 'temps'
  | 'wood'
  | 'fix'
  | 'plan'
  | 'finish';

export type IconName =
  | 'kettle'
  | 'light'
  | 'steak'
  | 'lamb'
  | 'chicken'
  | 'pork'
  | 'ham'
  | 'ribs'
  | 'corn'
  | 'tray'
  | 'heat'
  | 'temps'
  | 'wood'
  | 'fix'
  | 'plan'
  | 'finish'
  | 'flame'
  | 'book'
  | 'x'
  | 'arrow'
  | 'back'
  | 'sun'
  | 'play'
  | 'pause';

type LessonPath =
  | '/kettle'
  | '/light'
  | '/steak'
  | '/lamb-chops'
  | '/chicken'
  | '/pork'
  | '/ham'
  | '/short-ribs'
  | '/corn'
  | '/drip-tray'
  | '/heat'
  | '/temps'
  | '/wood'
  | '/fix'
  | '/plan'
  | '/finish';

export interface Lesson {
  key: LessonKey;
  /** Short name, for navigation and the browser tab. */
  name: string;
  icon: IconName;
  path: LessonPath;
}

const LESSONS: readonly Lesson[] = [
  { key: 'kettle', name: 'Kettle', icon: 'kettle', path: '/kettle' },
  { key: 'light', name: 'Light it', icon: 'light', path: '/light' },
  { key: 'steak', name: 'Steak', icon: 'steak', path: '/steak' },
  { key: 'lamb-chops', name: 'Lamb chops', icon: 'lamb', path: '/lamb-chops' },
  { key: 'chicken', name: 'Chicken', icon: 'chicken', path: '/chicken' },
  { key: 'pork', name: 'Pork', icon: 'pork', path: '/pork' },
  { key: 'ham', name: 'Ham', icon: 'ham', path: '/ham' },
  { key: 'short-ribs', name: 'Short ribs', icon: 'ribs', path: '/short-ribs' },
  { key: 'corn', name: 'Corn', icon: 'corn', path: '/corn' },
  { key: 'drip-tray', name: 'Drip tray', icon: 'tray', path: '/drip-tray' },
  { key: 'heat', name: 'Heat', icon: 'heat', path: '/heat' },
  { key: 'temps', name: 'Temps', icon: 'temps', path: '/temps' },
  { key: 'wood', name: 'Wood', icon: 'wood', path: '/wood' },
  { key: 'fix', name: 'Fix it', icon: 'fix', path: '/fix' },
  { key: 'plan', name: 'Planner', icon: 'plan', path: '/plan' },
  { key: 'finish', name: 'Shut down', icon: 'finish', path: '/finish' },
];

type GroupKey = 'basics' | 'cook' | 'look' | 'plan';

export interface Group {
  key: GroupKey;
  name: string;
  icon: IconName;
  lessons: readonly LessonKey[];
}

export const GROUPS: readonly Group[] = [
  {
    key: 'cook',
    name: 'Cook',
    icon: 'flame',
    lessons: ['steak', 'lamb-chops', 'chicken', 'pork', 'ham', 'short-ribs', 'corn'],
  },
  { key: 'basics', name: 'Basics', icon: 'kettle', lessons: ['light', 'kettle', 'drip-tray', 'heat', 'finish'] },
  { key: 'look', name: 'Look up', icon: 'book', lessons: ['temps', 'wood', 'fix'] },
  { key: 'plan', name: 'Plan', icon: 'plan', lessons: ['plan'] },
];

export function lesson(key: LessonKey): Lesson {
  const found = LESSONS.find(l => l.key === key);
  if (!found) throw new Error(`no lesson ${key}`);
  return found;
}

/** The lesson after this one, wrapping round to the first. */
export function nextLesson(key: LessonKey): Lesson {
  const i = LESSONS.findIndex(l => l.key === key);
  return LESSONS[(i + 1) % LESSONS.length] ?? lesson('kettle');
}

export function groupOf(key: LessonKey): Group {
  const found = GROUPS.find(g => g.lessons.includes(key));
  if (!found) throw new Error(`no group holds ${key}`);
  return found;
}

/** The lesson a path names, if any. */
export function lessonAt(pathname: string): Lesson | undefined {
  return LESSONS.find(l => l.path === pathname);
}
