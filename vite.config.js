import { Buffer } from 'node:buffer';
import process from 'node:process';
import { defineConfig, loadEnv } from 'vite';
import tailwindcss from '@tailwindcss/vite';

// Kilobytes as Vite prints them, before compression.
const bundleBudgetKb = 210;

const bundleBudgetPlugin = {
  name: 'bundle-budget',
  enforce: 'post',
  generateBundle(_options, bundle) {
    const bytes = Object.values(bundle).reduce(
      (total, item) =>
        total +
        Buffer.byteLength(item.type === 'chunk' ? item.code : item.source),
      0
    );
    const kb = (bytes / 1000).toFixed(1);
    this.info(`bundle ${kb} kB of the ${bundleBudgetKb} kB budget`);
    if (bytes > bundleBudgetKb * 1000) {
      this.error(
        `bundle ${kb} kB exceeds the ${bundleBudgetKb} kB budget (bundleBudgetKb in vite.config.js)`
      );
    }
  },
};

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const tokenServicePort =
    process.env.TOKEN_SERVICE_PORT || env.TOKEN_SERVICE_PORT || 5051;
  const routeRegistryPort =
    process.env.ROUTE_REGISTRY_PORT || env.ROUTE_REGISTRY_PORT || 5052;

  return {
    // Relative, so assets resolve against <base href>.
    base: './',
    plugins: [tailwindcss(), bundleBudgetPlugin],
    // Outside production the JSX transform adds __self and __source debug
    // props, which Mithril would write to the DOM as attributes.
    oxc: { jsx: { development: false } },
    server: {
      proxy: {
        '/token-service': {
          target: `http://localhost:${tokenServicePort}`,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/token-service/, ''),
        },
        '/route-registry': {
          target: `http://localhost:${routeRegistryPort}`,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/route-registry/, ''),
        },
      },
    },
  };
});
