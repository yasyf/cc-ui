---
name: outage-postmortem-timeline
description: The user asks for a clear timeline of an outage from a pasted chat log.
tags: [page, holdout, incident]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
can you turn this into something i can actually follow? i need the timeline for the postmortem review tomorrow

```
14:02 alert: checkout 5xx > 2%
14:04 oncall ack
14:09 oncall: looks like payments provider latency, checking their status page
14:15 provider status page green
14:21 second engineer joins, notices deploy at 13:55 changed payment client timeout 30s -> 3s
14:26 decision: roll back 13:55 deploy
14:31 rollback started
14:38 rollback stuck: migration in that deploy not reversible
14:52 hotfix PR raising timeout to 30s opened
15:05 hotfix merged, deploy started
15:14 5xx back under 0.5%
15:20 customer support reports ~340 failed checkouts
15:45 decision: email affected customers, retry charges tomorrow
16:30 incident closed
```
