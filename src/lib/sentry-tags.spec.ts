import { describe, expect, it } from "vitest";
import { areaOf } from "./sentry-tags.ts";

describe("areaOf", () => {
  it.each([
    ["/admin", "admin"],
    ["/admin/orders/o1", "admin"],
    ["/api/admin/orders", "admin"],
    ["/checkout", "checkout"],
    ["/checkout/return", "checkout"],
    ["/account/orders", "account"],
    ["/shop", "storefront"],
    ["/administrators", "storefront"],
  ])("%s is %s", (pathname, area) => {
    expect(areaOf(pathname)).toBe(area);
  });
});
