---
name: pool-exhaustion-what-changed
description: The user asks what changed to cause connection pool exhaustion.
tags: [page, tune, incident]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
what changed to cause this to start?

pool saturation (in-use / max, api service) per 15 min, today:
```
09:00 41%  09:15 44%  09:30 43%  09:45 46%  10:00 48%  10:15 71%  10:30 88%  10:45 100%  11:00 100%  11:15 100%  11:30 97%
```

deploys today:
```
09:20  web   2026.12.16.1   copy changes
10:05  api   2026.12.16.2   "batch notifications endpoint" + ORM upgrade 4.1 -> 4.2
10:40  worker 2026.12.16.3  retry tuning
```

p99 of `POST /notifications/batch` is 9.4s since 10:05; it didn't exist before. ORM 4.2 release notes: "transactions now held open until response is serialized".
