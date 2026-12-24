/**
 * Umami is configured with the address of the Umami server (`https://cloud.umami.is`, or the
 * self-hosted `https://stats.example.com`). Only https is accepted: the script runs on every page,
 * so a plain-http address would let anyone on the path swap it.
 */
function umamiBase(host: string | undefined): URL | null {
  if (!host?.trim()) return null;
  try {
    const url = new URL(host.trim().replace(/\/+$/, "") + "/");
    return url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

/** Where the tracker script is served from, or null when Umami is not configured. */
export function umamiScriptUrl(host: string | undefined): string | null {
  const base = umamiBase(host);
  return base ? new URL("script.js", base).href : null;
}

/** Where the session recorder (replays and heatmaps) is served from: next to the tracker script. */
export function umamiRecorderUrl(host: string | undefined): string | null {
  const base = umamiBase(host);
  return base ? new URL("recorder.js", base).href : null;
}

/**
 * The pages a visitor may be recorded on: browsing only. Cart, checkout, sign in and everything
 * under an account show addresses, orders or payment steps, so they are never listed. An
 * allowlist on purpose: a page added later is not recorded until someone decides it may be.
 */
const RECORDABLE = [
  "/shop",
  "/collections",
  "/occasions",
  "/categories",
  "/products",
  "/gifts",
  // Every personal input on the bulk page (the notes, the product search) carries `data-umami-block`.
  "/bulk-orders",
  "/our-story",
  "/blogs",
];

export function isRecordable(pathname: string): boolean {
  const path = pathname.replace(/\/+$/, "") || "/";
  return path === "/" || RECORDABLE.some((root) => path === root || path.startsWith(`${root}/`));
}

/**
 * The origin the tracker script loads from and posts its events to. The CSP lists it under
 * `script-src` and `connect-src`; it is the same value the page uses, so the two cannot disagree.
 */
export function umamiOrigin(host: string | undefined): `http${string}.${string}` | null {
  const base = umamiBase(host);
  // The template type is the one SvelteKit's CSP directives accept for a host source.
  return base ? (base.origin as `http${string}.${string}`) : null;
}
