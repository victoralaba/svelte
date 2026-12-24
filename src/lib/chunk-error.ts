/** What Chromium, Firefox and Safari say when a code-split page chunk cannot be fetched. */
const CHUNK_FAILURE =
  /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed/i;

export function isChunkLoadError(error: unknown): boolean {
  return error instanceof Error && CHUNK_FAILURE.test(error.message);
}

const KEY = "chunk-reload-at";
const WINDOW_MS = 60_000;

type Store = Pick<Storage, "getItem" | "setItem">;

function sessionStore(): Store | null {
  try {
    return globalThis.sessionStorage ?? null;
  } catch {
    // Blocked storage throws on access in some browsers.
    return null;
  }
}

/**
 * Whether the page may reload itself now. True at most once a minute, so a chunk that is really
 * gone (not just late) shows the error page instead of reloading forever. Without storage there
 * is nothing to remember the last reload by, so it never reloads.
 */
export function claimReload(now: number, store: Store | null = sessionStore()): boolean {
  if (!store) return false;
  try {
    const last = Number(store.getItem(KEY));
    if (last && now - last < WINDOW_MS) return false;
    store.setItem(KEY, String(now));
    return true;
  } catch {
    return false;
  }
}
