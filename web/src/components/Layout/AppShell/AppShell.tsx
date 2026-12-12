import { useState, type JSX } from 'react';
import { Link, useLocation } from '@tanstack/react-router';
import { ServerStatus } from '@/components/Feedback/ServerStatus';
import { TimerPill } from '@/components/Feedback/TimerPill';
import { Icon } from '@/components/Graphics/Icon';
import { LogoMark } from '@/components/Graphics/LogoMark';
import type { StreamConnection } from '@/hooks/useEventStream';
import { useNow } from '@/hooks/useNow';
import { GROUPS, groupOf, lesson, lessonAt, type LessonKey } from '@/lib/guide/lessons';
import { SOURCES } from '@/lib/guide/reference';
import type { AppShellProps } from './AppShell.types';

function Footer({ connection }: { connection: StreamConnection }): JSX.Element {
  const now = useNow();
  return (
    <footer className="mt-12 border-t border-border py-6 text-caption text-muted">
      <p className="max-w-narrow">
        Times and temperatures are approximate: wind, weather and the thickness of the meat move them. Cook to
        temperature, not the clock.
      </p>
      <h2 className="mt-4 text-caption font-medium text-foreground">Sources</h2>
      <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
        {SOURCES.map(source => (
          <li key={source.href}>
            <a href={source.href} className="underline decoration-border underline-offset-2 hover:text-foreground">
              {source.name}
            </a>
          </li>
        ))}
      </ul>
      <div className="mt-4">
        <ServerStatus now={now} connection={connection} />
      </div>
    </footer>
  );
}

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

/** The phone's menu: every page by group, in a panel under the header; it closes when you go somewhere. */
function MobileMenu({ pathname }: { pathname: string }): JSX.Element {
  // Open for the page it was opened on, so following a link closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;

  return (
    <div className="ml-auto lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpenOn(open ? null : pathname)}
        className="flex h-9 items-center gap-1.5 rounded-md px-2.5 text-secondary font-medium hover:bg-sunken"
      >
        <Icon name={open ? 'x' : 'menu'} className="size-5" />
        Menu
      </button>
      {open && (
        <nav
          id="mobile-menu"
          aria-label="Lessons"
          className="absolute inset-x-0 top-full grid grid-cols-2 gap-4 border-b border-border bg-background p-4 shadow-float motion-safe:animate-fade-in sm:grid-cols-3"
        >
          {GROUPS.map(g => (
            <div key={g.key}>
              <p className="mb-1 text-caption font-medium text-muted">{g.name}</p>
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
      )}
    </div>
  );
}

/**
 * The frame round every page: a slim header with the mark and where you are,
 * every lesson in the sidebar (a menu on a phone), the kitchen timer, and
 * the sources and server status at the foot.
 */
export function AppShell({ connection, children }: AppShellProps): JSX.Element {
  const { pathname } = useLocation();
  const current = lessonAt(pathname);
  const group = current ? groupOf(current.key) : undefined;

  return (
    <div className="group/shell min-h-screen">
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
          <MobileMenu pathname={pathname} />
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

        <div className="min-w-0 flex-1 px-4 lg:px-8">
          <main id="main">{children}</main>
          <Footer connection={connection} />
        </div>
      </div>

      <TimerPill />
    </div>
  );
}
