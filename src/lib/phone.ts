import {
  AsYouType,
  getCountries,
  getCountryCallingCode,
  isValidPhoneNumber,
  parsePhoneNumberFromString,
  validatePhoneNumberLength,
  type CountryCode,
} from "libphonenumber-js/max";

/**
 * Phone numbers as the phone field handles them. The field value is always international
 * (`+2348031234567`) or empty, so the form and the API see one shape; the country picker and the
 * national part are only how a person types it. `libphonenumber-js` and the API's `phonenumbers`
 * come from the same Google metadata, so a number one accepts the other almost always accepts.
 */

/** The most digits a phone number has, country code included (E.164). */
export const MAX_PHONE_DIGITS = 15;

export const DEFAULT_PHONE_COUNTRY: CountryCode = "US";

export interface PhoneCountry {
  code: CountryCode;
  name: string;
  /** The calling code without the plus: `234`. */
  dial: string;
}

let countries: PhoneCountry[] | undefined;

/** Every country with a calling code, by name. Built once: it is the same for everyone. */
export function phoneCountries(): PhoneCountry[] {
  if (countries) return countries;
  const names = new Intl.DisplayNames("en", { type: "region" });
  countries = getCountries()
    .map((code) => ({
      code,
      name: names.of(code) ?? code,
      dial: getCountryCallingCode(code),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "en"));
  return countries;
}

/** The flag for a country code, as the two regional-indicator letters. */
export const flagOf = (code: string) =>
  String.fromCodePoint(...[...code.toUpperCase()].map((c) => 0x1f1a5 + c.charCodeAt(0)));

// Calling codes shared by several countries: the one a bare code means.
const MAIN_COUNTRY: Record<string, CountryCode> = {
  "1": "US",
  "7": "RU",
  "44": "GB",
  "61": "AU",
  "212": "MA",
  "262": "RE",
  "290": "SH",
  "358": "FI",
  "590": "GP",
  "599": "CW",
};

function countryOfCallingCode(dial: string): CountryCode | undefined {
  return MAIN_COUNTRY[dial] ?? phoneCountries().find((c) => c.dial === dial)?.code;
}

const digitsOf = (text: string) => text.replace(/\D/g, "");

export interface PhoneParts {
  country: CountryCode;
  /** What goes in the number box: the national format, without the country code. */
  national: string;
}

/**
 * Read text that carries its own country code (`+44 7911 123456`, or `0044…`) into a country and a
 * national number. Works on numbers that are too short or too long as well, so a bad paste is
 * shown whole and told what is wrong with it instead of being cut.
 */
function fromInternational(text: string): PhoneParts | null {
  const international = text.trim().replace(/^00/, "+");
  const typed = new AsYouType();
  typed.input(international);
  const dial = typed.getCallingCode();
  if (!dial) return null;
  const country = typed.getCountry() ?? countryOfCallingCode(dial);
  if (!country) return null;
  const rest = digitsOf(international).slice(dial.length);
  // A real number reads in the way the country writes it, trunk zero and all (`0803 123 4567`);
  // one that is half typed or too long is spaced as far as it goes and never cut.
  const whole = parsePhoneNumberFromString(`+${dial}${rest}`);
  return {
    country,
    national: whole?.isValid() ? whole.formatNational() : new AsYouType(country).input(rest),
  };
}

/** Split a stored or composed value into the picker and the number box. */
export function splitPhone(value: string, fallback: CountryCode): PhoneParts {
  if (!value.trim()) return { country: fallback, national: "" };
  const parsed = fromInternational(value);
  if (!parsed) return { country: fallback, national: value };
  const full = parsePhoneNumberFromString(value);
  return full?.country ? { country: full.country, national: full.formatNational() } : parsed;
}

/**
 * Put the picker and the number box back together: `+` and the digits, or an empty string when
 * nothing is typed. A number that parses comes out in E.164; one that does not (half typed, too
 * long) keeps all its digits so the check can name the problem.
 */
export function composePhone(country: CountryCode, national: string): string {
  const text = national.trim();
  if (!text) return "";
  if (text.startsWith("+")) return `+${digitsOf(text)}`;
  const parsed = parsePhoneNumberFromString(text, country);
  if (parsed) return parsed.number;
  return `+${getCountryCallingCode(country)}${digitsOf(text)}`;
}

/**
 * Whether text typed or pasted into the number box names its own country. A `+` or `00` always
 * does. A bare country code does when the text is no number for the picked country but is one
 * with the code in front (`2348031234567` while the picker says US). Returns null when the picked
 * country should stay.
 */
export function readOwnCountry(text: string, picked: CountryCode): PhoneParts | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  if (/^(\+|00)/.test(trimmed)) return fromInternational(trimmed);
  if (isValidPhoneNumber(trimmed, picked)) return null;
  const digits = digitsOf(trimmed);
  if (digits && isValidPhoneNumber(`+${digits}`)) return fromInternational(`+${digits}`);
  return null;
}

export type PhoneProblem = "required" | "too_long" | "invalid";

/**
 * What is wrong with a phone value, or undefined when it is a real number. The value is
 * international; a number without its country code is invalid because it cannot be read.
 */
export function phoneProblem(value: string): PhoneProblem | undefined {
  const text = value.trim();
  if (!text) return "required";
  if (digitsOf(text).length > MAX_PHONE_DIGITS) return "too_long";
  if (validatePhoneNumberLength(text) === "TOO_LONG") return "too_long";
  return isValidPhoneNumber(text) ? undefined : "invalid";
}
