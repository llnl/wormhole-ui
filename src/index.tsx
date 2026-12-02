import './styles/index.css';
import m from 'mithril';
import { loadConfig } from './config';
import TokensPage from './views/pages/TokensPage';
import RoutesPage from './views/pages/RoutesPage';
import Root from './views/Root';

const root = document.getElementById('app');

if (root === null) {
  throw new Error('Unable to find the application root element.');
}

try {
  await loadConfig();
} catch (error: unknown) {
  // Not wrapped in Root: its Header reads m.route, which isn't set up yet.
  m.render(
    root,
    <main class="tw:mx-auto tw:max-w-2xl tw:px-4 tw:py-10">
      <h1 class="tw:mb-4 tw:text-2xl tw:font-semibold tw:tracking-tight">
        Unable to load configuration
      </h1>
      <div
        class="tw:d-alert tw:d-alert-error tw:d-alert-soft"
        role="alert"
        data-testid="config-error"
      >
        {error instanceof Error
          ? error.message
          : 'An unexpected error occurred.'}
      </div>
    </main>
  );
  throw error;
}

// Use plain paths (e.g. /routes) instead of Mithril's default hashbang
// (#!/routes) style routing.
m.route.prefix = new URL(document.baseURI).pathname.replace(/\/$/, '');

// Any unmatched path, including /, falls back to the default route /tokens.
m.route(root, '/tokens', {
  '/tokens': {
    render: () => (
      <Root>
        <TokensPage />
      </Root>
    ),
  },
  '/routes': {
    render: () => (
      <Root>
        <RoutesPage />
      </Root>
    ),
  },
});
