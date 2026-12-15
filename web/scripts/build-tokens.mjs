// brand/tokens.json (W3C Design Tokens) -> web/src/styles/tokens.css
// The JSON is the only source of truth: never edit tokens.css by hand.
import StyleDictionary from 'style-dictionary';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');

const sd = new StyleDictionary({
  source: [path.join(root, 'brand/tokens.json')],
  usesDtcg: true,
  log: { verbosity: 'default', warnings: 'warn' },
  platforms: {
    css: {
      transformGroup: 'css',
      buildPath: path.join(here, '../src/styles/') + '/',
      files: [
        {
          destination: 'tokens.css',
          format: 'css/variables',
          // Prose-only tokens (e.g. mark.clear-space) have no $type and are not CSS values.
          filter: (token) => Boolean(token.$type),
          options: { outputReferences: true },
        },
      ],
    },
  },
});

await sd.buildAllPlatforms();
