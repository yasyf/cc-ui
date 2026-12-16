---
name: merged-vs-deployed-fix
description: During an ongoing alert the user asks whether deploying what is merged will fix it.
tags: [page, tune, incident]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
whats our overall status? still getting these event loop lag alerts, if we do a deploy with whats merged so far will it fix it?

```
PR    what                                         merged   in prod
#5011 move PDF render off the main thread          yes      yes
#5014 cap JSON body size at 5MB                    yes      no
#5017 stream CSV export instead of buffering       yes      no
#5019 index on events(team_id, created_at)         yes      no   (migration)
#5020 drop sync bcrypt in login, use async         no (review)  no
#5023 lazy-load feature flags                      yes      no
#5025 bump worker pool 4 -> 8                      no (CI red)  no
```

profiles from the last alert: 46% of blocked time in bcrypt, 31% in CSV export buffering, 12% JSON parse of big bodies, rest misc.
