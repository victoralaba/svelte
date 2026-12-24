import { enhancedImages } from "@sveltejs/enhanced-img";
import { paraglideVitePlugin } from "@inlang/paraglide-js";
import adapter from "@sveltejs/adapter-cloudflare";
import { sveltekit } from "@sveltejs/kit/vite";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import { sentrySvelteKit } from "@sentry/sveltekit/vite";
import { mdsvex, type MdsvexOptions } from "mdsvex";
import tailwindcss from "@tailwindcss/vite";
import { playwright } from "@vitest/browser-playwright";
import { msw } from "msw/vite";
import { defineConfig } from "vitest/config";

/**
 * Wraps mdsvex so Svelte 5 compiles its frontmatter in runes mode: it swaps the deprecated
 * `<script context="module">` for `<script module>`. Markdown pages (.svx, .md) are optional;
 * remove this and the extensions below if the project has none.
 */
function mdsvexRunes(options?: MdsvexOptions) {
  const processor = mdsvex({ layoutPropForwarding: "runes", ...options });
  return {
    name: "mdsvex-runes",
    markup: async ({ content, filename }: { content: string; filename?: string }) => {
      if (!filename || (!filename.endsWith(".svx") && !filename.endsWith(".md"))) return undefined;
      const result = await processor.markup({ content, filename });
      if (!result) return undefined;
      return {
        ...result,
        code: result.code.replaceAll('<script context="module">', "<script module>"),
      };
    },
  };
}

export default defineConfig(({ command }) => ({
  plugins: [
    // Compiles messages/*.json into src/paraglide. URL strategy puts the locale in the path
    // (/de/...), with a cookie to remember the choice and the base locale as the last resort.
    paraglideVitePlugin({
      project: "./project.inlang",
      outdir: "./src/paraglide",
      strategy: ["url", "cookie", "baseLocale"],
    }),
    enhancedImages(),
    tailwindcss(),
    // Must precede sveltekit(). Only added when SENTRY_AUTH_TOKEN is set: without a token the
    // plugin can upload nothing and warns on every build.
    ...(process.env.SENTRY_AUTH_TOKEN
      ? [
          sentrySvelteKit({
            adapter: "cloudflare",
            // Wrapping universal load functions would import the SDK into every page's first load,
            // which defeats loading it after the page is interactive (see sentry.client.ts).
            autoInstrument: { load: false, serverLoad: true },
          }),
        ]
      : []),
    // SvelteKit 3 has no svelte.config.js: configuration is passed here.
    sveltekit({
      extensions: [".svelte", ".svx", ".md"],
      preprocess: [mdsvexRunes({ extensions: [".svx", ".md"] }), vitePreprocess()],
      // workerd's platformProxy only starts for `vite dev` and `vite preview`, which Vitest and
      // constrained kernels (e.g. Android proot) cannot run. Builds always keep the adapter so
      // `.svelte-kit/cloudflare` is emitted.
      adapter:
        command === "serve" && (process.env.VITEST || process.env.DISABLE_WORKERD)
          ? undefined
          : adapter(),
      compilerOptions: {
        // Runes mode for project code, not third-party libraries.
        runes: ({ filename }) =>
          filename.split(/[/\\]/).includes("node_modules") ? undefined : true,
      },
    }),
  ],
  test: {
    expect: { requireAssertions: true },
    maxWorkers: process.env.DISABLE_WORKERD ? 2 : undefined,
    projects: [
      {
        extends: "./vite.config.ts",
        // Serves mockServiceWorker.js to the browser project only; app builds never see it.
        plugins: [msw({ mode: "worker-only" })],
        test: {
          name: "client",
          setupFiles: ["src/lib/testing/api/worker.setup.ts"],
          browser: {
            enabled: true,
            // PW_CHROMIUM_PATH points at a pre-installed Chromium in sandboxes without downloads.
            provider: playwright({
              launchOptions: {
                executablePath: process.env.PW_CHROMIUM_PATH || undefined,
                args: process.env.PW_NO_SANDBOX
                  ? ["--no-sandbox", "--disable-dev-shm-usage"]
                  : undefined,
              },
            }),
            instances: [{ browser: "chromium", headless: true }],
          },
          include: ["src/**/*.svelte.{test,spec}.{js,ts}"],
        },
      },
      {
        extends: "./vite.config.ts",
        test: {
          name: "server",
          environment: "node",
          setupFiles: ["src/lib/testing/api/server.setup.ts"],
          include: ["src/**/*.{test,spec}.{js,ts}"],
          exclude: ["src/**/*.svelte.{test,spec}.{js,ts}"],
        },
      },
    ],
  },
}));
