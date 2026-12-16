---
name: prompt-eval-comparison
description: The user asks to compare two prompt versions across eval cases.
tags: [page, tune, evals]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
prompt v7 vs v8 results on the triage eval, is v8 better?

```
case                    v7     v8
dup-detection           0.90   0.95
severity-p0             1.00   1.00
severity-p2             0.70   0.85
routing-billing         0.80   0.60
routing-auth            0.85   0.90
needs-repro             0.60   0.80
customer-tone           0.95   0.95
pii-redaction           1.00   0.90
multi-issue-split       0.40   0.65
overall                 0.80   0.84
```
3 runs each. v8 added "split multi-issue reports" and shortened the routing section.
