---
name: disk-filling-tldr
description: The user asks why a database disk started filling and how it will be prevented.
tags: [page, tune, incident]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
status and also whats the tl;dr on why disk started filling up yesterday? what changed and how are we preventing it?

disk used % on the primary, hourly:
```
dec 14 08:00 41   12:00 42   16:00 44   20:00 52
dec 15 00:00 61   04:00 68   08:00 74   12:00 79   16:00 71   20:00 64
dec 16 00:00 58   04:00 55   08:00 54
```

what we know:
- dec 14 17:30: release 2026.12.14 went out, it turned on WAL archiving to the new backup bucket
- the archiver was failing auth to the bucket (wrong role), so WAL segments piled up locally instead of being shipped and deleted
- dec 15 13:10: role fixed by hand, archiver caught up, disk started dropping
- no alert fired: the disk alert is at 85%
- prevention ideas so far: alert on archiver failures, alert on disk growth rate, add the role to IaC
