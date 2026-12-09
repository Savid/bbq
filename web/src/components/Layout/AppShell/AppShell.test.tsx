import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';
import { describe, expect, it } from 'vitest';
import { render, screen, server, within } from '@/test-utils';
import { healthHandlers } from '@/test-utils/handlers';
import { TimerProvider } from '@/hooks/useTimer';
import { AppShell } from './AppShell';

function renderAt(path: string): void {
  const root = createRootRoute({
    component: () => (
      <TimerProvider>
        <AppShell connection="reconnecting">
          <p>page body</p>
        </AppShell>
      </TimerProvider>
    ),
  });
  const routes = ['/', '/steak', '/short-ribs', '/wings', '/chicken'].map(p =>
    createRoute({ getParentRoute: () => root, path: p })
  );
  const router = createRouter({
    routeTree: root.addChildren(routes),
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  render(<RouterProvider router={router} />);
}

describe('AppShell', () => {
  it('shows the mark, not a name, as the way home', async () => {
    server.use(healthHandlers.ok);
    renderAt('/');

    expect(await screen.findByText('page body')).toBeInTheDocument();
    const banner = screen.getByRole('banner');
    expect(within(banner).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(banner).not.toHaveTextContent(/bbq|kettle fire school/i);
  });

  it('marks the current section and lists its lessons', async () => {
    server.use(healthHandlers.ok);
    renderAt('/wings');

    expect(await screen.findByText('page body')).toBeInTheDocument();
    const [top] = screen.getAllByRole('navigation', { name: 'Sections' });
    expect(within(top as HTMLElement).getByRole('link', { name: 'Cook' })).toHaveAttribute('aria-current', 'true');
    const [lessons] = screen.getAllByRole('navigation', { name: 'Cook lessons' });
    expect(within(lessons as HTMLElement).getByRole('link', { name: 'Wings' })).toHaveAttribute('aria-current', 'page');
    expect(within(top as HTMLElement).getByRole('link', { name: 'Basics' })).not.toHaveAttribute('aria-current');
    expect(
      within(lessons as HTMLElement)
        .getAllByRole('link')
        .map(a => a.textContent)
    ).toEqual(['Steak', 'Wings', 'Chicken', 'Short ribs']);
  });

  it('shows the stream state at the foot', async () => {
    server.use(healthHandlers.ok);
    renderAt('/');

    expect(await screen.findByText('reconnecting')).toHaveAttribute('data-tone', 'warn');
  });
});
