---
name: reviewer-variants-recall-vs-cost
description: The user asks for the results of testing PR reviewer variants on recall and cost.
tags: [page, tune, evals]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
results are in from the reviewer variants run on the 120 seeded-bug PRs, which should we ship?

```
variant              recall  false pos/PR  $/PR   p50 s  p90 s
baseline (current)   0.61    0.9           0.42   48     110
big-model-all        0.83    0.7           2.10   95     240
big-model-risky      0.79    0.8           0.88   60     150
two-pass             0.76    1.4           0.71   70     160
cheap-model-wide     0.58    2.1           0.19   35     80
big-model-diff-only  0.70    0.6           0.95   55     130
```
budget ceiling is $1.00/PR, p90 must stay under 3 min.
