---
name: prose-staging-dashboard-url
description: Asks for a URL that is in the pasted config; the URL is the answer.
tags: [prose, tune]
max_turns: 8
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
whats the url for the staging dashboard again? it's somewhere in here

```
[envs.staging]
api = "https://api.staging.example.dev"
dashboard = "https://app.staging.example.dev"
grafana = "https://grafana.internal.example.dev/d/staging"
```
