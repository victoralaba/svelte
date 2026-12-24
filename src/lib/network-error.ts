import { isApiError } from "#lib/api/index.ts";

/**
 * What Chromium, Firefox and Safari say when a `fetch` gets no response at all: a dropped mobile
 * connection, an offline tab, or a request cancelled by leaving the page. Sentry appends the host
 * to the message ("Failed to fetch (example.dev)"), hence the prefix match.
 */
const NETWORK_FAILURE =
  /^(Failed to fetch(?! dynamically)|Load failed|NetworkError when attempting to fetch resource)/i;

/**
 * Whether the error is a `fetch` that never got an answer, raw or as the `network_error` an API
 * call turns it into (a `load` that calls the backend never shows the raw one). The browser gives
 * the same result for a CORS rejection, so this marks an error as probably transient; it does not
 * make it ignorable. An import that cannot load a page chunk is not one of these, `isChunkLoadError`
 * handles that.
 */
export function isNetworkFailure(error: unknown): boolean {
  if (isApiError(error)) return error.code === "network_error";
  return error instanceof TypeError && NETWORK_FAILURE.test(error.message);
}
