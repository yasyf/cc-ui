---
name: ci-duration-regression
description: The user asks why CI got slower, with per-step timings.
tags: [page, tune, ci]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
CI went from ~11 min to ~19 min this week, why?

median step durations (min), last week vs this week:
```
step                 last   this
checkout             0.4    0.4
restore cache        0.6    3.9
install deps         1.2    1.3
typecheck            1.8    1.9
unit tests           3.1    3.3
build                2.2    5.6
e2e (sharded x4)     1.9    2.0
upload artifacts     0.3    0.4
```

changes this week: cache key now includes the lockfile hash of every workspace (was root only), and the build step now also builds the docs site.
