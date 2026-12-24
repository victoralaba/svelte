import { defineConfig } from "cf/config";

// Replaces wrangler.jsonc. The SvelteKit adapter supplies the Worker entrypoint and the static
// assets directory, so only identity and runtime flags live here. Add bindings under `worker.env`
// (see `bindings.kv()`, `bindings.secret()`, ...) when the project needs them.
export default defineConfig({
  worker: {
    name: "svelte-template",
    compatibilityDate: "2026-12-01",
    compatibilityFlags: ["nodejs_compat"],
  },
});
