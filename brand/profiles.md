# Profiles

> Status: v1.0 (Phase 5). Texts for each network, written with `brand/voice.md`.
> Facts come from `/content`, the same source as the web. Pick one option per field
> (the first is the recommended one), then paste it by hand. Character limits change:
> check them on the day. Never publish phone or ID numbers on any network.

## Shared

- **Name:** David Sánchez
- **Avatar:** `brand/templates/out/avatar.png` on every network.
- **Link:** the web once it is live. Until then, GitHub (`https://github.com/davd-snchz`).
- **Statement, everywhere:** *I build applied systems that enlighten real-world problems.* (`content/profile.yml` > `statement`)
- **Keywords:** Voice AI · Multi-agent systems · Robotics (banners)
- **Role line:** *AI agents and systems engineer.* (`content/profile.yml` > `role`)
- **Contact email:** the one in `content/profile.yml`.

## LinkedIn

**Headline** (limit 220). Audience 1 reads this first: say what you build.

1. I build applied systems that enlighten real-world problems · Voice AI · Multi-agent systems · Robotics
2. AI agents and systems engineer · Voice AI, multi-agent systems, robotics · Computer Engineering, University of Córdoba
3. I build AI agents that talk, coordinate and act in the real world · Computer Engineering, University of Córdoba
4. AI agents and distributed systems · Coordinator, SalmorejoTech 2027 · Computer Engineering, University of Córdoba

**About** (limit 2,600; the first lines show before "see more")

> I build AI agents that talk, coordinate with each other and act in the real world.
>
> I like the problems most people walk around: a voice that has to answer before the
> silence gets awkward, a swarm that has to hold a shape with no one in charge. That
> is where I stay until it works.
>
> What I'm building:
> · Eclipse (formerly Aigis): a voice assistant that runs on my own PC and hands the heavy work to Claude while we keep talking.
> · DroneSwarm: drones with no central coordinator that copy a human hand in real time,
> over ROS 2 and DDS.
>
> How I build: Domain-Driven Design and hexagonal architecture, tests first, so the
> system still makes sense when the requirements move. Before the agents, I designed
> the infrastructure of Syntra (highest distinction, 9.8/10) and wrote mystash to learn
> DDD properly.
>
> Around the work: I coordinate SalmorejoTech 2027, the Free Software Lab's tech
> conference, with 30+ volunteers, and I teach Git, Python and Docker workshops so
> other students start building too.
>
> Third year of Computer Engineering at the University of Córdoba. Open to internships
> and research programs where AI agents meet the real world.

**Sections** (Experience, Volunteering, Education, Projects, Honors, Skills): generated from
`/content`. Run `npm run profiles` in `web/` and open `web/profiles-out/linkedin.md`,
or download the `profiles` artifact of the latest `profiles` workflow run. Every field is
ready to paste, with its character count.

**Banner:** `banner-linkedin.png`. **Featured:** the web, then `post-droneswarm.png` and `post-aigis.png`.

## X

**Bio** (limit 160)

1. I build applied systems that enlighten real-world problems. Voice AI · Multi-agent systems · Robotics.
2. AI agents and systems engineer. Voice AI, swarms, robotics. Building from source in Córdoba.
3. AI agents and distributed systems. Notes from inside hard problems.

**Pinned post** (draft)

> Most code is reflected light: copied patterns, borrowed certainty.
> I build from source. Right now: a voice agent that runs on my own machine, and a
> drone swarm where no one is in charge.

**Header:** `banner-x.png`. **Location:** Córdoba, Spain.

## GitHub

**Bio** (limit 160)

1. I build applied systems that enlighten real-world problems. Voice AI · Multi-agent systems · Robotics.
2. AI agents and systems engineer. Voice AI, multi-agent systems, robotics.

**Profile README:** generated from `/content` by `web/scripts/export-profiles.mjs`
and pushed to `davd-snchz/davd-snchz` by the `profiles` workflow on every change to
`/content` (see `web/README.md` for the one-time setup). Do not edit it by hand.

**Pinned repos:** DroneSwarm, Eclipse (the repo is still called Aigis), mystash, Syntra, QuickTasks, my-space-base.

**Repo social previews:** one entry per repo in `brand/templates/copy.json` > `social-preview`
(`social-preview-<repo>.png`). Upload in each repo's Settings > General > Social preview.

## Instagram

The account (`@davd.sanchz`) is private and is not linked from anywhere. If it ever
joins the brand:

**Bio** (limit 150)

1. AI agents and systems engineer. Notes after dark.
2. I build applied systems that enlighten real-world problems. Notes after dark.

**Highlights** (covers in `out/highlight-*.png`): Work · Notes · Systems · Talks · Me

**Grid rule:** day posts for work, night stories for notes. One red element per piece.

## Images in use

| Image | Where |
|---|---|
| `avatar.png` | Every network |
| `banner-linkedin.png`, `banner-x.png` | LinkedIn banner, X header |
| `social-preview-<repo>.png` | Each GitHub repo |
| `og-home.png`, `og-projects.png`, `og-experience.png`, `og-activities.png` | Web link previews |
| `post-droneswarm.png`, `post-aigis.png`, `post-launch.png` | LinkedIn posts and Featured |
| `thumbnail-workshops.png` | Workshop recordings or slides cover |
| `story-salmorejotech.png` | Stories about the conference |

## Taglines in use

- *I build applied systems that enlighten real-world problems.* Statement: web hero and footer, home OG image, README header, banners (with the keywords), bios.
