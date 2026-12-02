import { defineConfig } from 'vite';

// `base: '/'` suits a custom domain. For a sub-path (e.g. GitHub Pages /repo/), change it.
export default defineConfig({
  base: '/',
  // three.js ships as its own lazy chunk (~130 kB gzip), hence the higher warning limit
  build: { outDir: 'dist', assetsInlineLimit: 0, chunkSizeWarningLimit: 700 },
});
