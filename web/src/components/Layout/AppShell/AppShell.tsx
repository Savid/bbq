import { useId, useState, type JSX } from 'react';
import clsx from 'clsx';
import { Link, useLocation } from '@tanstack/react-router';
import { TimerPill } from '@/components/Feedback/TimerPill';
import { Icon } from '@/components/Graphics/Icon';
import { LogoMark } from '@/components/Graphics/LogoMark';
import { useFuel } from '@/hooks/useFuel';
import { FUEL_KEYS, FUELS } from '@/lib/guide/fuel';
import { GROUPS, groupOf, lesson, lessonAt, type IconName, type LessonKey } from '@/lib/guide/lessons';
import type { AppShellProps } from './AppShell.types';

/** A lesson in the sidebar: the current one is marked with a bar and weight, not colour alone. */
function NavLink({ lessonKey }: { lessonKey: LessonKey }): JSX.Element {
  const l = lesson(lessonKey);
  return (
    <Link
      to={l.path}
      className="relative flex h-7 items-center gap-2 rounded-md px-2 text-secondary"
      activeProps={{
        className:
          'bg-sunken font-medium text-foreground before:absolute before:inset-y-1.5 before:-left-2 before:w-0.5 before:rounded-full before:bg-accent',
      }}
      inactiveProps={{ className: 'text-muted hover:bg-sunken hover:text-foreground' }}
    >
      <Icon name={l.icon} className="size-4" />
      {l.name}
    </Link>
  );
}

/** The fuel you're burning, for the whole site: every cook's amounts and lighting times follow it. */
function FuelPicker(): JSX.Element {
  const [fuel, setFuel] = useFuel();
  const id = useId();
  return (
    <div className="ml-auto flex shrink-0 items-center gap-1.5">
      <label htmlFor={id} className="text-caption text-muted max-sm:sr-only">
        Fuel
      </label>
      <select
        id={id}
        value={fuel.key}
        onChange={e => setFuel(e.target.value)}
        className="h-7 max-w-44 rounded-md border border-border-strong bg-surface px-1.5 text-caption font-medium hover:bg-sunken sm:max-w-none"
      >
        {FUEL_KEYS.map(key => (
          <option key={key} value={key}>
            {FUELS[key].name}
            {FUELS[key].byCount ? '' : ` (${FUELS[key].bag})`}
          </option>
        ))}
      </select>
    </div>
  );
}

/**
 * The phone's tab bar, under the thumb: the cooks, the temperatures, the
 * planner, and the whole guide in a sheet.
 */
function TabBar({ current }: { current: LessonKey | undefined }): JSX.Element {
  const { pathname } = useLocation();
  // The sheet is open on the page it was opened on: following a link in it closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (on: boolean): void => setOpenOn(on ? pathname : null);
  const group = current ? groupOf(current).key : undefined;
  const tab =
    pathname === '/' || group === 'cook' || current === 'light'
      ? 'cook'
      : current === 'temps'
        ? 'temps'
        : current === 'plan'
          ? 'plan'
          : 'guide';

  const tabLink = (to: '/' | '/temps' | '/plan', key: string, icon: IconName, label: string): JSX.Element => (
    <Link
      to={to}
      aria-current={tab === key ? 'page' : undefined}
      className={clsx(
        'flex flex-1 flex-col items-center justify-center gap-0.5 text-micro',
        tab === key ? 'font-semibold text-foreground' : 'text-muted'
      )}
    >
      <Icon name={icon} className={clsx('size-5', tab === key && 'text-accent')} />
      {label}
    </Link>
  );

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-40 flex flex-col lg:hidden">
          <button
            type="button"
            aria-label="Close the guide"
            onClick={() => setOpen(false)}
            className="min-h-16 flex-1 bg-shadow"
          />
          <nav
            aria-label="Guide"
            className="overflow-y-auto rounded-t-lg border-t border-border bg-background px-3 pt-3 pb-18 motion-safe:animate-fade-in"
          >
            {GROUPS.map(g => (
              <div key={g.key} className="mb-3">
                <p className="mb-1 px-2 text-caption font-medium text-muted">{g.name}</p>
                <ul className="grid grid-cols-2 gap-1">
                  {g.lessons.map(key => (
                    <li key={key}>
                      <NavLink lessonKey={key} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      )}
      <nav
        aria-label="Tabs"
        className="fixed inset-x-0 bottom-0 z-40 flex h-14 border-t border-border bg-background lg:hidden"
      >
        {tabLink('/', 'cook', 'flame', 'Cook')}
        {tabLink('/temps', 'temps', 'temps', 'Temps')}
        {tabLink('/plan', 'plan', 'plan', 'Plan')}
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className={clsx(
            'flex flex-1 flex-col items-center justify-center gap-0.5 text-micro',
            tab === 'guide' || open ? 'font-semibold text-foreground' : 'text-muted'
          )}
        >
          <Icon name="book" className={clsx('size-5', tab === 'guide' && 'text-accent')} />
          Guide
        </button>
      </nav>
    </>
  );
}

/**
 * The frame round every page: a slim header with the mark and where you are,
 * every lesson in the sidebar (a tab bar on a phone) and the kitchen timer.
 */
export function AppShell({ children }: AppShellProps): JSX.Element {
  const { pathname } = useLocation();
  const current = lessonAt(pathname);
  const group = current ? groupOf(current.key) : undefined;

  return (
    <div className="min-h-screen">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-accent px-3 py-1.5 text-accent-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-border bg-background">
        <div className="flex h-11 items-center gap-3 px-3 lg:px-4">
          <Link to="/" aria-label="Home" className="rounded-md">
            <LogoMark />
          </Link>
          {current && group && (
            <p className="flex min-w-0 items-center gap-1.5 text-secondary">
              <span className="text-muted">{group.name}</span>
              <span aria-hidden="true" className="text-muted">
                /
              </span>
              <span className="truncate font-medium">{current.name}</span>
            </p>
          )}
          <FuelPicker />
        </div>
      </header>

      <div className="mx-auto flex max-w-wide">
        <nav
          aria-label="Sections"
          className="sticky top-11 hidden max-h-screen w-nav shrink-0 self-start overflow-y-auto px-3 py-4 lg:block"
        >
          {GROUPS.map(g => (
            <div key={g.key} className="mb-4">
              <p className="mb-1 px-2 text-caption font-medium text-muted">{g.name}</p>
              <ul>
                {g.lessons.map(key => (
                  <li key={key}>
                    <NavLink lessonKey={key} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <main id="main" className="min-w-0 flex-1 px-4 pb-20 lg:px-8 lg:pb-12">
          {children}
        </main>
      </div>

      <TabBar current={current?.key} />
      <TimerPill />
    </div>
  );
}
