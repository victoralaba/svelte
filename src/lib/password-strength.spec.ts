import { describe, expect, it } from "vitest";
import { levelSegments, passwordLevel } from "./password-strength.ts";

describe("passwordLevel", () => {
  it("calls a long but common password weak, because length alone does not make it safe", async () => {
    await expect(passwordLevel("passwordpassword")).resolves.toBe("weak");
    await expect(passwordLevel("1234567890123456")).resolves.toBe("weak");
    await expect(passwordLevel("qwertyuiopasdf")).resolves.toBe("weak");
  });

  it("calls a long random one strong", async () => {
    await expect(passwordLevel("vXq7!tR2#mLp9$Zw4")).resolves.toBe("strong");
  });

  it("scores a password lower when it is built from words about the person", async () => {
    const password = "Olugbenga2026!x";
    const about = ["olugbenga.owner@x.co", "Olugbenga Owner"];
    const alone = levelSegments(await passwordLevel(password));
    const withPerson = levelSegments(await passwordLevel(password, about));
    expect(withPerson).toBeLessThan(alone);
    // An empty or missing detail changes nothing.
    await expect(passwordLevel(password, ["", " "])).resolves.toBe(await passwordLevel(password));
  });
});

describe("levelSegments", () => {
  it("lights one segment for weak up to four for strong", () => {
    expect(
      (["weak", "fair", "good", "strong"] as const).map((level) => levelSegments(level))
    ).toEqual([1, 2, 3, 4]);
  });
});
