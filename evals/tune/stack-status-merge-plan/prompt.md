---
name: stack-status-merge-plan
description: A ten-PR stack with mixed CI and review states; the user asks for overall status and a merge and deploy plan.
tags: [page, tune, status]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
ok here's where the hostname stack is, from `gh pr list` and the checks tab:

```
#4101 team-slug hostnames: schema + backfill script      approved   CI green   base: dev
#4102 team-slug hostnames: resolver reads new column      approved   CI green   base: #4101
#4103 team-slug hostnames: cert issuance per slug         changes requested (cert TTL)   CI green   base: #4102
#4104 team-slug hostnames: router accepts both hosts      approved   CI red (e2e: hostname_redirect_test timeout)   base: #4103
#4105 team-slug hostnames: dashboard links use slug       no review   CI green   base: #4104
#4106 team-slug hostnames: SDK base URL from slug         approved   CI pending   base: #4105
#4107 team-slug hostnames: email templates                approved   CI green   base: #4106
#4108 team-slug hostnames: old host 301s                  no review   CI green   base: #4107
#4109 team-slug hostnames: drop legacy host column        no review   CI green   base: #4108   (migration)
#4110 team-slug hostnames: docs                           approved   CI green   base: #4109
```

backfill for #4101 has to run in prod before #4102 deploys, and #4109 can't go out until every tenant has been on the new hosts for a week.

overall status? plan the merge and deploy
