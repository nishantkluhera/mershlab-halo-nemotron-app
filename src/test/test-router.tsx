import type { ReactNode } from 'react';
import { Outlet, RouterProvider, createMemoryHistory, createRootRoute, createRoute, createRouter } from '@tanstack/react-router';
import { render } from '@testing-library/react';

/**
 * Mount a page component inside a minimal memory router so its `<Link>` calls
 * resolve without booting the generated route tree (which would render the
 * document shell and start a server-side hydration pass in jsdom).
 */
export async function renderAt(path: '/' | '/details', component: () => ReactNode) {
  const rootRoute = createRootRoute({ component: () => <Outlet/> });
  const page = createRoute({ getParentRoute: () => rootRoute, path, component });
  const stubPath = path === '/' ? '/details' : '/';
  const stub = createRoute({ getParentRoute: () => rootRoute, path: stubPath, component: () => <p>stub route</p> });
  const routeTree = rootRoute.addChildren([page, stub]);
  const router = createRouter({ routeTree, history: createMemoryHistory({ initialEntries: [path] }) });
  await router.load();
  return render(<RouterProvider router={router}/>);
}
