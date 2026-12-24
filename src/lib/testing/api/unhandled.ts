import type { SharedOptions } from "msw";

type UnhandledFrameCallback = Exclude<NonNullable<SharedOptions["onUnhandledFrame"]>, string>;

const seen: string[] = [];

function isDevServerModule(frame: { protocol: string; data: unknown }): boolean {
  if (frame.protocol !== "http" || typeof location === "undefined") return false;
  const url = new URL((frame.data as { request: Request }).request.url);
  return url.origin === location.origin && !url.pathname.startsWith("/api/");
}

export const failOnUnhandled: UnhandledFrameCallback = async ({ frame, defaults }) => {
  if (isDevServerModule(frame)) return;
  const message = await frame.getUnhandledMessage();
  seen.push(message);
  defaults.error();
  frame.errorWith(new Error(`[MSW] unhandled request: ${message}`));
};

export function assertNoUnhandled(): void {
  const messages = seen.splice(0);
  if (messages.length > 0) {
    throw new Error(`Unhandled request(s), add a handler:\n${messages.join("\n")}`);
  }
}
