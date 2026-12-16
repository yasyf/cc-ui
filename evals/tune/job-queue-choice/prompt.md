---
name: job-queue-choice
description: The user asks which job queue to use, with measured numbers.
tags: [page, tune, design]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
we need to pick the queue for the new ingest pipeline. here's what we measured in the spike, which should we go with?

- managed cloud queue: 3,000 msg/s sustained, p99 enqueue 40ms, ~$90/mo at our volume, at-least-once, no ordering, visibility timeout max 12h
- redis streams (our existing cluster): 25,000 msg/s, p99 2ms, $0 extra, consumer groups, but we'd own retention and memory sizing, and the cluster had 2 failovers last quarter
- postgres SKIP LOCKED on our primary: 1,200 msg/s before p99 query latency on the primary doubled, transactional with our writes, $0 extra

expected load: 400 msg/s average, 2,500 msg/s burst for ~10 minutes after nightly imports. we must not lose jobs; duplicates are ok.
