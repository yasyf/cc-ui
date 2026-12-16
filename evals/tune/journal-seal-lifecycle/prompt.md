---
name: journal-seal-lifecycle
description: The user asks for an explanation of a run journal's seal step.
tags: [page, tune, architecture]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
explain the seal thing

context from the code you read earlier:
- a running job appends events to a local journal file and streams each frame to subscribers over websocket
- every 30s, and when the job ends, the journal is "sealed": the current segment is closed, checksummed, and uploaded to the bucket as an immutable segment
- after upload, a manifest row in postgres points at the segment list; the local copy is kept until the job ends
- viewers of a finished job read the manifest, then fetch segments from the bucket; viewers of a running job get sealed segments from the bucket plus the live tail over websocket
- if the worker dies before a seal, events since the last seal are lost from storage but were already streamed to anyone watching
