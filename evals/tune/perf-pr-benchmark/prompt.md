---
name: perf-pr-benchmark
description: The user asks whether a performance PR helped, with benchmark numbers.
tags: [page, tune, perf]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
did the arena allocator PR actually help? bench output before/after:

```
benchmark              before ns/op   after ns/op   before allocs   after allocs
ParseSmall             1,840          1,120         42              3
ParseLarge             412,000        298,000       9,800           12
SerializeSmall         920            940           11              11
SerializeLarge         210,000        205,000       1,100           1,100
RoundTripMixed         96,000         61,000        2,400           260
```
RSS during the large parse went from 210MB to 260MB.
