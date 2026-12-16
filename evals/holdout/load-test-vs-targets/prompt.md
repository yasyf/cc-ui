---
name: load-test-vs-targets
description: The user asks whether a load test passed its latency targets.
tags: [page, holdout, perf]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
are we passing the perf numbers? i can't tell from the load test output

```
endpoint             rps    p50ms  p95ms  p99ms  errors  target p95
GET /feed            1200   38     140    410    0.0%    200
POST /posts          300    55     230    900    0.1%    250
GET /search          450    90     610    1800   0.4%    500
GET /profile/:id     800    22     70     190    0.0%    150
POST /upload         60     400    1900   4200   1.8%    2000
```
error budget: 0.5%.
