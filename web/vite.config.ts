/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  define: { 'process.env': {}, global: 'globalThis' },
  optimizeDeps: { exclude: ['@ffmpeg/ffmpeg', '@ffmpeg/util'] },
  build: {
    // Android System WebView diperbarui lewat Play Store; 100 mencakup hampir semua HP Android 8 ke atas.
    target: 'chrome100',
    sourcemap: false,
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 4000
  },
  worker: { format: 'es' },
  test: { globals: true, environment: 'happy-dom', setupFiles: '.vitest/setup', include: ['src/**/*.test.{ts,tsx}'] }
});
