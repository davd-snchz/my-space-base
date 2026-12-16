# web

Astro site: the portfolio (generated from `/content`) and `/brand` (generated from `/brand`).

```sh
npm install
npm run dev     # builds tokens, then astro dev
npm run build   # builds tokens, then the static site in dist/ (drafts hidden)
npm run build:preview  # same, with draft content
npm run check   # no hard-coded colours + astro check (types and content schemas)
npm run profiles  # GitHub profile README + LinkedIn sheet in profiles-out/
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
- `src/lib/art.ts` draws the illustration language and textures (rays, stipple, hatching, grid, screentone, ink, grain) as SVG using the token variables.

## Profiles outside the site

`scripts/export-profiles.mjs` turns `/content` into `profiles-out/README.md` (the GitHub
profile README) and `profiles-out/linkedin.md` (every LinkedIn section, field by field,
with character counts). Drafts stay out. The `profiles` workflow runs it on every change to
`/content` and keeps both files as a run artifact.

To publish the README on GitHub automatically, once:

1. Create the public repo `davd-snchz/davd-snchz` (GitHub shows its README on the profile).
2. Create a fine-grained token with access to that repo only, permission Contents: read and write.
3. Save it in this repo as the Actions secret `PROFILE_README_TOKEN`.

From then on, every push to `main` that touches `/content` updates the profile. LinkedIn has
no API for this: paste from `linkedin.md` by hand.

## Privacy

`/brand` has `noindex`, but a static route is not private. When deploying to Cloudflare Pages, protect `/brand/*` with Cloudflare Access.
