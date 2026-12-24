<script lang="ts">
  import {
    Activity,
    ArrowDownRight,
    Bot,
    Check,
    Cloud,
    Copy,
    FileCode2,
    Globe,
    Layers,
    Moon,
    Palette,
    RefreshCw,
    ShieldCheck,
    Sun,
    Terminal,
    Zap,
  } from "@lucide/svelte";
  import { createQuery } from "@tanstack/svelte-query";
  import { toggleMode } from "mode-watcher";
  import { toast } from "svelte-sonner";
  import { fromAction } from "svelte/attachments";
  import { superForm } from "sveltekit-superforms";
  import { fetchHealth } from "#lib/api/index.ts";
  import * as m from "#paraglide/messages.js";
  import { getLocale, locales, localizeHref } from "#paraglide/runtime.js";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();

  // superForm reads initial form data once for the root starter route.
  // svelte-ignore state_referenced_locally
  const { form, errors, enhance, message, submitting } = superForm(data.form);

  let copiedKey = $state<"setup" | "prompt" | "quickstart" | null>(null);
  let copyTimer: ReturnType<typeof setTimeout> | undefined;
  let lastLatencyMs = $state<number | null>(null);

  const setupCommand = "pnpm install && cp .env.example .env && pnpm dev";

  const health = createQuery(() => ({
    queryKey: ["system", "health"],
    queryFn: async () => {
      const start = performance.now();
      const result = await fetchHealth(fetch);
      lastLatencyMs = Math.max(1, Math.round(performance.now() - start));
      return result;
    },
  }));

  async function copyText(key: "setup" | "prompt" | "quickstart", text: string) {
    try {
      await navigator.clipboard.writeText(text);
      copiedKey = key;
      toast.success(m.copy_toast());
      if (copyTimer) clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        copiedKey = null;
      }, 1800);
    } catch {
      toast.error(m.copy_error_toast());
    }
  }

  $effect(() => {
    return () => {
      if (copyTimer) clearTimeout(copyTimer);
    };
  });

  const stackCards = $derived([
    {
      title: m.stack_svelte_title(),
      description: m.stack_svelte_desc(),
      badge: "runes",
      icon: Zap,
    },
    {
      title: m.stack_cf_title(),
      description: m.stack_cf_desc(),
      badge: "pages",
      icon: Cloud,
    },
    {
      title: m.stack_ui_title(),
      description: m.stack_ui_desc(),
      badge: "tokens",
      icon: Palette,
    },
    {
      title: m.stack_i18n_title(),
      description: m.stack_i18n_desc(),
      badge: "en / de",
      icon: Globe,
    },
    {
      title: m.stack_api_title(),
      description: m.stack_api_desc(),
      badge: "openapi",
      icon: Layers,
    },
    {
      title: m.stack_forms_title(),
      description: m.stack_forms_desc(),
      badge: "zod v4",
      icon: ShieldCheck,
    },
  ]);

  const workspaceFiles = [
    { path: "vite.config.ts", note: "paraglide + tailwind + cloudflare" },
    { path: "cloudflare.config.ts", note: "worker config & bindings" },
    { path: "openapi.json", note: "single wire contract" },
    { path: "src/lib/api/index.ts", note: "typed SDK boundary" },
    { path: ".agents/references/principles.md", note: "rewrite per project" },
  ];

  const addons = $derived([m.addon_i18n(), m.addon_query(), m.addon_forms(), m.addon_openapi()]);
</script>

<svelte:head>
  <title>{m.app_name()}</title>
  <meta name="description" content={m.hero_description()} />
</svelte:head>

