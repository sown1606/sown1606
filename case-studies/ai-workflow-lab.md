# AI workflow lab: from draft to confirmed delivery

An original personal portfolio demonstration for [Son Pham](https://knjght.com), created September 8, 2026. It illustrates application controls around an AI-generated reply. All messages, identities, model outputs and delivery receipts are synthetic. There is no live model, email, booking or social-network integration.

## The problem

An AI assistant produces a plausible reply. That does not mean the reply has been reviewed or delivered. A network timeout makes the distinction more important: the remote provider might have performed the action even if its acknowledgement never reached the caller.

This lab makes those states inspectable: `draft` → `sending` → `sent`, or `needs_reconciliation`. An uncertain result is never automatically retried.

## Try it

Keep the three `ai-workflow-lab` files together. Tested with Node.js 24.12.0, using only Node built-ins. No installation, credentials or network calls are needed.

```sh
node ai-workflow-lab.mjs
node --test ai-workflow-lab.test.mjs
```

If running from this repository's root, prepend `case-studies/` to both filenames.

## Design decisions

| Boundary | Demonstrated behaviour |
| --- | --- |
| Model output | Exact `sourceId` and `text` schema. Unknown fields, fabricated reference IDs, empty replies and oversized output are rejected. |
| Recipient | Selected by trusted application context, never by the model. |
| Review | SHA-256 binds the explicit review action to the complete immutable payload. |
| Identity | Each operation checks the trusted actor ID against the configured owner. |
| Repeated requests | A synchronous claim prevents overlapping sends within this process. A stable idempotency key is passed to the provider. |
| Timeout | Requests cancellation and records `needs_reconciliation`. It does not assume cancellation undoes a remote action. |
| Evidence | `sent` requires a positive provider receipt. Audit entries contain event codes and timestamps, without raw message bodies or provider errors. |

## What the tests establish

The regression suite exercises schema rejection, forged approval fields, source references, actor access, immutable review data, digest mismatch, confirmed delivery, concurrent duplicate requests, timeout, late acknowledgement, provider errors, receipt validation, audit isolation and duplicate IDs. Passing these tests is local evidence for these scenarios, not a measurement of AI accuracy or a production reliability claim.

## Limits and next iteration

This is intentionally a small in-memory library. A real service still needs authenticated server sessions, a human review UI, durable storage, transactional state changes, provider-side idempotency, retention rules and a reconciliation worker. The actor parameter and digest are demonstrations of trusted application inputs; exposing them directly as unauthenticated HTTP parameters would be unsafe. Restarting the process loses state, so this implementation must not be used to send real messages.

Reference-ID validation does not prove that the reply is factually supported. The current lab has no semantic evaluator and makes no claim to solve prompt injection or hallucination. A useful next experiment would use a documented synthetic dataset to measure unsupported claims, false rejections and timeout outcomes separately.

## Engineering discussion

What should a user see after a provider timeout? Which system owns the idempotency guarantee? How would you reconcile a late receipt after a restart? These are the questions I want this small example to make easier to discuss.

[Portfolio and contact](https://knjght.com) · [LinkedIn](https://www.linkedin.com/in/knjght/)
