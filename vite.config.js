import { defineConfig } from 'vite';

// `base: '/'` suits a custom domain. For a sub-path (e.g. GitHub Pages /repo/), change it.
export default defineConfig({
  base: '/',
  build: { outDir: 'dist', assetsInlineLimit: 0 },
});
