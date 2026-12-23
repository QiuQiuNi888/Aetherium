import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  resolve: {
    alias: {
      '@ai-rp/shared': path.resolve(__dirname, 'packages/shared/index.ts'),
      '@ai-rp/core': path.resolve(__dirname, 'packages/core/index.ts'),
      '@ai-rp/platform': path.resolve(__dirname, 'packages/platform/index.ts'),
      '@ai-rp/ui': path.resolve(__dirname, 'packages/ui/index.ts'),
    },
  },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
});
