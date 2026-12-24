import { afterAll, afterEach, beforeAll } from "vitest";
import { server } from "./server.ts";
import { assertNoUnhandled, failOnUnhandled } from "./unhandled.ts";

beforeAll(() => server.listen({ onUnhandledFrame: failOnUnhandled }));
afterEach(() => {
  server.resetHandlers();
  assertNoUnhandled();
});
afterAll(() => server.close());
