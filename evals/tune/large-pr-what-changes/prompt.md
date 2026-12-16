---
name: large-pr-what-changes
description: The user asks what a large PR actually changes and where to look as a reviewer.
tags: [page, tune, review]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
this PR is huge, what does it actually change and what should I look at?

`gh pr view 3310` summary + diffstat:
```
title: billing: move invoice generation to the job runner
 src/billing/invoice.ts            | 412 ++++------
 src/billing/invoice_job.ts        | 260 ++++++ (new)
 src/jobs/registry.ts              |  14 +
 src/api/routes/billing.ts         |  88 +--
 migrations/0512_invoice_jobs.sql  |  41 + (new table invoice_jobs)
 src/billing/__tests__/*.ts        | 530 +++++---
 docs/billing.md                   |  60 ++-
```
description: invoices were generated inline in the request (timeouts for big teams). now the route enqueues a job; the job writes the invoice and emails it. idempotency key = team_id + period. old inline path deleted.
