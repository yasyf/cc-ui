---
name: local-dev-onboarding
description: A new teammate asks how to get a local dev loop running across several services.
tags: [page, tune, guide]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
I'm new on the team, how do I get a local loop running? I'm mostly going to be working on the web app and the notifications service.

from the repo docs:
- `make bootstrap` installs toolchains (node 22, go 1.24) and writes .env.local from the template
- services: web (vite, :5173), api (go, :8080), notifications (go, :8090), postgres (docker, :5432), redis (docker, :6379)
- web talks to api; api publishes to redis; notifications consumes redis and calls api for user prefs
- `make up` starts postgres + redis; `make dev web` / `make dev api` / `make dev notifications` start each with hot reload
- seed data: `make seed` (needs api running)
- you can point web at staging api instead with `API_URL=https://api.staging.example.dev make dev web`
- common trap: notifications needs `REDIS_STREAM=notif-dev-$USER` or it eats other devs' events on the shared staging redis
