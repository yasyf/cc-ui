---
name: per-run-sidecar-cost-scaling
description: The user asks whether a per-run sidecar scales poorly on cost.
tags: [page, holdout, cost]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
also detail the cost of a per-run sidecar, doesnt that scale poorly?

measured on staging:
- per-run sidecar: 0.25 vCPU + 256MB reserved per run, runs last ~4 min on average, ~$0.0011 per run
- shared per-pod agent: 1 vCPU + 1GB per node, handles up to ~150 concurrent runs, ~$0.035/hour per node
- today: 20k runs/day, peak 300 concurrent
- forecast: 200k runs/day by Q3, peak 3,000 concurrent
