---
name: plan-vs-actual-routing
description: The user asks where the original multi-phase plan stands after weeks of work.
tags: [page, tune, status]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
what about all our remaining work from the original plan? including moving all the routing over, full SQL compat for multitenant, etc. where are we at with all that?

for reference, the plan doc we agreed on in october:

1. tenant-aware connection router (phase 1)
2. move read routing to router (phase 1)
3. move write routing to router (phase 2)
4. per-tenant SQL dialect shim: SELECT/INSERT/UPDATE (phase 2)
5. dialect shim: DDL + transactions (phase 3)
6. multitenant compat test suite green (phase 3)
7. retire legacy pgbouncer pool (phase 3)
8. dashboards + alerts on router (phase 1)

and what's actually landed / open, from my notes:

- router service: merged #3880, deployed to prod nov 4
- read routing: merged #3902, deployed, 100% of tenants
- write routing: #3977 open, CI green, waiting on review for 6 days
- dialect shim SELECT/INSERT: merged #3951. UPDATE: not started
- DDL/transactions: design only, nothing written
- compat suite: 212/340 passing on staging
- pgbouncer retire: blocked on write routing
- dashboards: merged, but no alerts yet
