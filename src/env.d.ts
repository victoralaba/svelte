// Build-time public config. Every value is optional so a missing value disables its feature
// instead of failing a build. Read these only through `#lib/env.ts` and `#lib/api/config.ts`.
interface ImportMetaEnv {
  /** Base URL of the API with no trailing path. Generated routes already start with /api/v1. */
  readonly VITE_API_URL?: string;
}
