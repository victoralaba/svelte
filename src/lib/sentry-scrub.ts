import type { Breadcrumb, BrowserOptions, ErrorEvent } from "@sentry/sveltekit";

/** The span the SDK hands to `beforeSendSpan` (its type is not exported on its own). */
export type SentrySpan = Parameters<NonNullable<BrowserOptions["beforeSendSpan"]>>[0];

/**
 * Calls that carry card details, a password, a token, or a buyer's address and pay link (the bulk
 * order quote and create): nothing about them leaves the page.
 */
const SENSITIVE =
  /\/(payments|admin\/orders\/bulk|customers\/(login|register|password|me\/password|me\/email))(\/|$|\?)/;

/**
 * What a shopper typed into search travels as `q` (`/shop?q=`, `/catalog/search?q=`,
 * `/catalog/suggest?q=`). The backend refuses to store a query that looks personal (an address, a
 * link, a long number), so the same text must not end up in an error report or a trace instead.
 * The pattern keeps the other parameters and fixes the separator left behind.
 */
const SEARCH_TEXT = /([?&])q=[^&#\s"'<>]*(&?)/g;

/** The text with every `q` query parameter removed, wherever a URL appears in it. */
export function withoutSearchText(text: string): string {
  return text.replace(SEARCH_TEXT, (_match, lead: string, more: string) =>
    lead === "?" ? (more ? "?" : "") : more ? "&" : ""
  );
}

/** The three shapes Sentry keeps a query string in. */
type QueryString = string | Record<string, string> | [string, string][];

function queryStringWithoutSearchText(query: QueryString): QueryString {
  if (typeof query === "string") return withoutSearchText(`?${query}`).slice(1);
  if (Array.isArray(query)) return query.filter(([key]) => key !== "q");
  return Object.fromEntries(Object.entries(query).filter(([key]) => key !== "q"));
}

/** Drop request bodies, cookies and auth headers from every event; Sentry never needs them. */
export function scrubEvent(event: ErrorEvent): ErrorEvent {
  if (event.request) {
    delete event.request.data;
    delete event.request.cookies;
    if (event.request.headers) {
      for (const name of Object.keys(event.request.headers)) {
        if (/^(authorization|cookie|set-cookie|idempotency-key)$/i.test(name)) {
          delete event.request.headers[name];
        } else if (/^referer$/i.test(name)) {
          event.request.headers[name] = withoutSearchText(event.request.headers[name]);
        }
      }
    }
    if (event.request.url && SENSITIVE.test(event.request.url)) delete event.request.query_string;
    if (event.request.url) event.request.url = withoutSearchText(event.request.url);
    if (event.request.query_string) {
      event.request.query_string = queryStringWithoutSearchText(event.request.query_string);
    }
  }
  if (event.message) event.message = withoutSearchText(event.message);
  for (const exception of event.exception?.values ?? []) {
    if (exception.value) exception.value = withoutSearchText(exception.value);
  }
  return event;
}

/**
 * Network breadcrumbs for sensitive routes lose their details (and the body, if one was attached).
 * The others keep their URL without the search text, and so do page navigations.
 */
export function scrubBreadcrumb(breadcrumb: Breadcrumb): Breadcrumb | null {
  const data = breadcrumb.data as Record<string, unknown> | undefined;
  const url = data?.url;
  if (typeof url === "string" && SENSITIVE.test(url)) return null;
  if (data) {
    for (const key of ["url", "from", "to"]) {
      if (typeof data[key] === "string") data[key] = withoutSearchText(data[key]);
    }
  }
  if (breadcrumb.message) breadcrumb.message = withoutSearchText(breadcrumb.message);
  return breadcrumb;
}

/**
 * A request span is named after the URL it fetched and carries it again in its attributes
 * (`url.full`, `http.url`, `url.query`), so each text value is cleaned the same way.
 */
export function scrubSpan(span: SentrySpan): SentrySpan {
  span.name = withoutSearchText(span.name);
  for (const [key, attribute] of Object.entries(span.attributes)) {
    if (typeof attribute === "string") {
      span.attributes[key] = withoutSearchText(attribute);
    } else if (typeof (attribute as { value?: unknown } | null)?.value === "string") {
      const typed = attribute as { value: string };
      span.attributes[key] = { ...typed, value: withoutSearchText(typed.value) };
    }
  }
  return span;
}
