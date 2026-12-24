import { describe, expect, it } from "vitest";
import type { ErrorEvent } from "@sentry/sveltekit";
import {
  scrubBreadcrumb,
  scrubEvent,
  scrubSpan,
  withoutSearchText,
  type SentrySpan,
} from "./sentry-scrub.ts";

describe("sentry scrubbing", () => {
  it("removes bodies, cookies and auth headers", () => {
    const event = {
      request: {
        url: "https://site.test/api/v1/payments/orders/1/pay",
        data: { card: { number: "4242424242424242" } },
        cookies: { pt_access: "x" },
        headers: { Authorization: "Bearer x", "content-type": "application/json", Cookie: "a=b" },
        query_string: "x=1",
      },
    } as unknown as ErrorEvent;
    const out = scrubEvent(event);
    expect(out.request?.data).toBeUndefined();
    expect(out.request?.cookies).toBeUndefined();
    expect(out.request?.headers).toEqual({ "content-type": "application/json" });
    expect(out.request?.query_string).toBeUndefined();
  });

  it("drops breadcrumbs for sensitive calls and keeps the rest", () => {
    expect(
      scrubBreadcrumb({ category: "fetch", data: { url: "/api/v1/payments/orders/1/pay" } })
    ).toBeNull();
    expect(
      scrubBreadcrumb({ category: "fetch", data: { url: "/api/session/login" } })
    ).not.toBeNull();
    expect(
      scrubBreadcrumb({ category: "fetch", data: { url: "/api/v1/customers/login" } })
    ).toBeNull();
    expect(
      scrubBreadcrumb({ category: "fetch", data: { url: "/api/v1/orders/carts" } })
    ).not.toBeNull();
  });
});

describe("bulk order calls", () => {
  it("drops the quote and the create, which carry a buyer address and a pay link", () => {
    for (const url of [
      "/api/v1/admin/orders/bulk/quote",
      "/api/v1/admin/orders/bulk",
      "/api/v1/admin/orders/bulk?x=1",
    ]) {
      expect(scrubBreadcrumb({ category: "fetch", data: { url } })).toBeNull();
    }
  });

  it("keeps the order list and detail, which carry nothing more than they did", () => {
    for (const url of ["/api/v1/admin/orders", "/api/v1/admin/orders/9f1c", "/admin/orders/new"]) {
      expect(scrubBreadcrumb({ category: "fetch", data: { url } })).not.toBeNull();
    }
  });

  it("removes the query string of an event on a bulk call", () => {
    const event = {
      request: { url: "https://site.test/api/v1/admin/orders/bulk/quote", query_string: "a=1" },
    } as unknown as ErrorEvent;
    expect(scrubEvent(event).request?.query_string).toBeUndefined();
  });
});

describe("search text", () => {
  it("removes q wherever it sits and keeps the other parameters", () => {
    expect(withoutSearchText("/shop?q=jane%40x.com")).toBe("/shop");
    expect(withoutSearchText("/shop?q=jane&sort=price_asc")).toBe("/shop?sort=price_asc");
    expect(withoutSearchText("/shop?sort=price_asc&q=jane")).toBe("/shop?sort=price_asc");
    expect(withoutSearchText("/shop?type=mugs&q=jane&colour=navy")).toBe(
      "/shop?type=mugs&colour=navy"
    );
    expect(withoutSearchText("/shop?q=jane#top")).toBe("/shop#top");
    expect(withoutSearchText("/shop?q=")).toBe("/shop");
  });

  it("leaves parameters that only end in q, and text without a query, alone", () => {
    expect(withoutSearchText("/shop?sq=1&faq=2")).toBe("/shop?sq=1&faq=2");
    expect(withoutSearchText("/shop?type=mugs")).toBe("/shop?type=mugs");
    expect(withoutSearchText("Failed to fetch")).toBe("Failed to fetch");
  });

  it("cleans a URL inside a sentence, such as a failed request", () => {
    expect(
      withoutSearchText(
        "TypeError: Failed to fetch https://api.test/api/v1/catalog/search?q=jane&page=1"
      )
    ).toBe("TypeError: Failed to fetch https://api.test/api/v1/catalog/search?page=1");
  });

  it("cleans the URL, query string, referer and messages of an event", () => {
    const event = {
      message: "search failed for https://site.test/shop?q=jane",
      exception: { values: [{ value: "GET /api/v1/catalog/suggest?q=jane failed" }] },
      request: {
        url: "https://site.test/shop?q=jane&sort=newest",
        query_string: "q=jane&sort=newest",
        headers: { Referer: "https://site.test/shop?q=jane", "user-agent": "x" },
      },
    } as unknown as ErrorEvent;
    const out = scrubEvent(event);
    expect(out.request?.url).toBe("https://site.test/shop?sort=newest");
    expect(out.request?.query_string).toBe("sort=newest");
    expect(out.request?.headers).toEqual({ Referer: "https://site.test/shop", "user-agent": "x" });
    expect(out.message).toBe("search failed for https://site.test/shop");
    expect(out.exception?.values?.[0].value).toBe("GET /api/v1/catalog/suggest failed");
  });

  it("cleans a query string kept as an object or a list of pairs", () => {
    const object = scrubEvent({
      request: { url: "https://site.test/shop", query_string: { q: "jane", sort: "newest" } },
    } as unknown as ErrorEvent);
    expect(object.request?.query_string).toEqual({ sort: "newest" });
    const pairs = scrubEvent({
      request: {
        url: "https://site.test/shop",
        query_string: [
          ["q", "jane"],
          ["sort", "newest"],
        ],
      },
    } as unknown as ErrorEvent);
    expect(pairs.request?.query_string).toEqual([["sort", "newest"]]);
  });

  it("cleans request and navigation breadcrumbs", () => {
    const fetched = scrubBreadcrumb({
      category: "fetch",
      data: { url: "https://api.test/api/v1/catalog/search?q=jane&page=1", status_code: 200 },
    });
    expect(fetched?.data).toEqual({
      url: "https://api.test/api/v1/catalog/search?page=1",
      status_code: 200,
    });
    const moved = scrubBreadcrumb({
      category: "navigation",
      data: { from: "/shop?q=jane", to: "/shop?q=mug&sort=newest" },
    });
    expect(moved?.data).toEqual({ from: "/shop", to: "/shop?sort=newest" });
  });

  it("cleans the name and URL attributes of a request span", () => {
    const span = {
      name: "GET https://api.test/api/v1/catalog/suggest?q=jane",
      attributes: {
        "url.full": "https://api.test/api/v1/catalog/suggest?q=jane",
        "http.query": { value: "?q=jane", type: "string" },
        "http.response.status_code": 200,
      },
    } as unknown as SentrySpan;
    const out = scrubSpan(span);
    expect(out.name).toBe("GET https://api.test/api/v1/catalog/suggest");
    expect(out.attributes["url.full"]).toBe("https://api.test/api/v1/catalog/suggest");
    expect(out.attributes["http.query"]).toEqual({ value: "", type: "string" });
    expect(out.attributes["http.response.status_code"]).toBe(200);
  });
});
