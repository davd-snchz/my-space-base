# web

Astro site. For now only `/brand` (the brand system) and a placeholder home.

```sh
npm install
npm run dev     # builds tokens, then astro dev
npm run build   # builds tokens, then the static site in dist/
```

## How `/brand` is generated

- `npm run tokens` runs Style Dictionary on `../brand/tokens.json` and writes `src/styles/tokens.css` (CSS variables, git-ignored).
- `src/lib/brand.ts` reads `../brand/tokens.json`, `voice.md`, `specs.md` and `assets/*.svg` at build time. Swatches, contrast ratios, type scale, spacing, voice examples and the pieces matrix all come from there.
- `src/lib/art.ts` draws the illustration language and textures (rays, stipple, hatching, grid, screentone, ink, shards, grain) as SVG using the token variables.

## Privacy

`/brand` has `noindex`, but a static route is not private. When deploying to Cloudflare Pages, protect `/brand/*` with Cloudflare Access.
