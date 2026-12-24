import type * as SentryModule from "@sentry/sveltekit";
import { scrubBreadcrumb, scrubEvent, scrubSpan } from "#lib/sentry-scrub.ts";

/**
 * The browser SDK is about a fifth of the first-load JavaScript, so it is fetched after the page
 * is interactive instead of shipping in the entry bundle. Until it arrives, errors and tags are
 * queued here and replayed on init, so nothing from the first seconds is lost.
 *
 * Replay stays off on purpose: checkout and account pages contain personal data.
 */
let sentry: typeof SentryModule | undefined;
const queued: ((client: typeof SentryModule) => void)[] = [];
const tags = new Map<string, string>();

export function whenSentry(run: (client: typeof SentryModule) => void) {
  if (sentry) run(sentry);
  else if (import.meta.env.VITE_SENTRY_DSN) queued.push(run);
}

export function setSentryTag(key: string, value: string) {
  tags.set(key, value);
  whenSentry((client) => client.setTag(key, value));
}

export function startSentry() {
  const dsn = import.meta.env.VITE_SENTRY_DSN;
  if (!dsn || sentry) return;

  const early = (event: ErrorEvent | PromiseRejectionEvent) => {
    const error = "reason" in event ? event.reason : event.error;
    whenSentry((client) => client.captureException(error));
  };
  addEventListener("error", early);
  addEventListener("unhandledrejection", early);

  const load = async () => {
    const client = await import("@sentry/sveltekit");
    // The guard keeps a hot-reloaded module from calling init() on top of a live client.
    if (!client.isInitialized()) {
      client.init({
        dsn,
        tracesSampleRate: 0.1,
        // Checkout posts card details: request data is stripped and sensitive calls leave no breadcrumbs.
        // Search text (`?q=`) is removed from the URLs of events, breadcrumbs and request spans.
        beforeSend: scrubEvent,
        beforeBreadcrumb: scrubBreadcrumb,
        beforeSendSpan: scrubSpan,
      });
    }
    // The SDK installs its own handlers now; ours would report every error twice.
    removeEventListener("error", early);
    removeEventListener("unhandledrejection", early);
    sentry = client;
    for (const [key, value] of tags) client.setTag(key, value);
    for (const run of queued.splice(0)) run(client);
  };

  const start = () => void load().catch(() => {});
  if (document.readyState === "complete") schedule(start);
  else addEventListener("load", () => schedule(start), { once: true });
}

function schedule(run: () => void) {
  if ("requestIdleCallback" in window) requestIdleCallback(run, { timeout: 4000 });
  else setTimeout(run, 2000);
}
