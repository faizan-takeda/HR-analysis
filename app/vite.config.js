import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
// The built app is served by ../server/server.mjs, which also serves /content (canonical strategy files) and /api (intelligence).
export default defineConfig({
  base: './', plugins: [preact()],
  // Large media stay in app/public and are served from there (not copied into dist), so the package carries one copy.
  build: { outDir: '../dist', emptyOutDir: true, assetsDir: 'build', copyPublicDir: false, target: 'es2022', chunkSizeWarningLimit: 6000, rollupOptions: { input: { main: 'index.html' }, output: { manualChunks: { three: ['three'], trees: ['@dgreenheck/ez-tree'] } } } },
  server: { proxy: { '/api': 'http://127.0.0.1:5173', '/health': 'http://127.0.0.1:5173', '/content': 'http://127.0.0.1:5173' } }
});
