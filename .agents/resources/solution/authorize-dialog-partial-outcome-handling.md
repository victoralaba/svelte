---
name: authorize-dialog-partial-outcome-handling
description: a payment step shows a generic "could not complete" error (or lets the customer resubmit blindly) → two call sites each switch over a different subset of `payOutcome()` kinds
tags: payOutcome, PayOutcome, AuthorizeDialog, PaymentStep, onPayFailure, payment_provider_unavailable, rate_limited, validation_error, generic error, switch
---

## Symptom

An authorize failure (PIN, one-time code or billing address) showed "We could not complete the
payment", or kept the dialog open so the customer could send the same PIN again. The same API
outcome was handled well one step earlier by the pay call. Also seen: `unsupported_currency` shown
as "Please check your card details".

## Root cause

`payOutcome()` in `src/lib/checkout/errors.ts` turns an API error into a `PayOutcome` kind, but each
caller keeps its own `switch`. `PaymentStep.onPayFailure()` handled `provider_unavailable`,
`rate_limited` and `invalid`; `AuthorizeDialog.submit()` only handled `rejected`, `locked`,
`type_mismatch` and `not_awaiting_action` and let everything else fall to the generic message. A new
or newly relevant kind compiles fine because both switches end in a default branch.
`unsupported_currency` had no kind of its own, so it shared `invalid` with an empty field list.

## Fix

Handle every kind that the route can return in each caller, and give a kind its own value when its
message differs: `provider_unavailable` calls `onunknown()` (close, then poll the payment),
`rate_limited` sets the lock countdown from `Retry-After`, `invalid` maps `meta.errors[].field` onto
the inputs (`flaggedFields()` in `src/lib/checkout/authorize.ts`), and `unsupported_currency` is its
own kind in `payOutcome()`. Cover each with a component test that has the network answer that code.

## Where it recurs

- Any new caller of `payOutcome()` (the return page, the order page): grep `payOutcome(` and
  compare each switch against the `PayOutcome` union.
- `checkoutOutcome()` in the same file has the same shape for the checkout call.
- A new API error code: add the kind, then update every switch, not only the one on screen.
