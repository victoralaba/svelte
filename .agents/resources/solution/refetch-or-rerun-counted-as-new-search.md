---
name: refetch-or-rerun-counted-as-new-search
description: a read with a server-side counter is counted again on every re-run (filter or sort change, refetch on tab focus, hover preload) → the backend cannot tell a repeat from a new use, so insights and "popular" lists inflate with no visible bug
tags: search, count, insights, suggest, refetchOnWindowFocus, refetchOnReconnect, staleTime, infinite query, preload, count=false, side effect, GET, tanstack
---

## Symptom

Nothing looks wrong on the page. The admin search insights show terms searched far more often than
shoppers could have searched them, and `/suggest` starts offering a term to everyone after one
shopper has played with the filters. The request log shows `GET /catalog/search?q=hoodie` several
times for one visit, each with a different filter, sort or none.

## Root cause

`GET /catalog/search` adds one to an anonymous (day, term) count for every first-page call that has
words. It stores no identity, so it cannot tell the same words searched again from a new search, and
`/suggest` offers a term after 5. The storefront re-ran page 1 with the same `q` in four ways:

- A filter, sort or currency change is a navigation, and the `+page.ts` load requests page 1 again.
- An infinite query refetches every loaded page when its data is stale (the layout sets
  `staleTime: 60_000`) and the tab regains focus or the network reconnects, page 1 included.
  `refetchOnWindowFocus` and `refetchOnReconnect` are on by default.
- `data-sveltekit-preload-data="hover"` (set on the body) runs the load of a link on hover, so
  hovering a "did you mean" link counted a search that was never made.
- The first browser load after a server render looks like a repeat but is not: it re-runs the load
  and SvelteKit answers it from the response embedded in the page, as long as the request is
  identical to the server's.

## Fix

- The API takes `count=false` (`paintacles/backend#47`). `searchCount.flag(q)` in
  `src/lib/search-count.ts` returns it when this tab already searched exactly these words, and
  leaves it out otherwise, so a new search counts once. The memory is a variable in the browser
  only: a module on the server serves every visitor. The first browser load must send no flag, or
  its request differs from the server's, the embedded response is not reused and a second search is
  made.
- Listing feeds (`createInfiniteQuery` in the shop, collection and category pages) set
  `refetchOnWindowFocus: false` and `refetchOnReconnect: false` and send `count=false`.
- Links to a new search set `data-sveltekit-preload-data="off"`.
- Compare words after cleaning them (`normalizeQuery`, mirrors the backend), because the backend
  counts the cleaned form: `blue  mug` and `blue mug` are one search.

Testing it: `e2e/search-count.e2e.ts` reads the stub's record of every search (`GET /__searches`).
For the focus case use `page.clock.install()`, `fastForward(61_000)`, then dispatch
`visibilitychange` on `window` (the query library listens there; an event sent to `document` does
not bubble and the test passes whether or not the refetch is on). Prove such a test by turning the
fix off once and watching it fail.

## Where it recurs

- Any other read that has a counter or log behind it: the product page view is a `POST`, so it is
  explicit, but a new `GET` with a side effect gets the same four re-runs.
- A new `createInfiniteQuery` or `createQuery` on a counted route: set the two refetch options.
- A new link whose `href` starts a search: turn preload off.
- Similar shapes of the filter case: a currency switch re-runs every priced load with the same words.
