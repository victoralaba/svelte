# Svelte Template

Single-app starter template for **SvelteKit 3 + Svelte 5 (runes only)** frontends deployed on **Cloudflare Pages**.

## Included

- **Core:** SvelteKit 3, Svelte 5 (runes enforced), Vite 8, TypeScript 6, pnpm, `#lib/*` imports
- **Adapter:** `@sveltejs/adapter-cloudflare` + `wrangler.jsonc`
- **Styling & UI:** Tailwind CSS 4, `tw-animate-css`, `mode-watcher`, Geist variable fonts, `shadcn-svelte` (`components.json`, `bits-ui`, `tailwind-variants`, `clsx`, `tailwind-merge`, `@lucide/svelte`, `svelte-sonner`)
- **i18n:** Paraglide (`project.inlang/`, `messages/`, `src/hooks.ts`, `src/hooks.server.ts`, `eslint.paraglide.config.mjs`)
- **Server/Client Data:** `@tanstack/svelte-query` (per-load `QueryClient` factory) + `@tanstack/svelte-query-devtools`
- **Forms:** `sveltekit-superforms` + `formsnap` + `zod` (v4 adapter)
- **API Client:** `@hey-api/openapi-ts` (`openapi.json` → `src/lib/api/generated`) wrapped behind `src/lib/api/index.ts`
- **Testing:** Vitest 4 (node + Playwright browser projects), MSW 3 (`onUnhandledFrame` guard), Playwright E2E + `@axe-core/playwright`
- **Quality & CI:** ESLint 10 (`--max-warnings 0`), Prettier 3 (Svelte + Tailwind sorting), Knip, Lefthook, GitHub Actions CI
- **Agent Rules:** `AGENTS.md`, `CLAUDE.md` symlink, `GEMINI.md`, `.agents/references/principles.md` (template)

## Getting started

```bash
pnpm install
cp .env.example .env
pnpm dev
```

### First step for every new project

Rewrite [`.agents/references/principles.md`](.agents/references/principles.md) with your project's first principles, constraints, and decision order. `AGENTS.md` requires this before feature work.

Update `name` in `package.json` and `wrangler.jsonc`, then run `pnpm gen` if you change Cloudflare bindings.

## Scripts

| Command                              | Purpose                                                                                      |
| ------------------------------------ | -------------------------------------------------------------------------------------------- |
| `pnpm dev`                           | Start Vite dev server                                                                        |
| `pnpm check`                         | Wrangler type check, Paraglide compile, `svelte-kit sync`, `svelte-check --fail-on-warnings` |
| `pnpm lint`                          | Prettier check + ESLint (`--max-warnings 0`)                                                 |
| `pnpm format`                        | Format with Prettier                                                                         |
| `pnpm knip`                          | Check unused files, exports, and dependencies                                                |
| `pnpm test:unit`                     | Run Vitest (node + browser)                                                                  |
| `pnpm test:e2e`                      | Run Playwright E2E + axe tests                                                               |
| `pnpm api:generate`                  | Regenerate `src/lib/api/generated` from `openapi.json`                                       |
| `pnpm api:check`                     | Verify generated client matches `openapi.json`                                               |
| `pnpm check:i18n` / `pnpm lint:i18n` | Validate Paraglide messages and prevent dynamic key access                                   |
| `pnpm build` / `pnpm preview`        | Build for Cloudflare Pages and preview locally                                               |

## Removing optional add-ons

Each add-on is isolated so projects that don't need it can remove it cleanly:

- **i18n (Paraglide):** remove `project.inlang/`, `messages/`, `eslint.paraglide.config.mjs`, `src/hooks.ts`, the `localize` handle in `src/hooks.server.ts`, `paraglideVitePlugin` in `vite.config.ts`, `lang="%paraglide.lang%"` in `src/app.html`, `#paraglide/*` from `package.json`, and `@inlang/cli` / `@inlang/paraglide-js` devDependencies. Replace `m.*()` calls with plain strings.
- **TanStack Query:** remove `src/lib/query/`, `QueryClientProvider` from `src/routes/+layout.svelte`, and `@tanstack/svelte-query` / `@tanstack/svelte-query-devtools`.
- **Forms (Superforms):** remove `formsnap`, `sveltekit-superforms`, and `zod` (if unused elsewhere) and update `knip.json` and `src/routes/+page.server.ts` / `+page.svelte`.
- **OpenAPI:** remove `openapi.json`, `openapi-ts.config.ts`, `src/lib/api/`, the `no-restricted-imports` rule in `eslint.config.js`, `api:*` scripts in `package.json`, and `@hey-api/openapi-ts`.

## Optional extras (delete what you don't need)

Carried over from the ecommerce project. All are inert until configured.

| Extra                                    | Files                                                                                                                         | Remove with                                                                   |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Sentry (lazy browser SDK, PII scrub)     | `src/hooks.client.ts`, `src/lib/sentry*.ts`, Sentry plugin in `vite.config.ts` (only active when `SENTRY_AUTH_TOKEN` is set)  | `pnpm remove @sentry/sveltekit`                                               |
| Umami analytics helpers                  | `src/lib/umami.ts`                                                                                                            | delete file + spec                                                            |
| Money, phone, password strength          | `src/lib/{money,phone,password-strength}.ts`                                                                                  | `pnpm remove dinero.js libphonenumber-js @zxcvbn-ts/*`                        |
| API error model                          | `src/lib/api/errors.ts`                                                                                                       | keep; `network-error.ts` depends on it                                        |
| Markdown pages (mdsvex), enhanced images | `vite.config.ts`                                                                                                              | `pnpm remove -D mdsvex @sveltejs/enhanced-img`                                |
| Blog + IndexNow scripts                  | `scripts/blog-create.mjs`, `scripts/indexnow.mjs` (`pnpm blog:create "Title"`, `pnpm indexnow`)                               | delete scripts and `package.json` entries; set `INDEXNOW_HOST`/`INDEXNOW_KEY` |
| Attribution guard                        | `scripts/check-attribution.mjs`, lefthook `commit-msg`                                                                        | delete both                                                                   |
| Unused UI deps                           | `thumbhash`, `embla-carousel-svelte`, `motion`, `uqr`, `jwt-decode`, `runed`, `schema-dts`, `@tailwindcss/{forms,typography}` | `pnpm remove <name>` (`pnpm knip` lists unused)                               |
