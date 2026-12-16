---
name: primary-replica-release-handover
description: The user asks how the old and new release swap of a primary and its replica works.
tags: [page, tune, architecture]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
explain to me how the old and new thing works for releasing the db primary

old: stop primary, deploy new binary, start primary, replica reconnects. ~40s of write downtime.

new (from the PR):
1. start a new replica on the new binary, let it catch up from the WAL stream
2. when lag < 100ms, primary enters "draining": rejects new transactions with a retryable error, finishes in-flight ones
3. primary flushes and sends its final LSN to the new replica
4. new replica applies up to that LSN and promotes itself
5. router flips writes to the new primary
6. old primary becomes a replica of the new one, or is shut down
expected write unavailability: ~1-2s (drain + promote).
