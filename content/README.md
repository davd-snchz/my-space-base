# content

Everything the portfolio says lives here. `web/src/content.config.ts` validates every file
at build time (Zod), so a missing field or a bad date fails the build with a clear message.

| File | What | Page |
|---|---|---|
| `profile.yml` | Name, role, statement, lede, location, email, links, CV | Home hero, contact, footer, SEO |
| `projects/*.md` | One file per project; Markdown body = case study | `/projects`, `/projects/<file>` |
| `activities/*.md` | Talks, workshops, communities, hackathons, awards; body optional | `/activities` (own page only if it has a body) |
| `experience.yml` | Roles (job, internship, freelance, research, volunteer) | `/experience`, home |
| `education.yml` | Degrees and courses | `/experience` |
| `skills.yml` | Groups of skills, no levels | `/experience` |

## Rules

- Dates are `"YYYY-MM"` (or `"YYYY-MM-DD"`), quoted. Leave `end` out for something ongoing.
- `traits` link work to the four differentiators in `brand/vision.md`:
  `systems`, `agents`, `community`, `real-problems`. The home page lists each trait with its proof.
- `draft: true` shows an entry in `npm run dev` and `npm run build:preview` only, never in production.
  The current entries are all drafts with example text: replace them.
- Projects: `featured: true` puts them on the home page (max 3, by `order`). `tone: night` gives the
  project a dark page, for colder or more introspective pieces.
- Write in English, following `brand/voice.md`. Summaries are one line (max 160 characters).
