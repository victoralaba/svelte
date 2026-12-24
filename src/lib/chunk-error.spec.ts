import { describe, expect, it } from "vitest";
import { claimReload, isChunkLoadError } from "./chunk-error.ts";

const memory = () => {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
};

describe("isChunkLoadError", () => {
  it("recognises the message each browser gives for a page chunk that will not load", () => {
    for (const message of [
      "Failed to fetch dynamically imported module: https://x.dev/_app/immutable/nodes/64.BKWI6s6q.js",
      "error loading dynamically imported module: https://x.dev/a.js",
      "Importing a module script failed.",
    ]) {
      expect(isChunkLoadError(new TypeError(message))).toBe(true);
    }
  });

  it("leaves every other error alone", () => {
    expect(isChunkLoadError(new Error("Cannot read properties of undefined"))).toBe(false);
    expect(isChunkLoadError("Failed to fetch dynamically imported module")).toBe(false);
    expect(isChunkLoadError(null)).toBe(false);
  });
});

describe("claimReload", () => {
  it("allows one reload, then none for a minute", () => {
    const store = memory();
    expect(claimReload(1_000_000, store)).toBe(true);
    expect(claimReload(1_000_000 + 59_999, store)).toBe(false);
    expect(claimReload(1_000_000 + 60_000, store)).toBe(true);
  });

  it("never reloads without somewhere to remember it", () => {
    expect(claimReload(1_000_000, null)).toBe(false);
    const broken = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {},
    };
    expect(claimReload(1_000_000, broken)).toBe(false);
  });
});
