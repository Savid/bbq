import { useEffect, useRef, type JSX, type MouseEvent } from 'react';
import clsx from 'clsx';
import { Link, useLocation, useNavigate } from '@tanstack/react-router';
import { ServerStatus } from '@/components/Feedback/ServerStatus';
import { TimerPill } from '@/components/Feedback/TimerPill';
import { Icon } from '@/components/Graphics/Icon';
import { LogoMark } from '@/components/Graphics/LogoMark';
import type { StreamConnection } from '@/hooks/useEventStream';
import { useNow } from '@/hooks/useNow';
import { GROUPS, groupOf, lesson, lessonAt, type Group, type LessonKey } from '@/lib/guide/lessons';
import { SOURCES } from '@/lib/guide/reference';
import type { AppShellProps } from './AppShell.types';

const STEPPERS: readonly LessonKey[] = ['light', 'steak', 'wings', 'chicken', 'short-ribs'];

function Footer({ connection }: { connection: StreamConnection }): JSX.Element {
  const now = useNow();
  return (
    <footer className="mx-auto w-full max-w-wide border-t border-border px-4 pt-8 pb-32 sm:px-8 lg:pb-12">
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="flex flex-col gap-3">
          <LogoMark className="size-9" />
          <p className="max-w-narrow text-caption text-muted">
            Times and temperatures are approximate: wind, weather and the thickness of the meat move them. Cook to
            temperature, not the clock.
          </p>
        </div>
        <div className="lg:col-span-2">
          <h2 className="font-mono text-micro font-semibold tracking-wide text-muted uppercase">Sources</h2>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-caption">
            {SOURCES.map(source => (
              <li key={source.href}>
                <a
                  href={source.href}
                  className="text-foreground underline decoration-border underline-offset-4 hover:decoration-accent"
                >
                  {source.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mt-8">
        <ServerStatus now={now} connection={connection} />
      </div>
    </footer>
  );
}

/**
 * The frame round every page: the mark and the four sections up top, the
 * lessons of the current section under them, a tab bar along the bottom of
 * a phone, the kitchen timer, and the sources and server status at the foot.
 */
export function AppShell({ connection, children }: AppShellProps): JSX.Element {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const current = lessonAt(pathname);
  const group = current ? groupOf(current.key) : undefined;

  // The lesson last open in each section, so its tab returns there.
  const lastInRef = useRef(new Map<Group['key'], LessonKey>());
  useEffect(() => {
    if (current) lastInRef.current.set(groupOf(current.key).key, current.key);
  }, [current]);

  const openGroup = (g: Group) => (e: MouseEvent) => {
    const last = lastInRef.current.get(g.key);
    if (!last || last === g.lessons[0]) return;
    e.preventDefault();
    void navigate({ to: lesson(last).path });
  };

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-accent px-4 py-2 text-accent-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-border bg-background">
        <div className="mx-auto flex max-w-wide items-center gap-6 px-4 py-2.5 sm:px-8">
          <Link to="/" aria-label="Home" className="rounded-md transition-transform hover:-rotate-6">
            <LogoMark />
          </Link>
          <nav aria-label="Sections" className="flex gap-1 max-lg:hidden">
            {GROUPS.map(g => (
              <Link
                key={g.key}
                to={lesson(g.lessons[0] ?? 'kettle').path}
                onClick={openGroup(g)}
                aria-current={group?.key === g.key ? 'true' : undefined}
                className={clsx(
                  'flex items-center gap-2 rounded-full px-4 py-2 font-semibold transition-colors',
                  group?.key === g.key
                    ? 'bg-foreground text-background'
                    : 'text-muted hover:bg-sunken hover:text-foreground'
                )}
              >
                <Icon name={g.icon} className="size-4.5" />
                {g.name}
              </Link>
            ))}
          </nav>
          {group && group.lessons.length > 1 && (
            <nav
              aria-label={`${group.name} lessons`}
              className="-mr-4 flex min-w-0 flex-1 gap-1.5 overflow-x-auto pr-4 lg:hidden"
            >
              {group.lessons.map(key => (
                <SubLink key={key} lessonKey={key} />
              ))}
            </nav>
          )}
        </div>
        {group && group.lessons.length > 1 && (
          <nav aria-label={`${group.name} lessons`} className="border-t border-border max-lg:hidden">
            <div className="mx-auto flex max-w-wide gap-1.5 px-4 py-2 sm:px-8">
              {group.lessons.map(key => (
                <SubLink key={key} lessonKey={key} />
              ))}
            </div>
          </nav>
        )}
      </header>

      <main id="main" className="flex-1">
        {children}
      </main>

      <Footer connection={connection} />

      <nav
        aria-label="Sections"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-border bg-background lg:hidden"
      >
        {GROUPS.map(g => (
          <Link
            key={g.key}
            to={lesson(g.lessons[0] ?? 'kettle').path}
            onClick={openGroup(g)}
            aria-current={group?.key === g.key ? 'true' : undefined}
            className={clsx(
              'relative flex min-h-16 flex-col items-center justify-center gap-1 text-micro font-semibold',
              group?.key === g.key ? 'text-accent' : 'text-muted'
            )}
          >
            <span
              aria-hidden="true"
              className={clsx(
                'absolute inset-x-1/4 top-0 h-1 rounded-b-sm bg-accent transition-transform',
                group?.key === g.key ? 'scale-x-100' : 'scale-x-0'
              )}
            />
            <Icon name={g.icon} />
            {g.name}
          </Link>
        ))}
      </nav>

      <TimerPill raised={!!current && STEPPERS.includes(current.key)} />
    </div>
  );
}

function SubLink({ lessonKey }: { lessonKey: LessonKey }): JSX.Element {
  const l = lesson(lessonKey);
  return (
    <Link
      to={l.path}
      className="flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-caption font-semibold whitespace-nowrap transition-colors"
      activeProps={{ className: 'border-accent bg-accent text-accent-foreground' }}
      inactiveProps={{ className: 'border-border text-foreground hover:border-border-strong' }}
    >
      <Icon name={l.icon} className="size-4" />
      {l.name}
    </Link>
  );
}
