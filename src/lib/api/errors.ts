/** The backend's one error envelope (see "Error Codes" in any `src/docs/api/*.md`). */
interface ErrorBody {
  error?: {
    code?: unknown;
    message?: unknown;
    field?: unknown;
    meta?: unknown;
  };
}

/**
 * Every failed API call surfaces as this. Switch on `code`, never on `message`: the message is
 * for humans and may change. `network_error` (status 0) and `unknown` (a 5xx without the
 * envelope, which the docs say can happen) are ours, not the backend's.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly field: string | null;
  readonly meta: Record<string, unknown> | null;
  readonly requestId: string | null;
  /** Seconds from `Retry-After` on a `429 rate_limited`. */
  readonly retryAfter: number | null;

  constructor(init: {
    status: number;
    code: string;
    message?: string;
    field?: string | null;
    meta?: Record<string, unknown> | null;
    requestId?: string | null;
    retryAfter?: number | null;
  }) {
    super(init.message ?? init.code);
    this.name = "ApiError";
    this.status = init.status;
    this.code = init.code;
    this.field = init.field ?? null;
    this.meta = init.meta ?? null;
    this.requestId = init.requestId ?? null;
    this.retryAfter = init.retryAfter ?? null;
  }
}

export function isApiError(value: unknown): value is ApiError {
  return (
    value instanceof ApiError ||
    (typeof value === "object" &&
      value !== null &&
      (("name" in value && value.name === "ApiError") ||
        ("status" in value &&
          typeof (value as { status?: unknown }).status === "number" &&
          "code" in value &&
          typeof (value as { code?: unknown }).code === "string")))
  );
}

/**
 * Extract the best human-readable error explanation from an API error, prioritizing
 * field-level validation messages over generic status codes.
 */
export function formatApiErrorMessage(error: unknown, fallback: string): string {
  if (!isApiError(error)) return fallback;

  // Check for Pydantic / FastAPI validation error details in meta.errors
  if (error.meta && Array.isArray(error.meta.errors) && error.meta.errors.length > 0) {
    const first = error.meta.errors[0] as { field?: string; message?: string };
    if (first && typeof first.message === "string" && first.message) {
      return first.message.replace(/^Value error,\s*/i, "");
    }
  }

  if (
    error.message &&
    error.message !== "unknown" &&
    error.message !== "Request validation failed"
  ) {
    return error.message;
  }

  return fallback;
}

/** Turn a parsed error body and its response into an `ApiError`, tolerating non-envelope bodies. */
export function toApiError(body: unknown, response?: Response): ApiError {
  const status = response?.status ?? 0;
  const requestId = response?.headers.get("x-request-id") ?? null;
  const retryHeader = Number(response?.headers.get("retry-after"));
  const retryAfter = Number.isFinite(retryHeader) && retryHeader > 0 ? retryHeader : null;

  const envelope = (body as ErrorBody | null)?.error;
  if (envelope && typeof envelope.code === "string") {
    return new ApiError({
      status,
      code: envelope.code,
      message: typeof envelope.message === "string" ? envelope.message : undefined,
      field: typeof envelope.field === "string" ? envelope.field : null,
      meta:
        envelope.meta && typeof envelope.meta === "object"
          ? (envelope.meta as Record<string, unknown>)
          : null,
      requestId,
      retryAfter,
    });
  }
  return new ApiError({
    status,
    code: status === 0 ? "network_error" : "unknown",
    requestId,
    retryAfter,
  });
}

/** The error envelope as JSON, for our own endpoints that pass a backend error on to the browser. */
export function errorEnvelope(error: ApiError): { error: Record<string, unknown> } {
  return {
    error: { code: error.code, message: error.message, field: error.field, meta: error.meta },
  };
}
