# CLAUDE.md

- The brand lives in `/brand`: `vision.md`, `voice.md`, `tokens.json` (W3C Design Tokens), `specs.md` (pieces by use), `assets/` (marks).
- Content lives in `/content`. The site lives in `/web` (Astro).
- Social and web images are code templates in `brand/templates/`: words in `copy.json`, `npm run render` there writes PNGs to `out/`. See its README.
- Profile texts (bios, headlines) live in `brand/profiles.md`. The GitHub profile README and the LinkedIn sections are generated from `/content` (`npm run profiles` in `web/`, workflow `profiles`); the README images come from `npm run readme` in `brand/templates/`. Never edit them by hand.
- `brand/tokens.json` is the only source of design values. `web/scripts/build-tokens.mjs` (Style Dictionary) turns it into `web/src/styles/tokens.css`, which is generated and git-ignored. Use the CSS variables; never hard-code a colour outside the tokens.
- Palette: black, white and one red (`color.eclipse`). No other colours, except `guest.*` inside the piece of the project it belongs to.
- `/brand` on the web is generated from these files at build time. Change the source, not the page.
- Brand language is English. Talk with David in Spanish.
