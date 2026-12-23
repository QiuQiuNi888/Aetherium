import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@ai-rp/ui': path.resolve(__dirname, '../../packages/ui'),
      '@ai-rp/shared': path.resolve(__dirname, '../../packages/shared/index.ts'),
      '@ai-rp/core': path.resolve(__dirname, '../../packages/core'),
      '@ai-rp/platform': path.resolve(__dirname, '../../packages/platform'),
    },
  },
  server: { port: 5173 },
  build: { outDir: 'dist', sourcemap: true },
});
