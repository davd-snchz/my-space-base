# Specs

> Status: draft v0.2. Sizes and rules for every piece of the brand, by use.
> The `/brand` page renders the table below, so keep its columns as they are.
> Platform sizes change: check them again on the day you make a piece.

## Pieces by use

| id | Piece | Where | Size | Ratio | Surface | Mark | Template |
|---|---|---|---|---|---|---|---|
| avatar | Avatar | GitHub, LinkedIn, X, Instagram | 1024×1024 px | 1:1 | day | Eclipse, centred, round-crop safe | templates/pieces/avatar.mjs |
| banner-linkedin | Banner | LinkedIn | 1584×396 px | 4:1 | day | Right third; left 568 px hidden behind the avatar | templates/pieces/banner-linkedin.mjs |
| banner-x | Header | X | 1500×500 px | 3:1 | day | Right third; bottom-left hidden behind the avatar | templates/pieces/banner-x.mjs |
| social-preview | Social preview | GitHub repos | 1280×640 px | 2:1 | day | Top-left, 48 px | templates/pieces/social-preview.mjs |
| post | Post | Instagram, LinkedIn | 1080×1350 px | 4:5 | day | Bottom-left, 72 px; keep the centred 3:4 crop (1012 px wide) clean for the grid | templates/pieces/post.mjs |
| story | Story | Instagram | 1080×1920 px | 9:16 | night | Centre; nothing in the top and bottom 250 px | templates/pieces/story.mjs |
| highlight | Highlight cover | Instagram | 1080×1920 px | 9:16 | day | Centre circle only | templates/pieces/highlight.mjs |
| thumbnail | Thumbnail | YouTube, talks | 1280×720 px | 16:9 | day | Top-left, 40 px | templates/pieces/thumbnail.mjs |
| og | OG image | Web, link previews | 1200×630 px | 1.91:1 | day | Top-left, 48 px | templates/pieces/og.mjs |
| card | Business card | Print | 85×55 mm | 17:11 | day / night | Front: mark alone. Back: name and links | pending |
| slides | Talk slides | Talks | 1920×1080 px | 16:9 | day, night for quotes | Bottom-left, 32 px | pending |
| favicon | Favicon | Web | SVG + 32, 180, 512 px | 1:1 | day | Small mark only (thicker rim) | pending |
| cv | CV | PDF, print | A4, 210×297 mm | 1:1.414 | day | Top-left, 24 px | pending |

## Rules for every piece

- One red element per view. On night surfaces, red only as dots or a thin rim.
- Texture lives in corners and empty space. It never crosses text.
- Mark: minimum 16 px, clear space half the disk diameter on every side.
- Text in English, written with `brand/voice.md`.

## Templates

Code templates live in `brand/templates/` and render to PNG at the sizes above
(`npm run render` there). Text for each image is in `brand/templates/copy.json`.
Profile texts (bios, headlines) are in `brand/profiles.md`.
