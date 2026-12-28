import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  // Old addresses that may be linked from outside.
  redirects: { '/projects/aigis': '/projects/eclipse' },
  vite: {
    // /brand reads brand/tokens.json, brand/*.md and brand/assets/*.svg from the repo root.
    server: { fs: { allow: ['..'] } },
  },
});
