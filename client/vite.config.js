import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'
import svgr from 'vite-plugin-svgr'

// https://vitejs.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [
    react({
      babel: {
        plugins: [['styled-components', { displayName: command === 'serve' }]],
      },
    }),
    tsconfigPaths(),
    svgr(),
  ],
  build: {
    sourcemap: true,
  },
  server: {
    open: true,
    port: 3001,
    proxy: {
      '/graphql': 'http://localhost:8888',
      '/graphiql': 'http://localhost:8888',
      '/stream': 'http://localhost:8888',
      '/covers': 'http://localhost:8888',
      '/auth': 'http://localhost:8888',
      '/config': 'http://localhost:8888',
      '/version': 'http://localhost:8888',
      '/library-last-updated': 'http://localhost:8888',
    },
    host: true,
  },
  test: {
    coverage: {
      provider: 'v8',
      thresholds: {
        lines: 50,
        statements: 50,
        branches: 50,
        functions: 50,
        autoUpdate: false,
      },
    },
    globals: true,
    environment: 'jsdom',
    mockReset: true,
    setupFiles: 'src/common/utils/testing/setupTests',
    alias: {
      // The package has no "exports" field: Node would load its CommonJS build, which uses another
      // copy of graphql-request's ClientError than the app, so the API errors would not be caught.
      // Use its ES module build, as the browser bundle does.
      '@rtk-query/graphql-request-base-query':
        '@rtk-query/graphql-request-base-query/dist/index.module.js',
    },
  },
}))
