export type PasswordLevel = "weak" | "fair" | "good" | "strong";

const LEVELS: readonly PasswordLevel[] = ["weak", "weak", "fair", "good", "strong"];

type Estimate = (password: string, userInputs: string[]) => number;

let engine: Promise<Estimate> | undefined;

/**
 * The estimator and its dictionaries are large, so they load on the first password typed, never
 * with the page. The API only enforces a length; this is advice, and never blocks a submit.
 */
function loadEngine(): Promise<Estimate> {
  engine ??= Promise.all([
    import("@zxcvbn-ts/core"),
    import("@zxcvbn-ts/language-common"),
    import("@zxcvbn-ts/language-en"),
  ]).then(([core, common, en]) => {
    const factory = new core.ZxcvbnFactory({
      translations: en.translations,
      graphs: common.adjacencyGraphs,
      dictionary: { ...common.dictionary, ...en.dictionary },
    });
    return (password, userInputs) => factory.check(password, userInputs).score;
  });
  return engine;
}

/**
 * The estimator only matches a password against whole entries, so "olu.owner@x.co" would never
 * flag a password containing "olu". Each input is also split into its words, short ones dropped.
 */
function wordsAbout(userInputs: string[]): string[] {
  const words = userInputs.flatMap((input) => [input, ...input.split(/[^\p{L}\p{N}]+/u)]);
  return [...new Set(words.filter((word) => word.length >= 3))];
}

/**
 * How guessable a password is. `userInputs` are things about the person (email, name) that an
 * attacker would try first, so a password built from them scores lower.
 */
export async function passwordLevel(
  password: string,
  userInputs: string[] = []
): Promise<PasswordLevel> {
  const estimate = await loadEngine();
  return LEVELS[estimate(password, wordsAbout(userInputs))];
}

const ORDER: readonly PasswordLevel[] = ["weak", "fair", "good", "strong"];

/** How many of the meter's four segments are lit: one for weak up to four for strong. */
export const levelSegments = (level: PasswordLevel): number => ORDER.indexOf(level) + 1;
