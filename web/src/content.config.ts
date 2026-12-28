// Content collections: the portfolio is generated from /content at the repo root.
// Every file is validated here at build time, so a typo fails the build instead of the page.
import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { parse } from 'yaml';

const CONTENT = '../content';

/** "YYYY-MM" or "YYYY-MM-DD". Kept as a string so it sorts and prints as written. */
const when = z.string().regex(/^\d{4}(-\d{2}(-\d{2})?)?$/, 'Use "YYYY", "YYYY-MM" or "YYYY-MM-DD"');
const url = z.url();
const optionalUrl = z.union([url, z.literal('')]).optional();

/** The four differentiators from brand/vision.md. Projects and activities are their proof. */
export const traitIds = ['systems', 'agents', 'community', 'real-problems'] as const;
const traits = z.array(z.enum(traitIds)).default([]);
const draft = z.boolean().default(false);

const profile = defineCollection({
  loader: file(`${CONTENT}/profile.yml`, { parser: (text) => [{ id: 'profile', ...parse(text) }] }),
  schema: z.object({
    name: z.string(),
    role: z.string(),
    statement: z.string(),
    lede: z.string(),
    location: z.string().optional(),
    email: z.union([z.email(), z.literal('')]).optional(),
    availability: z.string().optional(),
    links: z.object({
      github: optionalUrl, linkedin: optionalUrl, x: optionalUrl, instagram: optionalUrl,
    }).default({}),
    cv: z.string().optional(),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: `${CONTENT}/projects` }),
  schema: z.object({
    draft,
    title: z.string(),
    summary: z.string().max(160, 'Keep the summary to one line'),
    start: when,
    end: when.optional(),
    status: z.enum(['active', 'shipped', 'paused', 'archived']),
    role: z.string().optional(),
    stack: z.array(z.string()).default([]),
    traits,
    featured: z.boolean().default(false),
    order: z.number().default(99),
    tone: z.enum(['day', 'night']).default('day'),
    links: z.object({ repo: url.optional(), live: url.optional(), writeup: url.optional() }).default({}),
  }),
});

const activities = defineCollection({
  loader: glob({ pattern: '**/*.md', base: `${CONTENT}/activities` }),
  schema: z.object({
    draft,
    title: z.string(),
    kind: z.enum(['talk', 'workshop', 'community', 'event', 'hackathon', 'writing', 'award']),
    date: when,
    end: when.optional(),
    event: z.string().optional(),
    location: z.string().optional(),
    role: z.string().optional(),
    summary: z.string(),
    traits,
    featured: z.boolean().default(false),
    /** Page of this site that tells more, e.g. /projects/syntra. Used when the entry has no body. */
    see: z.string().startsWith('/').optional(),
    links: z.object({
      url: url.optional(), slides: url.optional(), video: url.optional(), repo: url.optional(),
    }).default({}),
  }),
});

const experience = defineCollection({
  loader: file(`${CONTENT}/experience.yml`),
  schema: z.object({
    draft,
    org: z.string(),
    role: z.string(),
    kind: z.enum(['job', 'internship', 'freelance', 'research', 'volunteer']),
    location: z.string().optional(),
    start: when,
    end: when.optional(),
    url: url.optional(),
    summary: z.string(),
    highlights: z.array(z.string()).default([]),
    stack: z.array(z.string()).default([]),
    traits,
  }),
});

const education = defineCollection({
  loader: file(`${CONTENT}/education.yml`),
  schema: z.object({
    draft,
    institution: z.string(),
    degree: z.string(),
    location: z.string().optional(),
    start: when,
    end: when.optional(),
    url: url.optional(),
    summary: z.string().optional(),
    highlights: z.array(z.string()).default([]),
  }),
});

const skills = defineCollection({
  loader: file(`${CONTENT}/skills.yml`),
  schema: z.object({
    draft,
    name: z.string(),
    order: z.number().default(99),
    items: z.array(z.string()).min(1),
  }),
});

export const collections = { profile, projects, activities, experience, education, skills };
