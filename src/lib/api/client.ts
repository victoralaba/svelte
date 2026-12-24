import { apiBase } from "./config.ts";
import { createClient } from "./generated/client/index.ts";
import { getHealth } from "./generated/sdk.gen.ts";
import type { HealthResponse } from "./generated/types.gen.ts";

/**
 * Single boundary around the generated OpenAPI client. Add auth headers, error normalization,
 * and request correlation here instead of importing from `./generated` anywhere else.
 */
export function createApiClient(fetchImpl: typeof fetch = fetch, baseUrl = apiBase()) {
  return createClient({
    baseUrl,
    fetch: fetchImpl,
  });
}

export async function fetchHealth(
  fetchImpl: typeof fetch = fetch,
  baseUrl?: string
): Promise<HealthResponse> {
  const client = createApiClient(fetchImpl, baseUrl);
  const { data, error } = await getHealth({ client });
  if (error || !data) {
    throw new Error("Health check request failed");
  }
  return data;
}
