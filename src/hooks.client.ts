import type { HandleClientError } from "@sveltejs/kit/hooks";
import { isChunkLoadError } from "#lib/chunk-error.ts";
import { isNetworkFailure } from "#lib/network-error.ts";
import { startSentry, whenSentry } from "#lib/sentry.client.ts";

startSentry();

export const handleError: HandleClientError = (input) => {
  const { error } = input;
  // A link to a URL with no page is a normal 404, shown by +error.svelte. It is not a bug to chase.
  if (input.kind === "framework" && input.error.status === 404) return;
  console.error(error);
  // A page chunk that cannot load is usually a stale tab or a bad connection, not a bug. A real
  // navigation lands on +error.svelte, which reloads once and reports it if that does not help.
  // A preload (hover or tap) that hits it renders nothing, so it is not worth a report.
  if (isChunkLoadError(error)) return { message: "Internal Error", recoverable: true };
  // A fetch with no response is usually the visitor's connection, and SvelteKit reports it from a
  // hover or tap preload too. It stays visible, as one grouped warning, because a CORS rejection
  // on the backend looks the same and would otherwise vanish.
  const network = isNetworkFailure(error);
  whenSentry((client) =>
    client.captureException(error, {
      mechanism: { type: "sveltekit", handled: false },
      ...(network && {
        captureContext: {
          level: "warning",
          tags: { network: true },
          fingerprint: ["network-failure"],
        },
      }),
    })
  );
};
