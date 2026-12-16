---
name: dependency-upgrade-impact
description: The user asks which packages a framework major upgrade breaks.
tags: [page, tune, review]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
what does the UI framework 18 -> 19 upgrade break across our packages? here's the codemod dry run + typecheck output summarized:

```
package            codemod changes   type errors after   uses removed APIs           tests
web-app            142               31                  legacy context (2 files)    pass after fixes? unknown
admin              40                0                   none                        pass
design-system      88                12                  forwardRef everywhere       fail (snapshot)
docs-site          5                 0                   none                        pass
embed-widget       22                9                   string refs (1 file)        fail
email-templates    0                 0                   server renderer API (moved) fail to build
mobile-web         60                4                   none                        pass
storybook          10                2                   addon not compatible yet    blocked
```
