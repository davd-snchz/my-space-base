# web

Astro site: the portfolio (generated from `/content`) and `/brand` (generated from `/brand`).

```sh
npm install
npm run dev     # builds tokens, then astro dev
npm run build   # builds tokens, then the static site in dist/ (drafts hidden)
npm run build:preview  # same, with draft content
npm run check   # no hard-coded colours + astro check (types and content schemas)
```

## Pages

| Route | Source |
|---|---|
| `/` | `profile.yml`, featured projects, latest activities and roles |
| `/projects`, `/projects/<id>` | `content/projects/*.md` |
| `/experience` | `experience.yml`, `education.yml`, `skills.yml` |
| `/activities`, `/activities/<id>` | `content/activities/*.md` |
| `/contact` | `profile.yml` |
| `/brand` | `brand/` |

Schemas live in `src/content.config.ts`; field docs in `content/README.md`.
`scripts/check-colors.mjs` fails CI if a colour is written anywhere but `tokens.json`.

## How `/brand` is generated

- `npm run tokens` runs Style Dictionary on `../brand/tokens.json` and writes `src/styles/tokens.css` (CSS variables, git-ignored).
- `src/lib/brand.ts` reads `../brand/tokens.json`, `voice.md`, `specs.md` and `assets/*.svg` at build time. Swatches, contrast ratios, type scale, spacing, voice examples and the pieces matrix all come from there.
- `src/lib/art.ts` draws the illustration language and textures (rays, stipple, hatching, grid, screentone, ink, shards, grain) as SVG using the token variables.

## Privacy

`/brand` has `noindex`, but a static route is not private. When deploying to Cloudflare Pages, protect `/brand/*` with Cloudflare Access.
