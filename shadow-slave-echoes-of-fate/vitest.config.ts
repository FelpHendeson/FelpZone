import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      '@eof/engine': r('./packages/engine/src/index.ts'),
      '@eof/content': r('./packages/content/src/index.ts'),
      '@eof/visual': r('./packages/visual/src/index.ts'),
    },
  },
  test: {
    include: ['packages/*/test/**/*.test.ts', 'apps/web/src/**/*.test.ts'],
    environment: 'node',
    testTimeout: 60000,
  },
});
