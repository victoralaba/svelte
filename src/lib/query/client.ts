import { QueryClient } from "@tanstack/svelte-query";
import { browser } from "$app/env";

/**
 * Create one QueryClient per page load so SSR requests never share cached state across users.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        enabled: browser,
        staleTime: 30_000,
        retry: 1,
      },
    },
  });
}
