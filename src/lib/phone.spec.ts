import { describe, expect, it } from "vitest";
import {
  composePhone,
  flagOf,
  phoneCountries,
  phoneProblem,
  readOwnCountry,
  splitPhone,
} from "./phone.ts";

describe("phoneCountries", () => {
  it("lists countries by name with their calling code", () => {
    const list = phoneCountries();
    expect(list.find((c) => c.code === "NG")).toMatchObject({ name: "Nigeria", dial: "234" });
    expect(list.find((c) => c.code === "GB")?.dial).toBe("44");
    expect(list.map((c) => c.name)).toEqual(
      [...list.map((c) => c.name)].sort((a, b) => a.localeCompare(b, "en"))
    );
  });

  it("draws a flag from the country code", () => {
    expect(flagOf("NG")).toBe("🇳🇬");
  });
});

describe("splitPhone and composePhone", () => {
  it("splits a stored number into country and national format", () => {
    expect(splitPhone("+2348031234567", "US")).toEqual({
      country: "NG",
      national: "0803 123 4567",
    });
    expect(splitPhone("+14155550100", "NG")).toEqual({ country: "US", national: "(415) 555-0100" });
  });

  it("keeps the fallback country when there is nothing to read", () => {
    expect(splitPhone("", "GB")).toEqual({ country: "GB", national: "" });
  });

  it("puts the picked country in front of a national number and drops the trunk zero", () => {
    expect(composePhone("NG", "0803 123 4567")).toBe("+2348031234567");
    expect(composePhone("GB", "07400 123456")).toBe("+447400123456");
    expect(composePhone("US", "(415) 555-0100")).toBe("+14155550100");
  });

  it("is empty when nothing is typed", () => {
    expect(composePhone("US", "   ")).toBe("");
  });

  it("keeps every digit of a half-typed or overlong number instead of cutting it", () => {
    expect(composePhone("US", "415 555")).toBe("+1415555");
    const long = composePhone("NG", "803 123 4567 8901 2345");
    expect(long.replace(/\D/g, "")).toBe("234" + "803123456789012345");
  });

  it("reads a number typed with its own plus as international", () => {
    expect(composePhone("US", "+44 7400 123456")).toBe("+447400123456");
  });
});

describe("readOwnCountry", () => {
  it("takes the country from a plus", () => {
    expect(readOwnCountry("+44 7400 123456", "US")).toEqual({
      country: "GB",
      national: "07400 123456",
    });
    expect(readOwnCountry("+234 803 123 4567", "US")).toMatchObject({ country: "NG" });
  });

  it("takes it from 00, the international dialling prefix", () => {
    expect(readOwnCountry("0044 7400 123456", "US")).toMatchObject({ country: "GB" });
  });

  it("takes it from a bare country code when the text is no number for the picked country", () => {
    expect(readOwnCountry("2348031234567", "US")).toMatchObject({
      country: "NG",
      national: "0803 123 4567",
    });
  });

  it("leaves the picked country when the text is a number for it", () => {
    expect(readOwnCountry("0803 123 4567", "NG")).toBeNull();
    expect(readOwnCountry("(415) 555-0100", "US")).toBeNull();
    // The 1 is the US trunk prefix, not a country to switch to.
    expect(readOwnCountry("1 415 555 0100", "US")).toBeNull();
  });

  it("leaves it when the text matches no country", () => {
    expect(readOwnCountry("12345", "US")).toBeNull();
    expect(readOwnCountry("", "US")).toBeNull();
  });

  it("still reads the country of an overlong number, whole", () => {
    const read = readOwnCountry("+234 803 123 4567 8901 2345", "US");
    expect(read?.country).toBe("NG");
    expect(read?.national.replace(/\D/g, "")).toBe("803123456789012345");
  });

  it("falls back to the main country of a shared code", () => {
    expect(readOwnCountry("+1 415 555 0100", "NG")).toMatchObject({ country: "US" });
  });
});

describe("phoneProblem", () => {
  it("accepts real numbers", () => {
    expect(phoneProblem("+14155550100")).toBeUndefined();
    expect(phoneProblem("+2348031234567")).toBeUndefined();
    expect(phoneProblem("+44 7400 123456")).toBeUndefined();
  });

  it("asks for a number when empty", () => {
    expect(phoneProblem("")).toBe("required");
  });

  it("refuses numbers that have the right shape but do not exist", () => {
    expect(phoneProblem("+12345678")).toBe("invalid");
    expect(phoneProblem("+1 123 456 7890")).toBe("invalid");
    expect(phoneProblem("+999 1234 5678")).toBe("invalid");
  });

  it("refuses a number without its country code", () => {
    expect(phoneProblem("4155550100")).toBe("invalid");
    expect(phoneProblem("+1415")).toBe("invalid");
  });

  it("calls more than 15 digits too long, however it is spaced", () => {
    expect(phoneProblem("+2348031234567890123")).toBe("too_long");
    expect(phoneProblem("+234 803 123 4567 8901 2345")).toBe("too_long");
  });

  it("calls a number too long for its country too long", () => {
    expect(phoneProblem("+1415555010099")).toBe("too_long");
  });
});
