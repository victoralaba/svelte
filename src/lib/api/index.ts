export { apiBase } from "./config.ts";
export { createApiClient, fetchHealth } from "./client.ts";
export type { HealthResponse } from "./generated/types.gen.ts";
export {
  ApiError,
  errorEnvelope,
  formatApiErrorMessage,
  isApiError,
  toApiError,
} from "./errors.ts";
