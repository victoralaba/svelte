import { describe, expect, it } from "vitest";
import { cn } from "./utils.ts";

describe("cn", () => {
  it("merges conditional and conflicting Tailwind classes", () => {
    const active = true;
    expect(cn("px-2 py-1", active && "px-4")).toBe("py-1 px-4");
  });
});
