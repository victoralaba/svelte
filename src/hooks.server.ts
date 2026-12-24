import { sequence, type Handle } from "@sveltejs/kit/hooks";
import { paraglideMiddleware } from "./paraglide/server";

const localize: Handle = ({ event, resolve }) =>
  paraglideMiddleware(event.request, ({ locale }) =>
    resolve(event, {
      transformPageChunk: ({ html }) => html.replace("%paraglide.lang%", locale),
    })
  );

export const handle = sequence(localize);
