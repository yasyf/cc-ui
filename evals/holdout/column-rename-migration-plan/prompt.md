---
name: column-rename-migration-plan
description: The user asks for a plan to rename a column used by several services.
tags: [page, holdout, review]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
we need to rename `accounts.plan` to `accounts.tier` across the api, the billing worker and the analytics export. how do we do it without downtime? lay out the plan.

facts:
- postgres, 9M rows
- the api and billing worker deploy independently; analytics export is a nightly job owned by another team
- an ORM maps the column in api and worker; analytics uses raw SQL
- we can't take a write lock on accounts for more than ~1s
