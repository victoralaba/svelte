import { toDecimal, type Dinero } from "dinero.js";

/**
 * Format a Dinero value for display, without float arithmetic.
 *
 * Every digit the currency has is shown, so 1500 NGN minor units read ₦15.00 and 1500050 read
 * ₦15,000.50 (never ₦15,000.5 and never rounded to whole units). `narrowSymbol` gives ₦ and $
 * instead of "NGN" and "US$".
 */
export function formatMoney(price: Dinero<number>, locale: string): string {
  return toDecimal(price, ({ value, currency }) => {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currency.code,
      currencyDisplay: "narrowSymbol",
      minimumFractionDigits: currency.exponent as number,
      maximumFractionDigits: currency.exponent as number,
    }).format(
      // Intl accepts a decimal string, which keeps the exact value.
      value as unknown as number
    );
  });
}
