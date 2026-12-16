---
name: ci-cost-savings-modeled-vs-measured
description: The user asks how two batches of CI cost cuts went.
tags: [page, tune, cost]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
also how did all the CI cost cutting batches 1 and 2 go

```
batch  change                              live      modeled $/mo   measured $/mo
1      spot runners for unit tests         nov 3     -4,200         -3,900
1      cache node_modules per lockfile     nov 3     -1,100         -1,450
1      cancel superseded PR builds         nov 5     -2,000         -2,600
1      smaller runner for lint             nov 5     -300           -280
2      skip e2e on docs-only PRs           nov 20    -900           -150
2      shard e2e by timing                 nov 21    -1,500         +200
2      nightly instead of per-PR perf      nov 24    -2,800         -2,750
```
total CI spend: $31,800/mo before batch 1.
