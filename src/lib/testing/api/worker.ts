import { setupWorker, type SetupWorker } from "msw/browser";

// Keep one worker per page so setup files and spec imports share the same instance.
const key = Symbol.for("app.testing.msw-worker");
const scope = globalThis as typeof globalThis & { [key]?: SetupWorker };

export const worker: SetupWorker = (scope[key] ??= setupWorker());
