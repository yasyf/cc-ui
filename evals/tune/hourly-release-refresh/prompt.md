---
name: hourly-release-refresh
description: Hourly release rollout status refreshed twice at one living link; reply carries the tailnet link and no loopback URL.
tags: [page, tune, status]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
I want an hourly living status for the v2.14 release rollout that updates in place at one link. Publish the 9:00 reading first, then refresh the same status with the 10:00 reading below and reply with the 10:00 update.

9:00 reading:
- checkout-api: 25% rollout, 0.04% 5xx, p99 142ms, healthy
- search-worker: 25% rollout, 0.02% 5xx, p99 88ms, healthy
- billing-sync: 10% rollout, 0.68% 5xx, p99 310ms, held (retry spike on shard 3)
- web-edge: 50% rollout, 0.01% 5xx, p99 41ms, healthy

10:00 reading:
- checkout-api: 50% rollout, 0.05% 5xx, p99 148ms, healthy
- search-worker: 50% rollout, 0.02% 5xx, p99 91ms, healthy
- billing-sync: 10% rollout, 0.11% 5xx, p99 185ms, recovering (shard 3 retry patch live, holding 1h)
- web-edge: 100% rollout, 0.01% 5xx, p99 39ms, complete
