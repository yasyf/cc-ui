---
name: flaky-test-triage
description: The user asks which tests are actually flaky from a month of CI runs.
tags: [page, tune, ci]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
which of these are actually flaky vs just broken? i want to quarantine the right ones

failures over the last 30 runs of main:
```
test                                   fails  first seen  notes
billing/invoice_rounding_test          30/30  run 1       started after currency PR
auth/session_refresh_test               9/30  run 2       passes on retry
search/reindex_test                     4/30  run 7       only on arm runners
ui/checkout_flow.spec                  11/30  run 1       timeouts, passes on retry
api/rate_limit_test                     1/30  run 22      single failure
sync/conflict_merge_test               17/30  run 14      started after merge of #771
export/csv_unicode_test                 6/30  run 3       passes on retry
```
