# When a page is the answer: examples

<examples>
<example label="page">
"where's the search v2 rollout at?" with six services' rollout percentages and error rates pasted.
A glance strip with the overall state, a table of services toned by health, and the next two steps: the reader sees at once which service holds the rollout.
</example>
<example label="prose">
"is the 2.3 tag cut yet?" with `git tag` output showing `v2.3.0`.
"Yes, v2.3.0 is tagged." One line answers it; a page would bury it.
</example>
<example label="page">
"how does token refresh work between the app, the gateway and the auth service?"
A sequence or flow diagram of who calls whom and when the token rotates, with a callout on the failure path. The answer is a picture.
</example>
<example label="prose">
"why a partial index on `orders(status)` instead of a full one? just explain"
One paragraph: most rows are `closed`, and the queries only read open ones, so the partial index is a fraction of the size.
</example>
</examples>
