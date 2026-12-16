// Fails if a colour is hard-coded outside the generated tokens.
// brand/tokens.json is the only source of colour; use the CSS variables from tokens.css.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../src');
const SKIP = new Set([path.join(ROOT, 'styles/tokens.css')]);
const EXT = /\.(astro|css|ts|tsx|js|mjs|md|mdx)$/;
const COLOR = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/g;

const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (EXT.test(e.name) && !SKIP.has(p)) files.push(p);
  }
})(ROOT);

const hits = [];
for (const f of files) {
  fs.readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
    // ignore in-page anchors like href="#contact" and URL fragments
    const clean = line.replace(/(href|id)=["'{`][^"'`}]*["'`}]/g, '').replace(/`#\$\{[^}]*\}`/g, '');
    for (const m of clean.matchAll(COLOR)) {
      if (/^#[0-9a-fA-F]+$/.test(m[0]) && !/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(m[0])) continue;
      hits.push(`${path.relative(process.cwd(), f)}:${i + 1}  ${m[0]}`);
    }
  });
}

if (hits.length) {
  console.error(`Hard-coded colours found (use the variables from brand/tokens.json):\n  ${hits.join('\n  ')}`);
  process.exit(1);
}
console.log(`check-colors: ${files.length} files, no hard-coded colours.`);
