import { describe, expect, it } from "vitest";
import { ApiError } from "#lib/api/index.ts";
import { isChunkLoadError } from "./chunk-error.ts";
import { isNetworkFailure } from "./network-error.ts";

describe("isNetworkFailure", () => {
  it("recognises the message each browser gives for a fetch with no response", () => {
    for (const message of [
      "Failed to fetch",
      "Failed to fetch (paintacles.pages.dev)",
      "Load failed",
      "NetworkError when attempting to fetch resource.",
    ]) {
      expect(isNetworkFailure(new TypeError(message))).toBe(true);
    }
  });

  it("recognises the network_error an API call turns a failed fetch into", () => {
    expect(isNetworkFailure(new ApiError({ status: 0, code: "network_error" }))).toBe(true);
  });

  it("does not mistake an answer from the backend for a lost connection", () => {
    expect(isNetworkFailure(new ApiError({ status: 503, code: "unknown" }))).toBe(false);
    expect(isNetworkFailure(new ApiError({ status: 429, code: "rate_limited" }))).toBe(false);
  });

  it("leaves a failed page chunk to isChunkLoadError", () => {
    const chunk = new TypeError("Failed to fetch dynamically imported module: https://x.dev/a.js");
    expect(isNetworkFailure(chunk)).toBe(false);
    expect(isChunkLoadError(chunk)).toBe(true);
  });

  it("leaves every other error alone", () => {
    expect(isNetworkFailure(new TypeError("Cannot read properties of undefined"))).toBe(false);
    expect(isNetworkFailure(new Error("Failed to fetch"))).toBe(false);
    expect(isNetworkFailure("Failed to fetch")).toBe(false);
    expect(isNetworkFailure(null)).toBe(false);
  });
});
