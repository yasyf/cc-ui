---
name: incident-fix-tracker
description: After an incident the user asks for the status of every bug and fix found.
tags: [page, tune, incident]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
give me the status of every bug and every fix from this incident

what we found during the friday page:

1. alert fired 22 min after error rate crossed threshold (eval window too long): fix PR #881 merged, deployed
2. pager routed to the wrong rotation: config fixed by hand, no PR
3. bad deploy wasn't auto-rolled back (health check only hits /healthz): PR #884 open, review
4. runbook link in the alert 404s: not fixed
5. status page updated 40 min late, manual step: proposal written, no work
6. retry storm from the SDK amplified the outage: SDK PR #890 merged, not released
7. db connection limit too low for the retry spike: raised in prod by hand, IaC not updated
8. dashboards missing per-tenant error rate: PR #893 draft
9. incident channel had 3 parallel threads, nobody owned comms: no fix proposed
10. postmortem doc: drafted, not reviewed
11. two customers' webhooks failed and weren't replayed: replay script written, not run
12. logging dropped 15% of lines under load: root cause unknown