<div class="min-h-dvh bg-background text-foreground">
  <!-- Sticky Top Bar -->
  <header
    class="sticky top-0 z-(--z-sticky) border-b border-border/80 bg-background/85 backdrop-blur-md"
  >
    <div class="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-6">
      <a href={localizeHref("/")} class="flex items-center gap-2.5 text-sm font-semibold">
        <span
          class="inline-flex size-7 items-center justify-center rounded-md border border-brand-border bg-brand-subtle text-brand"
        >
          <FileCode2 class="size-4" />
        </span>
        <span class="tracking-tight">{m.app_name()}</span>
      </a>

      <nav
        aria-label="Primary"
        class="hidden items-center gap-6 text-sm text-muted-foreground md:flex"
      >
        <a href="#stack" class="transition-colors hover:text-foreground">{m.nav_stack()}</a>
        <a href="#sandbox" class="transition-colors hover:text-foreground">{m.nav_sandbox()}</a>
        <a href="#agents" class="transition-colors hover:text-foreground">{m.nav_agents()}</a>
        <a href="#quickstart" class="transition-colors hover:text-foreground">
          {m.nav_quickstart()}
        </a>
      </nav>

      <div class="flex shrink-0 items-center gap-2">
        <nav
          aria-label={m.nav_language()}
          class="flex items-center gap-0.5 rounded-md border bg-surface p-0.5 text-xs"
        >
          {#each locales as locale (locale)}
            <a
              href={localizeHref("/", { locale })}
              data-sveltekit-reload
              aria-current={getLocale() === locale ? "true" : undefined}
              class="rounded px-2 py-1 font-mono uppercase transition-colors {getLocale() === locale
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground'}"
            >
              {locale}
            </a>
          {/each}
        </nav>

        <button
          type="button"
          onclick={toggleMode}
          aria-label={m.home_theme_toggle()}
          class="inline-flex size-8 items-center justify-center rounded-md border bg-surface text-foreground transition-colors hover:bg-surface-subtle"
        >
          <Sun class="size-4 dark:hidden" />
          <Moon class="hidden size-4 dark:block" />
        </button>
      </div>
    </div>
  </header>

  <main>
    <!-- Hero -->
    <section
      class="relative overflow-hidden border-b border-border/80 bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[22px_22px]"
    >
      <div
        class="pointer-events-none absolute inset-0 bg-linear-to-b from-background/40 via-background/70 to-background"
      ></div>
      <div
        class="relative mx-auto grid max-w-6xl items-center gap-12 px-6 py-18 md:grid-cols-[1.15fr_0.85fr] md:py-24"
      >
        <div class="space-y-6">
          <p
            class="inline-flex items-center gap-2 rounded-full border border-brand-border bg-brand-subtle px-3 py-1 font-mono text-xs text-primary"
          >
            <span class="size-1.5 rounded-full bg-brand"></span>
            {m.hero_badge()}
          </p>

          <h1 class="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            {m.hero_title()}
          </h1>

          <p class="max-w-xl text-base leading-relaxed text-text-secondary">
            {m.hero_description()}
          </p>

          <div class="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onclick={() => copyText("setup", setupCommand)}
              class="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover"
            >
              {#if copiedKey === "setup"}
                <Check class="size-4" />
                {m.hero_cta_copied()}
              {:else}
                <Copy class="size-4" />
                {m.hero_cta_copy()}
              {/if}
            </button>

            <a
              href="#sandbox"
              class="inline-flex items-center gap-1.5 rounded-md border bg-surface px-4 py-2.5 text-sm font-medium text-foreground shadow-xs transition-colors hover:bg-surface-subtle"
            >
              {m.hero_cta_sandbox()}
              <ArrowDownRight class="size-4 text-muted-foreground" />
            </a>
          </div>
        </div>

        <!-- Workspace Preview Card -->
        <div class="rounded-xl border border-border-strong/70 bg-card shadow-md">
          <div class="flex items-center justify-between border-b px-4 py-3">
            <div class="flex items-center gap-2 font-mono text-xs text-muted-foreground">
              <Terminal class="size-3.5 text-brand" />
              <span>{m.hero_preview_label()}</span>
            </div>
            <span
              class="rounded-full border border-success-border bg-success-subtle px-2 py-0.5 font-mono text-[11px] font-medium text-foreground"
            >
              {m.hero_preview_status()}
            </span>
          </div>

          <ul class="divide-y divide-border/70">
            {#each workspaceFiles as file (file.path)}
              <li class="flex items-center justify-between gap-4 px-4 py-3 text-xs">
                <code class="font-mono font-medium text-foreground">{file.path}</code>
                <span class="truncate text-right text-muted-foreground">{file.note}</span>
              </li>
            {/each}
          </ul>

          <div class="border-t bg-surface-subtle/60 px-4 py-3">
            <code class="block truncate font-mono text-xs text-text-secondary">
              $ {setupCommand}
            </code>
          </div>
        </div>
      </div>
    </section>

    <!-- Stack Bento Grid -->
    <section id="stack" class="mx-auto max-w-6xl scroll-mt-16 px-6 py-20">
      <div class="mb-10 max-w-2xl space-y-2">
        <p class="font-mono text-xs font-medium tracking-wider text-primary uppercase">
          {m.stack_eyebrow()}
        </p>
        <h2 class="text-2xl font-semibold tracking-tight sm:text-3xl">{m.stack_title()}</h2>
        <p class="text-sm leading-relaxed text-text-secondary">{m.stack_description()}</p>
      </div>

      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {#each stackCards as card (card.title)}
          <article
            class="group flex flex-col justify-between rounded-lg border bg-card p-5 shadow-xs transition-colors hover:border-border-strong"
          >
            <div class="space-y-3">
              <div class="flex items-center justify-between">
                <span
                  class="inline-flex size-9 items-center justify-center rounded-md border bg-surface-subtle text-foreground transition-colors group-hover:border-brand-border group-hover:bg-brand-subtle group-hover:text-brand"
                >
                  <card.icon class="size-4" />
                </span>
                <span
                  class="rounded border bg-surface-subtle px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                >
                  {card.badge}
                </span>
              </div>
              <h3 class="text-sm font-semibold">{card.title}</h3>
              <p class="text-sm leading-relaxed text-text-secondary">{card.description}</p>
            </div>
          </article>
        {/each}
      </div>
    </section>

    <!-- Interactive Live Sandbox -->
    <section id="sandbox" class="scroll-mt-16 border-y border-border/80 bg-surface-subtle/40">
      <div class="mx-auto max-w-6xl px-6 py-20">
        <div class="mb-10 max-w-2xl space-y-2">
          <p class="font-mono text-xs font-medium tracking-wider text-primary uppercase">
            {m.sandbox_eyebrow()}
          </p>
          <h2 class="text-2xl font-semibold tracking-tight sm:text-3xl">{m.sandbox_title()}</h2>
          <p class="text-sm leading-relaxed text-text-secondary">{m.sandbox_description()}</p>
        </div>

        <div class="grid gap-6 md:grid-cols-2">
          <!-- API Health Panel -->
          <div class="flex flex-col justify-between rounded-xl border bg-card p-6 shadow-xs">
            <div class="space-y-4">
              <div class="flex items-start justify-between gap-4">
                <div class="space-y-1">
                  <div class="flex items-center gap-2">
                    <Activity class="size-4 text-brand" />
                    <h3 class="text-sm font-semibold">{m.sandbox_health_title()}</h3>
                  </div>
                  <p class="text-xs text-muted-foreground">{m.sandbox_health_subtitle()}</p>
                </div>

                <button
                  type="button"
                  onclick={() => health.refetch()}
                  disabled={health.isFetching}
                  class="inline-flex items-center gap-1.5 rounded-md border bg-surface px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-surface-subtle disabled:opacity-50"
                >
                  <RefreshCw class="size-3.5 {health.isFetching ? 'animate-spin' : ''}" />
                  {m.sandbox_health_refetch()}
                </button>
              </div>

              <div class="rounded-lg border bg-surface-subtle/60 p-4 font-mono text-xs">
                <div class="flex items-center justify-between gap-3">
                  <span class="text-muted-foreground">GET /api/v1/health</span>
                  {#if health.isPending}
                    <span class="text-muted-foreground">{m.sandbox_health_checking()}</span>
                  {:else if health.isError}
                    <span class="text-destructive">{m.sandbox_health_error()}</span>
                  {:else}
                    <span
                      class="inline-flex items-center gap-1.5 rounded-full border border-success-border bg-success-subtle px-2 py-0.5 text-foreground"
                    >
                      <span class="size-1.5 rounded-full bg-success"></span>
                      {health.data.status}
                    </span>
                  {/if}
                </div>
                {#if lastLatencyMs !== null}
                  <p class="mt-2 text-muted-foreground">
                    latency: {m.sandbox_health_latency({ ms: String(lastLatencyMs) })}
                  </p>
                {/if}
              </div>
            </div>

            <p class="mt-5 font-mono text-[11px] text-muted-foreground">
              src/lib/api/client.ts → fetchHealth(fetch)
            </p>
          </div>

          <!-- Superforms Panel -->
          <div class="rounded-xl border bg-card p-6 shadow-xs">
            <div class="mb-4 space-y-1">
              <div class="flex items-center gap-2">
                <ShieldCheck class="size-4 text-brand" />
                <h3 class="text-sm font-semibold">{m.home_cta_form()}</h3>
              </div>
              <p class="text-xs text-muted-foreground">{m.sandbox_form_subtitle()}</p>
            </div>

            <form method="POST" {@attach fromAction(enhance)} class="space-y-4">
              <div class="space-y-1.5">
                <label for="name" class="block text-sm font-medium">{m.form_name_label()}</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  bind:value={$form.name}
                  placeholder={m.form_name_placeholder()}
                  aria-invalid={$errors.name ? "true" : undefined}
                  class="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                />
                {#if $errors.name}
                  <p class="text-xs text-destructive">{$errors.name[0]}</p>
                {/if}
              </div>

              <div class="space-y-1.5">
                <label for="email" class="block text-sm font-medium">{m.form_email_label()}</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  bind:value={$form.email}
                  placeholder={m.form_email_placeholder()}
                  aria-invalid={$errors.email ? "true" : undefined}
                  class="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                />
                {#if $errors.email}
                  <p class="text-xs text-destructive">{$errors.email[0]}</p>
                {/if}
              </div>

              <div class="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={$submitting}
                  class="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-50"
                >
                  {$submitting ? m.form_submitting() : m.form_submit()}
                </button>

                {#if $message}
                  <p class="text-xs text-foreground" role="status">{$message}</p>
                {/if}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>

    <!-- Agent-Ready Workflow -->
    <section id="agents" class="mx-auto max-w-6xl scroll-mt-16 px-6 py-20">
      <div
        class="grid gap-8 rounded-xl border bg-card p-6 shadow-xs md:grid-cols-[1.1fr_0.9fr] md:p-8"
      >
        <div class="space-y-4">
          <p
            class="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-wider text-primary uppercase"
          >
            <Bot class="size-3.5" />
            {m.agents_eyebrow()}
          </p>
          <h2 class="text-2xl font-semibold tracking-tight">{m.agents_title()}</h2>
          <p class="text-sm leading-relaxed text-text-secondary">{m.agents_description()}</p>

          <div class="pt-1">
            <button
              type="button"
              onclick={() => copyText("prompt", m.agents_prompt_text())}
              class="inline-flex items-center gap-2 rounded-md border bg-surface px-3.5 py-2 text-xs font-medium transition-colors hover:bg-surface-subtle"
            >
              {#if copiedKey === "prompt"}
                <Check class="size-3.5 text-success" />
                {m.hero_cta_copied()}
              {:else}
                <Copy class="size-3.5" />
                {m.agents_copy_prompt()}
              {/if}
            </button>
          </div>
        </div>

        <ol class="flex flex-col justify-center gap-3">
          <li class="flex items-start gap-3 rounded-lg border bg-surface-subtle/50 p-3.5 text-sm">
            <span class="font-mono text-xs font-semibold text-primary">01</span>
            <span>{m.agents_step_1()}</span>
          </li>
          <li class="flex items-start gap-3 rounded-lg border bg-surface-subtle/50 p-3.5 text-sm">
            <span class="font-mono text-xs font-semibold text-primary">02</span>
            <span>{m.agents_step_2()}</span>
          </li>
          <li class="flex items-start gap-3 rounded-lg border bg-surface-subtle/50 p-3.5 text-sm">
            <span class="font-mono text-xs font-semibold text-primary">03</span>
            <span>{m.agents_step_3()}</span>
          </li>
        </ol>
      </div>
    </section>

    <!-- Quick Start -->
    <section id="quickstart" class="scroll-mt-16 border-t border-border/80 bg-surface-subtle/40">
      <div class="mx-auto grid max-w-6xl gap-8 px-6 py-20 md:grid-cols-2">
        <div class="space-y-4">
          <p class="font-mono text-xs font-medium tracking-wider text-primary uppercase">
            {m.quickstart_eyebrow()}
          </p>
          <h2 class="text-2xl font-semibold tracking-tight">{m.quickstart_title()}</h2>

          <div
            class="flex items-center justify-between gap-3 rounded-lg border bg-card p-4 shadow-xs"
          >
            <code class="overflow-x-auto font-mono text-xs text-foreground">{setupCommand}</code>
            <button
              type="button"
              onclick={() => copyText("quickstart", setupCommand)}
              aria-label={m.hero_cta_copy()}
              class="inline-flex size-8 shrink-0 items-center justify-center rounded-md border bg-surface text-foreground transition-colors hover:bg-surface-subtle"
            >
              {#if copiedKey === "quickstart"}
                <Check class="size-3.5 text-success" />
              {:else}
                <Copy class="size-3.5" />
              {/if}
            </button>
          </div>
        </div>

        <div class="flex flex-col justify-center space-y-4">
          <h3 class="text-sm font-semibold">{m.quickstart_addons_title()}</h3>
          <ul class="flex flex-wrap gap-2">
            {#each addons as addon (addon)}
              <li
                class="rounded-full border bg-card px-3 py-1 font-mono text-xs text-text-secondary"
              >
                {addon}
              </li>
            {/each}
          </ul>
          <p class="text-xs text-muted-foreground">{m.quickstart_addons_hint()}</p>
        </div>
      </div>
    </section>
  </main>

  <footer class="border-t border-border/80">
    <div
      class="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-6 py-8 text-xs text-muted-foreground sm:flex-row sm:items-center"
    >
      <p>{m.footer_note()}</p>
      <div class="flex items-center gap-4 font-mono">
        <span>svelte 5</span>
        <span>sveltekit 3</span>
        <span>cloudflare</span>
      </div>
    </div>
  </footer>
</div>
