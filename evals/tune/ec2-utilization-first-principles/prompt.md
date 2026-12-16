---
name: ec2-utilization-first-principles
description: The user asks to cut EC2 spend from first principles, with spend and utilization.
tags: [page, tune, cost]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
can we turn off most of this? EC2 compute dominates at $40k/mo with only ~6% utilization, lets solve this properly, first principles

```
group                     instances  type         $/mo     avg CPU  avg mem
ci-runners (always on)    40         c6i.4xlarge  19,600   4%       9%
staging-full              12         m6i.2xlarge  4,200    3%       20%
batch-workers             8          r6i.4xlarge  7,800    11%      38%
bastions + misc           6          t3.large     480      1%       10%
prod api                  9          m6i.xlarge   2,500    35%      45%
dev boxes (per engineer)  18         m6i.2xlarge  5,400    2%       12%
```
CI demand: busy 9am-7pm weekdays, near zero otherwise.
