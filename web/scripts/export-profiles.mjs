// Exports /content to the profiles that live outside the site:
//   profiles-out/README.md    GitHub profile README (repo davd-snchz/davd-snchz)
//   profiles-out/linkedin.md  LinkedIn sections, field by field, ready to paste
// Same source as the web: change /content, run `npm run profiles`.
// Drafts are left out. Phone and ID numbers are not in /content and never go here.
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parse } from 'yaml';

const ROOT = new URL('../../', import.meta.url).pathname;
const CONTENT = join(ROOT, 'content');
const OUT = join(ROOT, 'web', 'profiles-out');
const REPO = 'https://github.com/davd-snchz/my-space-base';
const RAW = 'https://raw.githubusercontent.com/davd-snchz/my-space-base/main';

const yml = async (f) => parse(await readFile(join(CONTENT, f), 'utf8')) ?? [];
const live = (list) => list.filter((e) => !e.draft);

async function collection(dir) {
  const files = (await readdir(join(CONTENT, dir))).filter((f) => f.endsWith('.md')).sort();
  const items = await Promise.all(files.map(async (f) => {
    const text = await readFile(join(CONTENT, dir, f), 'utf8');
    const [, front = '', body = ''] = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/) ?? [];
    return { id: f.replace(/\.md$/, ''), ...parse(front), body: body.trim() };
  }));
  return live(items);
}

const [profile, experience, education, skills, projects, activities] = await Promise.all([
  yml('profile.yml'), yml('experience.yml'), yml('education.yml'), yml('skills.yml'),
  collection('projects'), collection('activities'),
]);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const date = (d) => {
  if (!d) return '';
  const [y, m] = String(d).split('-');
  return m ? `${MONTHS[Number(m) - 1]} ${y}` : y;
};
const span = (a, b, open = 'Present') =>
  b === a || (!b && !open) ? date(a) : `${date(a)} – ${b ? date(b) : open}`;
const newestFirst = (a, b) => String(b.start ?? b.date).localeCompare(String(a.start ?? a.date));
const plain = (s = '') => s.replace(/\*/g, '');

// ---------------------------------------------------------------- GitHub README

function readme() {
  const link = (p) => (p.links?.repo ? `[${p.title}](${p.links.repo})` : p.title);
  const project = (p) => `- **${link(p)}** · ${p.summary}  \n  <sub>${p.stack.join(' · ')}</sub>`;
  const byOrder = (a, b) => (a.order ?? 99) - (b.order ?? 99);
  const now = projects.filter((p) => p.status === 'active').sort(byOrder);
  const before = projects.filter((p) => p.status !== 'active').sort(byOrder);
  const roles = live(experience).filter((e) => !e.end).sort(newestFirst);
  // Activities already told by a role (same name) are left out.
  const told = roles.map((r) => r.role.toLowerCase()).join(' ');
  const featured = activities
    .filter((a) => a.featured && a.kind !== 'award' && !told.includes(a.title.toLowerCase()))
    .sort(newestFirst);
  const links = [
    profile.links?.linkedin && `[LinkedIn](${profile.links.linkedin})`,
    profile.links?.x && `[X](${profile.links.x})`,
    profile.email && `[Email](mailto:${profile.email})`,
  ].filter(Boolean);

  return `<!-- Generated from /content in ${REPO} by web/scripts/export-profiles.mjs. Edit there, not here. -->
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="${RAW}/brand/assets/mark-eclipse-dark.svg">
  <img src="${RAW}/brand/assets/mark-eclipse-light.svg" width="48" height="48" alt="">
</picture>

### ${profile.name}

**${profile.role}.** ${profile.statement}

${profile.lede.trim()}

#### Building now

${now.map(project).join('\n')}

#### Built before

${before.map(project).join('\n')}

#### Around the work

${[...roles.map((r) => `- ${r.role}, ${r.org}.`), ...featured.map((a) => `- **${a.title}.** ${a.summary}`)].join('\n')}

#### Tools

${live(skills).filter((g) => g.id !== 'languages').sort(byOrder).map((g) => `- **${g.name}:** ${g.items.join(', ')}`).join('\n')}

${profile.availability ? `${profile.availability}\n\n` : ''}${links.join(' · ')}
`;
}

