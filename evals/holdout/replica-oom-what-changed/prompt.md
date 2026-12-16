---
name: replica-oom-what-changed
description: The user asks what changed to start replica out-of-memory kills.
tags: [page, holdout, incident]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
what is progress on figuring out what changed and is causing the OOMs, because this wasnt happening earlier today

replica RSS (GiB, limit 16) every 30 min since 06:00:
```
06:00 6.1  06:30 6.3  07:00 6.2  07:30 6.4  08:00 6.3  08:30 9.8  09:00 12.7  09:30 15.9 (OOM)  10:00 7.0  10:30 11.4  11:00 15.8 (OOM)  11:30 6.9  12:00 10.2
```

events:
- 08:10 deploy: query planner upgrade (v3.2 -> v3.4)
- 08:25 tenant import job started for the biggest tenant (still running)
- 09:35, 11:05 replica restarted by OOM killer
- 10:50 we raised work_mem from 64MB to 256MB thinking it would help sorts

what i've checked: the planner changelog mentions "hash joins may spill less"; the import job runs a lot of large joins.
