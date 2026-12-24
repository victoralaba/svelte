---
name: seo-structured-data
description: Add SEO metadata, structured data, sitemap, canonical tags. Use when creating or changing any public page, especially product, collection, and home pages.
---

# SEO and structured data

Pages that should rank (home, collection, product, content) are server-rendered on the first request with their data in a universal `load` (public data, no token). Do not fetch SEO-critical content client-side after render.

## Per-page head

- Unique `<title>` and meta description built from Paraglide messages and API data.
- `<link rel="canonical">` with the absolute URL built from the API's canonical `handle` (strip tracking params and `currency`). If the requested handle differs from the returned `handle`, redirect with a 301 in `load`. A `404` renders the not-found view with a real `404` status and `noindex`.
- The site is English only for now, so there are no `hreflang` alternates. Canonical is the single English URL. When German is added later (after English is stable), emit `hreflang` (`en`, `de`, `x-default`) only for pages that really exist in both languages, using Paraglide's `localizeHref`/`getLocale` helpers, never hand-built URLs.
- Open Graph and Twitter card tags, with a product or collection image of the right size.
- Private pages (cart, checkout, account, orders, `/welcome`, `/verify-email`, `/reset-password`, `/confirm-email-change`, `/unsubscribe`, `/login`, `/register`) get `<meta name="robots" content="noindex">`. The admin console is `noindex, nofollow` with an `X-Robots-Tag` header and `no-store`.

## JSON-LD

Use `schema-dts` types and a small `JsonLd.svelte` component that serialises with `JSON.stringify` and escapes `<` as `<` before inserting into a `<script type="application/ld+json">` tag.

- Product page: `Product` with `name`, `image[]` (rendition or original `url`s), `description`, and `offers`: one `Offer` per variant with its `sku`, `price`, `priceCurrency`, `availability` (from the variant's `available`) and `url`, or an `AggregateOffer` using `price_from_minor`. The API has no brand field: use `Brand` (Paintacles) for `brand` (Google Merchant listings rejects `Organization`). Add `aggregateRating` from `rating_avg` and `rating_count` only when `rating_count` is above 0. Structured data is rendered with the default currency (USD) unless the page was requested in another.
- Collection pages: `ItemList` or `CollectionPage`.
- Site: `Organization` and `WebSite` (with `SearchAction`) on the home page.
- Breadcrumbs: `BreadcrumbList` on product and collection pages.

Prices in JSON-LD are plain decimal strings in the offer currency, produced from the `dinero.js` value built from `price_minor` and the currency exponent, not float maths. A `null` price (currency without a fresh rate) is left out, never `0`.

## Sitemap and robots

- `src/routes/sitemap.xml/+server.ts` builds the sitemap from the public API: the product list through `GET /catalog/search` (no `q`, newest first, so it is the same public view) and `GET /catalog/collections`, paginated with `page_size=100` until `page` reaches `pages`. Pages Functions have CPU and invocation limits, so cache the response with `Cache-Control`. List product and collection URLs once, in English.
- `src/routes/robots.txt/+server.ts` allows the site, disallows cart, checkout, account, orders, sign-in, register, admin and `/api/`, and points at the sitemap with an absolute URL (a route, not a static file, because the origin is only known per request).
- Only list indexable URLs.

## Blog & Content Internal Linking Methodology

Informational content (studio journals in `src/lib/blogs/*.svx`, brand story, informational FAQs) must bridge link equity to target commercial pages (`/shop`, `/occasions`, `/categories`, `/gifts`):
- **Banned generic anchors**: Never use generic anchor text like "click here", "shop now", "shop all", "view all", "learn more", or "read more" without entity context.
- **Descriptive semantic entities**: Use specific, keyword-rich semantic entity anchors that match commercial landing intent, e.g.:
  - `/shop`: `[personalized holiday keepsakes](/shop)`, `[handcrafted seasonal keepsakes](/shop)`.
  - `/occasions`: `[handcrafted heirloom ornaments](/occasions)`, `[autumn and winter seasonal collections](/occasions)`, `[curated occasion gift guides](/occasions)`.
  - `/categories`: `[cozy seasonal fleece blanket](/categories)`, `[artisan ceramic morning mug](/categories)`, `[custom keepsake wall art](/categories)`.
  - `/gifts`: `[milestone keepsake gifts](/gifts)`, `[personalized holiday keepsakes](/gifts)`.
- **Card and listing links**: If a visual CTA says "Read story", pair it with an accessible `<span class="sr-only">: {post.title}</span>` so search crawlers and screen readers distinguish the exact entity target.
- **Automated verification**: Keep automated assertions in `src/lib/blogs/blogs.spec.ts` validating that new posts contain target commercial entity links and contain zero banned generic phrases.
