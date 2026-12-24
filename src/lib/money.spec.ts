import { dinero } from "dinero.js";
import { describe, expect, it } from "vitest";
import { formatMoney } from "./money.ts";

const usd = { code: "USD", base: 10, exponent: 2 };
const ngn = { code: "NGN", base: 10, exponent: 2 };

describe("formatMoney", () => {
  it("always shows the minor digits", () => {
    expect(formatMoney(dinero({ amount: 1200, currency: usd }), "en")).toBe("$12.00");
    expect(formatMoney(dinero({ amount: 5, currency: usd }), "en")).toBe("$0.05");
  });

  it("shows kobo untruncated", () => {
    expect(formatMoney(dinero({ amount: 1500050, currency: ngn }), "en")).toBe("₦15,000.50");
    expect(formatMoney(dinero({ amount: 1500000, currency: ngn }), "en")).toBe("₦15,000.00");
  });
});
