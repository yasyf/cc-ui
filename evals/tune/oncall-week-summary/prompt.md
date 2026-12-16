---
name: oncall-week-summary
description: The user asks for a summary of a week of on-call pages.
tags: [page, tune, incident]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
summarize my on-call week for the handoff

```
mon 02:14  api 5xx spike, 6 min, self-resolved (deploy warmup)
mon 11:30  disk 85% on logs-2, rotated, fixed retention config (PR #1201)
tue 03:50  api 5xx spike, 5 min, self-resolved (deploy warmup)
wed 14:05  payment webhook backlog, provider outage, waited it out (52 min)
wed 22:40  api 5xx spike, 7 min, self-resolved (deploy warmup)
thu 09:15  cert expiry warning for status page, renewed by hand
fri 01:20  queue depth alert, worker stuck on poison message, removed it, PR #1210 adds a dead-letter queue (open)
fri 16:45  api 5xx spike, 6 min, self-resolved (deploy warmup)
```
