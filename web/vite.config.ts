/// <reference types="vitest" />
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  define: { 'process.env': {}, global: 'globalThis' },
  // mathjs meminta decimal.js bentuk ESM, nerdamer bentuk CommonJS. Tanpa ini nerdamer menerima
  // bungkus modul, bukan pustakanya, lalu gagal dengan "set is not a function".
  resolve: { alias: [{ find: /^decimal\.js$/, replacement: fileURLToPath(new URL('./node_modules/decimal.js/decimal.js', import.meta.url)) }] },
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
