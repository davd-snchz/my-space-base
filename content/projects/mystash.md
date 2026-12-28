---
title: mystash
summary: Backend for a social app to log and share what you play, watch and read, built to learn DDD properly.
start: "2025-07"
end: "2026-09"
status: paused
role: Solo · backend
stack: [Python, FastAPI, MongoDB, Docker, pytest, uv]
traits: [systems]
featured: true
order: 3
links:
  repo: https://github.com/davd-snchz/mystash
---

## By hand

A side project with one rule: write it myself, so I actually learn Clean Architecture
and Domain-Driven Design instead of copying their shape.

## What it does

A REST API where users create records of their interests. Video games first; music,
films, series, workouts and books were the plan. The domain sits in the centre, with
FastAPI and MongoDB as adapters around it, so either can change without touching the
rules.

## What stayed with me

More than 100 commits, tested with pytest and containerised with Docker. It is where
the habits that shaped DroneSwarm and Eclipse came from: ports and adapters, tests on
behaviour, and a domain that does not know about the database.
