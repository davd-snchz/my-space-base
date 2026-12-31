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
| `/` | `profile.yml`, projects (DroneSwarm, Eclipse and mystash have their own section), roles |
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

## What moves

- `scripts/hover.ts` + `.btn`, `.tap`, `.cover` in `site.css`: buttons and whole-block links. Put `.tap`
  on the block and `<a class="cover"><span>title</span></a>` inside; other links in the block still work.
- On touch, `hover.ts` marks the pressed block or button with `.pressed`; the browser's blue tap box is off.
- `scripts/copy.ts`: copy buttons, with a fallback for plain http (opening the site by IP from a phone).
- `scripts/tone.ts`: screentone under the pointer in every `[data-tone]` section.
- `lib/swarm.ts` + `scripts/swarm.ts`: DroneSwarm's controller ported to 2D, and its drawing.
- `scripts/moon.ts`: the moon in the contact band, with the real phase of the day.
- `scripts/liquid.ts`: the edge between a day and a night band swells after the pointer. It finds the edges
  by itself: consecutive `main` sections (and the footer) where only one is `.cold`.
- `scripts/soak.ts`: a `[data-soak]` section whose `ul` turns black down to the row under the pointer. It lays a
  night copy of the rows over the list, so give rows their looks by class, not by `ul`/`li` selectors.
- `scripts/orbit.ts`: the moon that follows the cursor and its docks.

With reduced motion the simulation shows only its end state and the rest stays still.

## Docker

The `Dockerfile` lives at the repo root, because the build reads `/brand` and `/content`.
Run these from the root:

```sh
docker build -t my-space-base .                 # tokens + astro build, served by nginx
docker run --rm -p 8080:80 my-space-base        # http://localhost:8080
docker build --build-arg SHOW_DRAFTS=1 -t my-space-base:preview .   # with drafts
```

The final image is nginx with `dist/` only (about 95 MB). `nginx.conf` serves Astro's
directory URLs (`/projects/` -> `projects/index.html`), the custom `404.html` and caches
`/_astro/*` forever (hashed files).

The brand images (`brand/templates`) have their own optional target, on the official
Playwright image (Chromium already inside):

```sh
docker build --target templates -t my-space-base-templates .
docker run --rm -v "$PWD/brand/templates/out:/repo/brand/templates/out" my-space-base-templates
```

The PNGs land in `brand/templates/out/`, owned by root on Linux.

`compose.yaml` (repo root) is a ready example of the same:

```sh
docker compose up -d --build                           # site on http://localhost:8080
docker compose --profile preview up -d --build         # + drafts on http://localhost:8081
docker compose --profile templates run --rm templates  # PNGs in brand/templates/out/
```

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
