# Frontend Agent Operating Instructions

> **Required first step for every new project:** Rewrite [`.agents/references/principles.md`](.agents/references/principles.md) before starting feature work. Replace every `TEMPLATE` section with this project's actual first principles (`F`), constraints (`C`), decision order (`D`), and architecture rules (`A`). Do not leave template placeholders in place once a project starts building real features.

This repo is a SvelteKit 3 + Svelte 5 (runes only) frontend on Cloudflare Pages, with Tailwind CSS 4, TypeScript, shadcn-svelte (`bits-ui`), Paraglide i18n, TanStack Query, Superforms + Zod, and OpenAPI client generation.

## Governing principles

`.agents/references/principles.md` is the source of governance for every decision here: first principles (`F`), decision order (`D`), constraints (`C`), architecture (`A`), and the reusable mathematical, physics-inspired, and systems rules. Read it before a design decision, a new abstraction, a review, or a plan, and cite rules by ID (`C1`, `A2`) in reviews, commits, plans, and PR text.

If `AGENTS.md` and `principles.md` disagree, `principles.md` wins and this file is corrected. When a rule changes, update `principles.md` first, then this file, any affected skill, and the test or lint guard that proves it.

## Commands

- `pnpm dev`: local dev server
- `pnpm check`: `wrangler types --check`, Paraglide compile, `svelte-kit sync`, and `svelte-check --fail-on-warnings` (run `pnpm gen` after editing `wrangler.jsonc`)
- `pnpm lint` / `pnpm format`: Prettier + ESLint (`--max-warnings 0`)
- `pnpm knip`: unused files, exports, and dependencies
- `pnpm test:unit`: Vitest (browser project for `*.svelte.spec.ts`, node project for `*.spec.ts`)
- `pnpm test:e2e`: Playwright (`e2e/*.e2e.ts`) with `@axe-core/playwright`
- `pnpm build` / `pnpm preview`: Cloudflare Pages production build and local preview
- `pnpm check:i18n` / `pnpm lint:i18n`: Paraglide message and dynamic-access checks
- `pnpm api:generate` / `pnpm api:check`: regenerate `src/lib/api/generated` from `openapi.json`, and fail if it drifted

Use `pnpm` only. Run `pnpm check` and `pnpm lint` before finishing a task. Both fail on any warning; fix warnings instead of silencing them.

## Conventions

- **Svelte 5 runes only** (`$state`, `$derived`, `$effect`, `$props`). No stores, `$:`, `export let`, or `on:` directives.
- **SvelteKit 3 differences**:
  - Config lives in `vite.config.ts` inside `sveltekit({...})` (no `svelte.config.js`).
  - Use `#lib/...` imports (with file extensions); `$lib` is removed.
  - Hook types (`Handle`, `Reroute`) import from `@sveltejs/kit/hooks`.
  - `browser`, `dev`, `building` import from `$app/env`.
  - Page state is `page` from `$app/state` (no `$app/stores`).
  - `tsconfig.json` extends `$app/tsconfig`.
- **Public config**: read optional `import.meta.env.VITE_*` values through `#lib/env.ts` only. Never pass `import.meta.env` whole to anything.
- **UI & styling**: one primitive stack (`bits-ui` via `shadcn-svelte`), icons from `@lucide/svelte`, variants with `tailwind-variants`. Colour and z-index come from tokens in `src/routes/layout.css`.
- **Formatting**: Prettier with double quotes, semicolons, ES5 trailing commas, and sorted Tailwind classes.
- **API boundary**: `openapi.json` is the wire contract. Only `src/lib/api` and `src/lib/testing` may import from `src/lib/api/generated` (enforced by ESLint). Everything else imports from `#lib/api/index.ts`.
- **TanStack Query**: create one `QueryClient` per load (`createQueryClient()` in `+layout.svelte`) so SSR never leaks cached data across requests.
- **Forms**: use `sveltekit-superforms` with `zod4` adapter and validate on the server.
- **Comments**: explain *why*, not *what*. Preserve unrelated comments.

## Completion Contract

For every feature, route, component, API call, state flow, or UI system touched:
- Every touched layer is complete (route/load/action → component → state/query → API wrapper → types → tests).
- Loading, empty, success, warning, and error states are handled in the UI.
- Async operations handle cancellation/cleanup and visible failure modes.
- Request/response shapes are fully typed—no `any`, no hand-written wire duplicates.
- Tests and checks pass with zero warnings.
- Remove optional template modules you do not need instead of leaving dead code behind.

## Skills

Project skills live in `.agents/skills` (also symlinked at `.claude/skills`): `ask`, `checkout-payments`, `code-comments-and-docstrings`, `commits`, `ecommerce-design`, `human-writing`, `performance-a11y`, `product-images`, `seo-structured-data`, `shadcn`, `svelte-code-writer`, `svelte-core-bestpractices`, `sveltekit-best-practices`, `task-generator`, `testing`, `ui-testing`, `writing-great-skills`. Load the relevant skill before working in its area.

## Known Problem/Solution Patterns

`.agents/resources/solution/` is the **solution archive** — catalogued problem → root-cause → fix patterns.

- Before debugging a non-trivial frontend bug, grep `.agents/resources/solution/` for the symptom, error text, or mechanism (e.g., `grep -ril "effect" .agents/resources/solution/`).
- After resolving a bug whose root cause was non-obvious from reading the code once, or that recurred in the same session, add a new entry following `.agents/resources/solution/AGENTS.md` and index it there.
- `src/lib/testing/solution-archive.spec.ts` checks that every file is listed once, every listed file exists, and every entry has the required frontmatter.

## Termux / Android Environment

When developing on Termux / Android, see [`.agents/references/termux-environment.md`](.agents/references/termux-environment.md) and run commands inside `proot-distro login ubuntu` rather than native Termux Node.js.

## Response Discipline

Keep responses direct and high signal. State the important result, the necessary reason, and the concrete next action only.
