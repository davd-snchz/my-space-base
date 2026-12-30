---
title: Techie
summary: An app that keeps every date you could apply to in one place, and shows how much time is left for each.
start: "2026-12"
status: active
role: Solo
stack: [TypeScript, Next.js, React, PostgreSQL, Drizzle, Better Auth, MCP, Playwright, Docker]
traits: [real-problems, agents, systems]
featured: true
order: 3
tone: night
links:
  live: https://techie.davdsanchz.es/en
  repo: https://github.com/davd-snchz/techie
---

## What's next, and how long you have

Scholarships, hackathons, internships, talks. Each one opens on one date, closes on
another and happens on a third, and they all live on different websites. Techie keeps
them together and answers one question: what do I have to do next, and how long do I
have to do it?

## Two ways to look at time

- **The Timeline.** A line of spikes, one for each opportunity. The closer the date, the
  longer the spike.
- **The Galaxy.** The same dates as stars around a black hole, which stands for now. The
  closer the star, the less time is left, and whatever has passed falls in. You can pull a
  star from its place: a thread ties it, and it always goes back, because pulling a date
  does not move it.

Red means one thing in the whole app: a week or less to apply.

## Found by one, useful to many

There is a shared feed where people publish what they find, so that others can add it to
their own timeline. What you add is your own copy: nobody else's edits reach it.

## Your AI can use it too

Techie is also an MCP server. You connect the assistant you already use, and it can look
at your dates, add new ones and correct them. It can never delete anything or publish in
your name. Text that comes from the feed reaches it marked as data written by strangers,
because anyone can write there.

## Under it

The rules about dates and time zones are pure functions that never ask what time it is:
they are told. The operations are tested against a real Postgres, and the pages with
Playwright. Every version that passes is built into a Docker image, and backups are
encrypted and rehearsed.
