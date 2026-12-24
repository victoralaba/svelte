# Governing Principles (TEMPLATE)

> **Status: UNCONFIGURED TEMPLATE.**
> Rewrite this file when initializing a new project from `victoralaba/svelte`.
> Remove this banner once all `[TODO]` sections reflect this project's real domain, constraints, and trade-off order.

## Source of governance

This document is the single source of governance for this project. When `AGENTS.md`, skills, comments, or PR discussions disagree with this file, this file wins and the other file is updated to match.

## Project First Principles (`F`)

`[TODO: Replace with 5–12 non-negotiable product and engineering principles for this project.]`

### F1. `[TODO: Principle name]`

`[TODO: What this means in concrete, testable terms.]`

### F2. `[TODO: Principle name]`

`[TODO: What this means in concrete, testable terms.]`

### F3. The Backend Decides

`[TODO: Adapt or confirm. By default, server/API responses are authoritative for permissions, validation, pricing, and business state. The frontend renders and submits; it does not invent truth.]`

### F4. Accessibility and Performance Are Product Surfaces

`[TODO: Adapt or confirm. Keyboard navigation, focus management, contrast, semantic HTML, and fast load/interaction times ship with the feature—not as a later polish pass.]`

## Constraints (`C`)

`[TODO: Fill in hard rules that code reviews, tests, and linters enforce. Assign stable IDs (C1, C2, ...) so reviews and commits can cite them.]`

### Contract and truth

- **C1.** `[TODO: e.g. Wire types come only from openapi.json via pnpm api:generate.]`
- **C2.** `[TODO: e.g. No hand-written API fetch wrappers outside src/lib/api.]`

### Access, session and privacy

- **C3.** `[TODO: e.g. Auth strategy — httpOnly cookies, bearer tokens, public app, etc.]`
- **C4.** `[TODO: e.g. What data must never be logged, cached across users, or exposed to the browser.]`

### Mutations and workflows

- **C5.** `[TODO: e.g. Guard mutations against duplicate submits, stale state, and read-only states.]`

### Rendering, runtime and UI

- **C6.** `[TODO: e.g. One QueryClient per page load; browser-only effects never run during SSR.]`
- **C7.** `[TODO: e.g. Colours and z-index layers come from tokens in src/routes/layout.css.]`

### Code, tests and operations

- **C8.** Zero warnings from `pnpm check`, `pnpm lint`, and CI. Fix warnings; do not silence them.
- **C9.** `[TODO: e.g. Test expectations — unit specs for logic, MSW for API boundaries, Playwright + axe for critical flows.]`

## Decision Order (`D`)

`[TODO: Reorder or customize for this project. When two goals conflict, the earlier item wins.]`

1. User data integrity and safety
2. Authorisation, tenancy, and privacy
3. Core task completion
4. Reliability and clear failure recovery
5. Performance and cost
6. Code elegance and abstraction

## Architecture Rules (`A`)

`[TODO: Customize as your project grows.]`

- **A1. Transport layer:** Keep generated clients and HTTP wiring strictly inside `src/lib/api/`.
- **A2. Domain layer:** Keep business logic, validation schemas, and mappers out of `.svelte` templates.
- **A3. View state:** Prefer `$derived` over `$effect` for computed values.
- **A4. Error philosophy:** Surface actionable, user-facing failure states. Never swallow errors silently.
- **A5. Coupling:** Keep optional template features (i18n, TanStack Query, Superforms, OpenAPI) cleanly isolated so unused ones can be deleted cleanly.

## Reusable Engineering Heuristics

Keep or trim the rules below as useful for the project:

- **Deduplication:** One source of truth per contract, token, and helper.
- **Lazy evaluation:** Defer expensive work until needed.
- **Locality of reference:** Keep route-specific logic near its route; promote to `src/lib/` only when shared.
- **Idempotency:** Safe retries and predictable state transitions.
- **Fail fast:** Validate inputs and boundaries immediately (Zod, TypeScript strict mode, `onUnhandledFrame` in MSW).
- **Separation of concerns:** Route load/action vs API client vs UI component.
- **Immutability & statelessness:** Never leak per-request server state across users.
- **Least action:** Pick the simplest mechanism that satisfies the contract.
- **Signal-to-noise:** Comments explain *why*, never *what*.
