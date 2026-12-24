import { json } from "@sveltejs/kit";
import type { HealthResponse } from "#lib/api/index.ts";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = () => {
  const payload: HealthResponse = { status: "ok" };
  return json(payload);
};
