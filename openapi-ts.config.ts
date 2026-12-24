import { defineConfig } from "@hey-api/openapi-ts";

// Replace `openapi.json` with your backend's OpenAPI spec, or pass OPENAPI_INPUT at generation time.
export default defineConfig({
  input: process.env.OPENAPI_INPUT ?? "./openapi.json",
  output: { path: "src/lib/api/generated", postProcess: ["prettier"] },
  parser: {
    filters: {
      // Keep orphan schemas so non-HTTP contracts (e.g. WebSocket or SSE frames) stay typed.
      orphans: true,
      tags: { exclude: ["internal"] },
    },
  },
  // Emit Zod schemas alongside TS types so runtime payloads and forms share the wire contract.
  plugins: ["@hey-api/typescript", "@hey-api/client-fetch", "@hey-api/sdk", "zod"],
});
