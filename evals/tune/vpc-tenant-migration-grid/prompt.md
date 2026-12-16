---
name: vpc-tenant-migration-grid
description: Mid-migration status of 24 tenants moving to a shared VPC ahead of a demo.
tags: [page, tune, status]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
whats the status of the VPC stuff? we have a demo coming up so lets pause any further changes for a day now, but tell me current status

```
tenant      vpc        health   last change
tenant-01   shared     ok       nov 28
tenant-02   shared     ok       nov 28
tenant-03   shared     ok       nov 29
tenant-04   shared     degraded (p95 +40ms since move)   nov 29
tenant-05   shared     ok       nov 30
tenant-06   legacy     ok       -
tenant-07   shared     ok       dec 1
tenant-08   moving     ok       dec 2 (peering done, DNS not cut)
tenant-09   legacy     ok       -
tenant-10   shared     ok       dec 1
tenant-11   shared     ok       dec 1
tenant-12   legacy     ok       -
tenant-13   shared     ok       dec 2
tenant-14   shared     failed rollback   dec 2 (NAT quota)
tenant-15   legacy     ok       -
tenant-16   shared     ok       dec 2
tenant-17   legacy     ok       -
tenant-18   shared     ok       dec 3
tenant-19   legacy     ok       -
tenant-20   moving     ok       dec 3 (peering done, DNS not cut)
tenant-21   shared     ok       dec 3
tenant-22   legacy     ok       -
tenant-23   legacy     ok       -
tenant-24   shared     ok       dec 3
```

the demo is on tenant-04's stack.
