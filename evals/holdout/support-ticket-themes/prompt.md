---
name: support-ticket-themes
description: The user asks for the themes across a batch of support tickets.
tags: [page, holdout, data]
max_turns: 20
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---
what are the themes in this week's tickets? one line each:

```
1  export to CSV times out for big workspaces
2  can't find where to change billing email
3  SSO login loops back to the login page (Okta)
4  CSV export missing the custom fields
5  invoice shows wrong currency after plan change
6  SSO: new users not auto-provisioned
7  mobile app logs out every day
8  export to CSV never arrives by email
9  how do I add a second admin?
10 billing email change didn't take
11 SSO login loop again, after IdP cert rotation
12 mobile: push notifications stopped
13 CSV export took 40 min
14 refund request for duplicate charge
15 mobile app crash on Android 15 when opening attachments
16 where is the API key page?
17 duplicate charge after card update
18 SSO loop, same customer as #3
19 can't invite users, says seat limit but we have seats
20 export to Excel would be nice
```
