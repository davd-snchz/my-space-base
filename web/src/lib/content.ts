// Helpers over the content collections: drafts, sorting, dates, traits.
import { getCollection, getEntry, type CollectionEntry, type CollectionKey } from 'astro:content';

/** Drafts show in `astro dev`, or in a build with SHOW_DRAFTS=1 (previews). Never in production. */
export const showDrafts = import.meta.env.DEV || process.env.SHOW_DRAFTS === '1';

export async function published<C extends CollectionKey>(name: C): Promise<CollectionEntry<C>[]> {
  const all = await getCollection(name);
  return all.filter((e: any) => showDrafts || !e.data.draft) as CollectionEntry<C>[];
}

export async function profile() {
  const entry = await getEntry('profile', 'profile');
  if (!entry) throw new Error('content/profile.yml is missing');
  return entry.data;
}

/** Newest first, by end date (current roles first), then start. */
export const byRecent = <T extends { data: { start?: string; end?: string; date?: string } }>(a: T, b: T) => {
  const key = (e: T) => (e.data.end ? e.data.end : e.data.date ?? '9999') + (e.data.start ?? e.data.date ?? '');
  return key(b).localeCompare(key(a));
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2025-06" -> "2025 / 06" (mono metadata format from voice.md). */
export const mono = (d: string) => d.slice(0, 7).replace('-', ' / ');
/** "2025-06" -> "Jun 2025", for machine-readable-but-human contexts. */
export const human = (d: string) => `${MONTHS[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`;
export const range = (start: string, end?: string, current = 'now') => `${mono(start)} — ${end ? mono(end) : current}`;

export const traitInfo = {
  systems: { name: 'Systems thinker', line: 'Architecture and designs that hold under complexity.' },
  agents: { name: 'Builds with agents', line: 'AI as a working material, not a feature.' },
  community: { name: 'Lights up communities', line: 'Organises, teaches, makes others start.' },
  'real-problems': { name: 'Solves real problems', line: 'Systems, robotics, agents: whatever the problem needs.' },
} as const;
export type Trait = keyof typeof traitInfo;

export const kindLabel: Record<string, string> = {
  talk: 'Talk', workshop: 'Workshop', community: 'Community', event: 'Event',
  hackathon: 'Hackathon', writing: 'Writing', award: 'Award',
  job: 'Role', internship: 'Internship', freelance: 'Freelance', research: 'Research', volunteer: 'Volunteer',
};

/** Splits "I build systems *with my own light.*" into plain text and an accent phrase whose last word is red. */
export function statementParts(s: string) {
  const m = s.match(/^(.*?)\*(.+)\*(.*)$/);
  if (!m) return { before: s, accent: '', red: '', after: '' };
  const words = m[2].trim().split(' ');
  const red = words.pop()!;
  return { before: m[1], accent: words.length ? words.join(' ') + ' ' : '', red, after: m[3] };
}
