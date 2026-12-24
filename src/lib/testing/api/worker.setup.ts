import { afterAll, afterEach, beforeAll } from "vitest";
import { cleanup } from "vitest-browser-svelte/pure";
import { assertNoUnhandled, failOnUnhandled } from "./unhandled.ts";
import { worker } from "./worker.ts";

let inFlight = 0;
const isApi = (request: Request) => {
  const url = new URL(request.url);
  return url.origin !== location.origin || url.pathname.startsWith("/api/");
};

worker.events.on("request:start", ({ request }) => {
  if (isApi(request)) inFlight += 1;
});
worker.events.on("request:end", ({ request }) => {
  if (isApi(request)) inFlight -= 1;
});

async function settled(): Promise<void> {
  const tick = () => new Promise((resolve) => setTimeout(resolve, 10));
  let quiet = 0;
  for (let waited = 0; quiet < 2 && waited < 2_000; waited += 10) {
    await tick();
    quiet = inFlight === 0 ? quiet + 1 : 0;
  }
}

beforeAll(() => worker.start({ onUnhandledFrame: failOnUnhandled, quiet: true }));
afterEach(async () => {
  cleanup();
  await settled();
  worker.resetHandlers();
  assertNoUnhandled();
});
afterAll(() => worker.stop());
