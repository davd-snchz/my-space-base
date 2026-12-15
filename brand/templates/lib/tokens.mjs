// brand/tokens.json -> CSS custom properties, with the same Style Dictionary
// config as web/scripts/build-tokens.mjs, so templates and web share names.
import StyleDictionary from 'style-dictionary';
import fs from 'node:fs';
import path from 'node:path';

export async function buildTokensCss(root, cacheDir) {
  const sd = new StyleDictionary({
    source: [path.join(root, 'brand/tokens.json')],
    usesDtcg: true,
    log: { verbosity: 'silent', warnings: 'disabled' },
    platforms: {
      css: {
        transformGroup: 'css',
        buildPath: cacheDir + '/',
        files: [{
          destination: 'tokens.css',
          format: 'css/variables',
          filter: (token) => Boolean(token.$type),
          options: { outputReferences: true },
        }],
      },
    },
  });
  await sd.buildAllPlatforms();
  return fs.readFileSync(path.join(cacheDir, 'tokens.css'), 'utf8');
}

/** Texture values that have no $type (so no CSS variable) but drive the art. */
export function textures(root) {
  const t = JSON.parse(fs.readFileSync(path.join(root, 'brand/tokens.json'), 'utf8')).texture;
  return Object.fromEntries(Object.entries(t).filter(([k]) => !k.startsWith('$')).map(([k, v]) => [k, v.opacity.$value]));
}
