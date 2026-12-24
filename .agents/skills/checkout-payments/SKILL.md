---
name: checkout-payments
description: Build the cart-to-order checkout and the card payment flow (Flutterwave through the backend). Use for cart, checkout steps, the card form, 3DS redirect and return pages, PIN/OTP/address dialogs, order confirmation, and payment error states.
---

# Checkout and payments (Flutterwave through the backend)

The backend owns payments. The frontend never talks to Flutterwave's API and never holds a Flutterwave secret. Stripe is not used. Read `src/docs/api/payments.md` and `orders.md` before building.

## Flow

1. Cart, then `POST /orders/quote` (signed in), then `POST /orders/checkout` with a fresh `Idempotency-Key` and `expected_total_minor` from the quote on screen. This creates the order.
2. `POST /payments/orders/{order_id}/pay` with exactly one of `card` (`number`, `expiry_month`, `expiry_year`, `cvv`) or `saved_card_id`, plus optional `save_card`. Never send an amount, currency, reference or return URL: the server takes them from the order.
3. **Read `status`, not the HTTP code.** A `201` can be `pending`, `requires_action` or `confirmed`.
4. If `requires_action`, switch on `next_action.type`:

| Type | Frontend does |
|---|---|
| `redirect_url` | Save the pending `order_id` in `sessionStorage`, then `window.location.assign(next_action.url)`. Full-page redirect. **Never an iframe**, most banks block framing |
| `requires_pin` | Dialog for the PIN, `POST /payments/{payment_id}/authorize` with `{"type":"pin","pin":"..."}` |
| `requires_otp` | Dialog for the code, authorize with `{"type":"otp","otp":"..."}` |
| `requires_additional_fields` | Dialog for a billing address (`fields` lists what is asked), authorize with `{"type":"avs","address":{...}}` |

5. **Return route** `/checkout/return`. The backend sends the customer there through `FLUTTERWAVE_REDIRECT_URL`, an optional setting (https only, fixed per environment) that must be set to `https://<storefront>/checkout/return`, so we cannot add a query string. On load, read the pending `order_id` from `sessionStorage`; it must work after a full reload and rely on nothing else. If the order is already `confirmed`, go straight to success. Otherwise poll `GET /payments/orders/{order_id}` every 2 to 3 seconds until `status` leaves `requires_action` and `pending`. Stop after one to two minutes and show "We are confirming your payment" with a link to the order page, not a failure: confirmation also arrives by webhook and a reconcile sweep, so the order can turn confirmed after the customer leaves. If no `order_id` is stored (another device or cleared storage), fall back to the customer's latest unpaid order from `GET /orders`.
6. Outcomes: `confirmed` shows success and the order page with the cancel-during-hold banner. `failed` shows a generic message and lets the customer pay again (a new attempt starts, limit 5). `pending` keeps polling.

## Error codes to handle

| Code | Handling |
|---|---|
| `payment_in_progress` (409) | An attempt is in flight: go back to polling |
| `payment_under_review` (409) | "We are checking your payment, you do not need to pay again". No retry |
| `promotion_hold_lapsed` (409) | Offer ended. Nothing charged. Offer to cancel the order and check out again |
| `order_not_payable` (409) | Refetch the order |
| `too_many_attempts` (409) | Lock inputs with a countdown from `meta.retry_after_seconds` |
| `payment_provider_unavailable` (503) | Outcome unknown: poll the order, do not retry blindly |
| `authorization_type_mismatch` (409), `payment_not_awaiting_action` (409) | Refetch the payment and re-render the right step |
| `authorization_rejected` (422) | Keep the dialog open, let the customer retry |
| `card_not_found` (404), `unsupported_currency` (422), `validation_error` (422), `rate_limited` (429) | Per `payments.md`; map `validation_error` to the card field by `field` |

## Safe to retry

Calling `pay` again on an order that is `requires_action` or `confirmed` returns the same payment and never double charges. If the customer comes back mid-3DS, call `pay` again and redirect to the returned `next_action.url`. `pay` is limited to 10 a minute per customer.

## Card form

- Check as the customer types, in a pure module (`src/lib/checkout/card.ts`) with unit tests: digits only, Luhn, brand from the leading digits (Visa, Mastercard, American Express, Discover, Diners, JCB, UnionPay, Maestro, Verve), brand-specific grouping and length, expiry `MM / YY` not in the past, CVV length 3 (4 for American Express). The brand is for the icon, grouping and CVV length only and is never sent. An unknown brand with a Luhn-valid number of 12 to 19 digits is accepted because the server is the authority.
- Send `number` digits only, `expiry_month` two digits, `expiry_year` four digits, as strings. Do not collect a cardholder name (the API has no field).
- `autocomplete` `cc-number`, `cc-exp`, `cc-csc` and `inputmode="numeric"`. Pay enables only when all fields pass. Disable the button on click and reuse the same idempotency key for a retry of the same submission.

## Rules

- **Never trust return-URL query params.** Only the backend's order and payment state decides what the page shows.
- **Card data never leaks.** Browser to our server to the API over one allowlisted `/api/*` route with `Cache-Control: no-store`. Never log it, put it in a URL, `sessionStorage`, the query cache, analytics, an error message or a Sentry event (strip request bodies and breadcrumbs for that route). Exclude the pay mutation from TanStack devtools and persistence. Clear the form on unmount and after submit. No third-party scripts on `/checkout`, strict CSP.
- Handle every state in the UI: confirmed, pending, requires_action (each type), failed, abandoned (customer returned without paying: the order stays `pending_payment` with a "Pay now" action).
- Never lose an order: after checkout the order exists, and `/orders/[id]` can always re-enter payment.
- Currency and amount come from the order. Amounts are `dinero.js` objects; display with the active locale.
- Checkout is a **predictable** page (see `ecommerce-design`): minimal chrome, visible order summary, clear total, trust cues near the pay button.
