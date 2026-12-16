---
name: old-new-run-format-read-path
description: The user asks whether old runs were migrated and how the viewer reads both formats.
tags: [page, tune, architecture]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
have we already migrated all the old runs? or how does this work with viewing all the ones in the old format?

what's in the code:
- v1 runs: one JSON blob per run in `runs.payload` (postgres), up to 20MB
- v2 runs: segments in the bucket + manifest row (from last month's change)
- the viewer API checks `runs.format`; v1 -> read payload column, convert to v2 event shape in memory; v2 -> manifest + segments
- a backfill script exists to convert v1 -> v2 but has only been run for runs newer than 90 days (1.2M of 4.8M converted)
- v1 conversion in the viewer takes ~800ms for big runs