// ---------------------------------------------------------------- LinkedIn

// LinkedIn form limits (check them on the day: they change).
const LIMIT = { description: 2000 };
const bullets = (list) => list.map((h) => `• ${h}`).join('\n');
const field = (name, value) => (value ? `- **${name}:** ${value}\n` : '');
const block = (text, limit = LIMIT.description) => `\n\`\`\`text\n${text}\n\`\`\`\n<sub>${text.length} / ${limit} characters</sub>`;

function linkedin() {
  const roles = live(experience).sort(newestFirst);
  const jobs = roles.filter((r) => r.kind !== 'volunteer');
  const volunteer = roles.filter((r) => r.kind === 'volunteer');
  const KIND = { job: 'Full-time', internship: 'Internship', freelance: 'Freelance', research: 'Research' };

  const role = (r) => `### ${r.role}
${field('Title', r.role)}${field('Organization', r.org)}${field('Employment type', KIND[r.kind])}${field('Location', r.location)}${field('Dates', span(r.start, r.end))}${field('Skills', r.stack?.join(', '))}${field('Description', '\n' + block([r.summary, bullets(r.highlights ?? [])].filter(Boolean).join('\n\n')))}`;

  const school = (e) => `### ${e.institution}
${field('School', e.institution)}${field('Degree', e.degree)}${field('Dates', span(e.start, e.end, ''))}${e.summary || e.highlights?.length ? field('Description', '\n' + block([e.summary, bullets(e.highlights ?? [])].filter(Boolean).join('\n\n'))) : ''}`;

  const project = (p) => {
    // First section of the case study: paragraphs joined, list items as bullets.
    const first = (p.body.split(/\n?## /)[1] ?? '').split('\n').slice(1).join('\n').trim()
      .split(/\n\s*\n/)
      .map((para) => para.split(/\n(?=- )/).map((l) => l.replace(/^- /, '• ').replace(/\s*\n\s*/g, ' ')).join('\n'))
      .join('\n\n');
    return `### ${p.title}
${field('Name', p.title)}${field('Dates', span(p.start, p.end, p.status === 'active' ? 'Present' : ''))}${field('Role', p.role)}${field('URL', p.links?.repo ?? p.links?.live)}${field('Skills', p.stack.join(', '))}${field('Description', '\n' + block([p.summary, plain(first)].filter(Boolean).join('\n\n')))}`;
  };

  const award = (a) => `### ${a.title}
${field('Title', a.title)}${field('Issuer', a.event)}${field('Date', date(a.date))}${field('Description', '\n' + block(a.summary))}`;

  const skillList = live(skills).filter((g) => g.id !== 'languages').flatMap((g) => g.items);
  const languages = live(skills).find((g) => g.id === 'languages')?.items.filter((i) => i.includes('(')) ?? [];

  return `# LinkedIn export

> Generated from /content by \`web/scripts/export-profiles.mjs\`. Do not edit: change /content and run it again.
> Headline and About live in \`brand/profiles.md\`. Paste each field into its form on LinkedIn.
> Never add phone or ID numbers to LinkedIn's public profile.

## Intro

${field('Name', profile.name)}${field('Location', profile.location)}${field('Website', profile.links?.github)}
## Experience
${jobs.length ? jobs.map(role).join('\n') : '\nNo jobs yet: the roles below go under Volunteering.\n'}
## Volunteering

${volunteer.map(role).join('\n')}
## Education

${live(education).map(school).join('\n')}
## Projects

${[...projects].sort((a, b) => (a.order ?? 99) - (b.order ?? 99)).map(project).join('\n')}
## Honors and awards

${activities.filter((a) => a.kind === 'award').sort(newestFirst).map(award).join('\n')}
## Skills

LinkedIn keeps up to 100. Pin the first three.

${skillList.map((s) => `- ${s}`).join('\n')}

## Languages

${languages.map((l) => `- ${l}`).join('\n')}
`;
}

await mkdir(OUT, { recursive: true });
await writeFile(join(OUT, 'README.md'), readme());
await writeFile(join(OUT, 'linkedin.md'), linkedin());
console.log(`✓ ${join('web', 'profiles-out')}/README.md, linkedin.md`);
