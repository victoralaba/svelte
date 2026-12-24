import { getApiUrl } from "#lib/env.ts";

/**
 * Returns the configured API base URL without trailing slash, or empty string for same-origin.
 */
export function apiBase(): string {
  return getApiUrl() ?? "";
}
