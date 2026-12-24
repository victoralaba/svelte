---
name: contact-email-scraped-from-source
description: the shop's support address gets spam because it sits in the page HTML, a mailto link or the JavaScript bundle as plain text → keep it out of both and show it only after a person presses a button
tags: email, scraping, spam, mailto, VITE_SUPPORT_EMAIL, import.meta.env, bundle, contact page, obfuscation
---

# The support address is readable by every scraper

## Symptom

An address printed on a public page, or left in a bundle, starts to receive spam and phishing. Nothing in the app fails; the cost is a swamped inbox and a mailbox that spoofers can name.

## Root cause

Two places carried the address as plain text:

- The contact page put it in a paragraph and a `mailto:` link, so the server-rendered HTML had it.
- `readBusiness(import.meta.env)` passed the whole environment object. Vite inlines every `VITE_*` value when `import.meta.env` is used as an object, so the address was also in a JavaScript file.

A scraper needs only a regex over HTML and `.js` files.

## Fix

- `vite.config.ts` reads `VITE_SUPPORT_EMAIL` and defines `__SUPPORT_CONTACT__` as `scramble(address)` (`src/lib/obscure.ts`: XOR with a key, then base64url, so no `@` and no host name).
- `business.ts` reads the other variables by name and never the environment as a whole. `Business.contact` is the scrambled token; there is no `email` field to print by mistake.
- `EmailReveal.svelte` shows a button, and on a trusted press (`event.isTrusted`, so a script's `.click()` does nothing) it decodes the token, shows the `mailto:` link and moves focus to it. Legal pages ask for it with a `{ reveal: 'email' }` block, and no message carries an address.
- Tests: `obscure.spec.ts`, `EmailReveal.svelte.spec.ts`, `legal.spec.ts` (no page text contains the address) and `e2e/legal.e2e.ts`, which builds with an address set, fetches the HTML and every script the page loads, and checks none contains it before the button is pressed.

## What this does not do

A bot that runs the page, finds the button and presses it with real input events can still read the address. No scheme can stop that and still show the address to a person; the only cure is not publishing an address at all (a contact form, once the API has a route for one). This removes the cheap harvesting that finds nearly all of it.

## Where it recurs

- A new place that prints an address (a footer, structured data, a `mailto:` in a message): use `EmailReveal`; keep the address out of `messages/en.json`.
- `grep -rn "import.meta.env\b" src` for the environment used as an object.
- Emails in the backend's own templates are out of scope: they go to the customer, not to a public page.
