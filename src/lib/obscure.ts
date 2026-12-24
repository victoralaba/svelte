/**
 * Keeps a contact address out of the page source and the JavaScript files as readable text. A
 * scraper that fetches a page or a bundle and looks for `name@host` finds nothing; one that runs the
 * page and clicks the reveal button still can, which no scheme can prevent for an address a person
 * is meant to read. It is obfuscation, not encryption: the key ships with the code.
 */
const KEY = "pt-contact-v1";

const toBase64Url = (bytes: Uint8Array) => {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
};

const mix = (bytes: Uint8Array) =>
  bytes.map((byte, index) => byte ^ KEY.charCodeAt(index % KEY.length));

/** Run at build time (in `vite.config.ts`), so only this form is ever bundled. */
export function scramble(text: string): string {
  return toBase64Url(mix(new TextEncoder().encode(text)));
}

/** The text back, or null when the token is not one this module made. */
export function unscramble(token: string): string | null {
  try {
    const padded = token.replaceAll("-", "+").replaceAll("_", "/");
    const binary = atob(padded + "=".repeat((4 - (padded.length % 4)) % 4));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder("utf-8", { fatal: true }).decode(mix(bytes));
  } catch {
    return null;
  }
}
