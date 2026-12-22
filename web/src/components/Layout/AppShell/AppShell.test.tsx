import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';
import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@/test-utils';
import { TimerProvider } from '@/hooks/useTimer';
import { AppShell } from './AppShell';

const LESSON_PATHS = [
  '/',
  '/kettle',
  '/light',
  '/steak',
  '/lamb-chops',
  '/chicken',
  '/pork',
  '/ham',
  '/short-ribs',
  '/corn',
  '/drip-tray',
  '/heat',
  '/temps',
  '/wood',
  '/fix',
  '/plan',
  '/finish',
];

function renderAt(path: string): void {
  const root = createRootRoute({
    component: () => (
      <TimerProvider>
        <AppShell>
          <p>page body</p>
        </AppShell>
      </TimerProvider>
    ),
  });
  const routes = LESSON_PATHS.map(p => createRoute({ getParentRoute: () => root, path: p }));
  const router = createRouter({
    routeTree: root.addChildren(routes),
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  render(<RouterProvider router={router} />);
}

describe('AppShell', () => {
  it('shows the mark, not a name, as the way home', async () => {
    renderAt('/');

    expect(await screen.findByText('page body')).toBeInTheDocument();
    const banner = screen.getByRole('banner');
    expect(within(banner).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(banner).not.toHaveTextContent(/bbq|kettle fire school/i);
  });

  it('lists every lesson, marks the current one and says where you are', async () => {
    renderAt('/chicken');

    expect(await screen.findByText('page body')).toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: 'Sections' });
    expect(within(nav).getAllByRole('link')).toHaveLength(16);
    expect(within(nav).getByRole('link', { name: 'Chicken' })).toHaveAttribute('aria-current', 'page');
    expect(within(nav).getByRole('link', { name: 'Steak' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('banner')).toHaveTextContent('Cook/Chicken');
  });

  it('ends at the page: no footer, sources or server status', async () => {
    renderAt('/');

    expect(await screen.findByText('page body')).toBeInTheDocument();
    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument();
    expect(screen.queryByText(/Sources|approximate|Version/)).not.toBeInTheDocument();
  });
});
