---
name: release-candidate-readiness
description: The user asks what is left before trying another release candidate.
tags: [page, tune, status]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
whats left before we try an RC again?

last RC (rc.3) failed on: migration 0418 timing out on the large tenants, the desktop auto-update signature mismatch, and 2 flaky e2e specs. since then:

- 0418 rewritten to batch in 10k rows: merged, tested on staging copy of largest tenant, 4m12s (was timing out at 30m)
- signature mismatch: root cause found (cert rotated, CI still had old one), CI secret updated, no new build signed yet
- flaky spec `checkout_retry.spec.ts`: quarantined
- flaky spec `invite_flow.spec.ts`: fix in PR #2231, not merged
- release notes: not written
- on-call sign-off for the release window: not asked
