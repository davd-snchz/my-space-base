# CLAUDE.md

- The brand lives in `/brand`: `vision.md`, `voice.md`, `tokens.json` (W3C Design Tokens), `specs.md` (pieces by use), `assets/` (marks).
- Content lives in `/content`. The site lives in `/web` (Astro).
- `brand/tokens.json` is the only source of design values. `web/scripts/build-tokens.mjs` (Style Dictionary) turns it into `web/src/styles/tokens.css`, which is generated and git-ignored. Use the CSS variables; never hard-code a colour outside the tokens.
- Palette: black, white and one red (`color.eclipse`). No other colours.
- `/brand` on the web is generated from these files at build time. Change the source, not the page.
- Brand language is English. Talk with David in Spanish.
