---
name: cost-before-after-by-role
description: The user asks how the cost-reduction plan turned out.
tags: [page, tune, cost]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
ok what about our original plan / all the cost stuff?

$/hour by role, before the plan vs now:
```
role            before   now     plan target
api             14.20    9.80    9.00
workers         31.50    18.40   15.00
database        22.00    22.00   18.00
search          8.40     4.10    4.50
ci runners      19.80    11.20   10.00
misc            3.10     3.00    3.00
```
the database line is waiting on the reserved instance purchase (approved, not bought).
