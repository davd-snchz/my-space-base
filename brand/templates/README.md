# Templates

Social and web images in code. Every PNG is rendered from `brand/tokens.json`
(colours, type, textures), the marks in `brand/assets/` and the illustration
code in `web/src/lib/art.ts`, the same that draws the `/brand` page. Change the
brand once, run one command, upload.

## Render

```sh
cd brand/templates
npm install
npm run setup          # once: downloads Chromium for Playwright
npm run render         # every piece -> out/*.png at exact platform size
npm run render -- post og        # only some pieces
npm run render -- --scale 2      # @2x copies
```

Node 22.18 or newer (it imports `art.ts` directly). To use a Chromium you already
have: `CHROMIUM_PATH=/path/to/chrome npm run render`.

## Change the words

Edit `copy.json`. Facts come from `/content`. Each piece holds a list; every entry renders
`out/<piece>-<name>.png`. `*phrase*` sets the Instrument Serif italic accent,
`\n` breaks the line. Add a repo to `social-preview` to get its card.

| Piece | Size | Fields |
|---|---|---|
| avatar | 1024×1024 | mode (`night`: white on black) |
| banner-linkedin | 1584×396 | title, kicker |
| banner-x | 1500×500 | title, kicker |
| social-preview | 1280×640 | kicker, title, desc, art |
| og | 1200×630 | kicker, title, desc, art |
| thumbnail | 1280×720 | kicker, title, desc, art |
| post | 1080×1350 | kicker, title, body, page, size |
| story | 1080×1920 | kicker, title, body |
| highlight | 1080×1920 | icon |
| wallpaper-desktop | 3840×2160 | art |
| wallpaper-phone | 1290×2796 | art |

`art` is one of `eclipse`, `rays`, `stipple`, `hatching`, `grid`.

Wallpapers are dark and wordless; their `art` is one of `eclipse`, `far-side`,
`horizon`, `orbit`, `phases` (drawn in `lib/wallpaper.mjs`).

## GitHub profile README

The profile README (repo `davd-snchz/davd-snchz`) is written by
`web/scripts/export-profiles.mjs` from `/content`; its images come from here.
Header, section labels, one card per project and the footer, each in a day and
a night version that the README swaps with the visitor's theme. Each card links
to its project. The art of a card is the `art` of its repo in `copy.json >
social-preview`.

```sh
cd web && npm run profiles            # README.md + readme.json in web/profiles-out/
cd ../brand/templates && npm run readme  # -> web/profiles-out/assets/readme/*.png (@2x)
```

The `profiles` workflow runs both and pushes README and images to the profile repo.

## Rules the templates already follow

From `brand/specs.md`: one red element per view (the eclipse art or the top rule,
or one accent word on posts), texture only in corners and away from text, avatar
zones on banners left empty, story safe areas (top and bottom 250 px) empty,
post content inside the 3:4 grid crop. Add a piece by dropping a module in
`pieces/` with `{ id, width, height, render(entry, art) }`.

`out/` is git-ignored: images are build output, like `tokens.css`.
