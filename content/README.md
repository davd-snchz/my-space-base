# content

Everything the portfolio says lives here. `web/src/content.config.ts` validates every file
at build time (Zod), so a missing field or a bad date fails the build with a clear message.

| File | What | Page |
|---|---|---|
| `profile.yml` | Name, role, statement, lede, location, email, links, CV | Home hero, contact, footer, SEO |
| `projects/*.md` | One file per project; Markdown body = case study | `/projects`, `/projects/<file>` |
| `activities/*.md` | Talks, workshops, communities, hackathons, awards; body optional | `/activities` (own page only if it has a body) |
| `commits/<project>.json` | Commit messages of a project, oldest first, as a snapshot of git | Home and the project's page |
| `experience.yml` | Roles (job, internship, freelance, research, volunteer) | `/experience`, home |
| `education.yml` | Degrees and courses | `/experience` |
| `skills.yml` | Groups of skills, no levels | `/experience` |

## Rules

- Dates are `"YYYY-MM"` (or `"YYYY-MM-DD"`), quoted. Leave `end` out for something ongoing.
- `traits` link work to the four differentiators in `brand/vision.md`:
  `systems`, `agents`, `community`, `real-problems`. The home page lists each trait with its proof.
- `draft: true` shows an entry in `npm run dev` and `npm run build:preview` only, never in production.
  The current entries are all drafts with example text: replace them.
- Projects: all of them are on the home page, by `order` (the first four with a band of their own). `tone: night` gives the
  project a dark page, for colder or more introspective pieces.
- `see` on an activity without a body is the page its row leads to (`/projects/syntra`, `/experience#uco`).
- Write in English, following `brand/voice.md`. Summaries are one line (max 160 characters).
