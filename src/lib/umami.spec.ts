import { describe, expect, it } from "vitest";
import { isRecordable, umamiOrigin, umamiRecorderUrl, umamiScriptUrl } from "./umami.ts";

describe("umami address", () => {
  it("serves the script from the host, with or without a trailing slash", () => {
    expect(umamiScriptUrl("https://cloud.umami.is")).toBe("https://cloud.umami.is/script.js");
    expect(umamiScriptUrl("https://stats.example.com/")).toBe(
      "https://stats.example.com/script.js"
    );
    expect(umamiScriptUrl(" https://stats.example.com ")).toBe(
      "https://stats.example.com/script.js"
    );
  });

  it("keeps the path of a host mounted under one", () => {
    expect(umamiScriptUrl("https://example.com/umami/")).toBe(
      "https://example.com/umami/script.js"
    );
  });

  it("gives the origin the CSP must allow, without the path", () => {
    expect(umamiOrigin("https://example.com/umami/")).toBe("https://example.com");
    expect(umamiOrigin("https://stats.example.com:8443")).toBe("https://stats.example.com:8443");
  });

  it("is off when unset, empty, not https or not a URL", () => {
    for (const host of [undefined, "", "   ", "http://stats.example.com", "stats.example.com"]) {
      expect(umamiScriptUrl(host)).toBeNull();
      expect(umamiOrigin(host)).toBeNull();
    }
  });
});

describe("umami recorder", () => {
  it("is served next to the tracker script", () => {
    expect(umamiRecorderUrl("https://cloud.umami.is")).toBe("https://cloud.umami.is/recorder.js");
    expect(umamiRecorderUrl("https://example.com/umami/")).toBe(
      "https://example.com/umami/recorder.js"
    );
    expect(umamiRecorderUrl("http://stats.example.com")).toBeNull();
    expect(umamiRecorderUrl(undefined)).toBeNull();
  });

  it("records browsing pages", () => {
    for (const path of [
      "/",
      "/shop",
      "/shop/",
      "/collections",
      "/collections/mothers-day",
      "/occasions",
      "/occasions/mothers-day",
      "/categories",
      "/categories/mugs-k3x9q2m7",
      "/products/sunset-mug",
      "/gifts",
      "/bulk-orders",
      "/our-story",
      "/blogs",
      "/blogs/capturing-seasonal-moments",
    ]) {
      expect(isRecordable(path), path).toBe(true);
    }
  });

  it("never records the cart, checkout, sign in, orders or anything under an account", () => {
    for (const path of [
      "/cart",
      "/checkout",
      "/checkout/return",
      "/sign-in",
      "/register",
      "/forgot-password",
      "/reset-password",
      "/verify-email",
      "/confirm-email-change",
      "/welcome",
      "/unsubscribe",
      "/orders/abc",
      "/orders/abc/receipt",
      "/account",
      "/account/addresses",
      "/account/privacy",
      "/admin",
      "/admin/orders",
    ]) {
      expect(isRecordable(path), path).toBe(false);
    }
  });

  it("does not mistake a longer name for a browsing page", () => {
    for (const path of ["/shopping", "/products-admin", "/gifts-for-her/x", "/our-story-2"]) {
      expect(isRecordable(path), path).toBe(false);
    }
  });
});
