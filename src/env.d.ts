// Build-time public config. Every value is optional so a missing value disables its feature
// instead of failing a build. Read these only through `#lib/env.ts` and `#lib/api/config.ts`.
interface ImportMetaEnv {
  /** Base URL of the API with no trailing path. Generated routes already start with /api/v1. */
  readonly VITE_API_URL?: string;
  /** Sentry DSN. Empty disables error reporting. */
  readonly VITE_SENTRY_DSN?: string;
  /** Umami server (https only) and website id. Both are needed for analytics. */
  readonly VITE_UMAMI_URL?: string;
  readonly VITE_UMAMI_WEBSITE_ID?: string;
}
