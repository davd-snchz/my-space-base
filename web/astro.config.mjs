import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  vite: {
    // /brand reads brand/tokens.json, brand/*.md and brand/assets/*.svg from the repo root.
    server: { fs: { allow: ['..'] } },
  },
});
