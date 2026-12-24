import { describe, expect, it } from "vitest";
import { scramble, unscramble } from "./obscure.ts";

describe("scramble", () => {
  it("round trips an address, including characters outside ASCII", () => {
    for (const text of ["help@paintacles.example", "zoë+shop@exämple.co.uk", "a@b.c"]) {
      expect(unscramble(scramble(text))).toBe(text);
    }
  });

  it("leaves nothing a scraper would match as an address or a mail link", () => {
    const token = scramble("help@paintacles.example");
    expect(token).not.toContain("@");
    expect(token).not.toContain("paintacles");
    expect(token).not.toMatch(/[^\s@]+@[^\s@]+\.[^\s@]+/);
  });

  it("is safe in a URL or an attribute", () => {
    expect(scramble("help@paintacles.example?x=1&y=2")).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("gives null for text it did not make, instead of throwing", () => {
    expect(unscramble("!!not base64!!")).toBeNull();
    expect(unscramble("")).toBe("");
  });
});
