import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { server } from "#lib/testing/api/server.ts";
import { fetchHealth } from "./client.ts";

describe("fetchHealth", () => {
  it("returns ok from the generated API client", async () => {
    server.use(
      http.get("http://api.test/api/v1/health", () => HttpResponse.json({ status: "ok" }))
    );

    const res = await fetchHealth(fetch, "http://api.test");
    expect(res).toEqual({ status: "ok" });
  });

  it("throws when the server returns an error", async () => {
    server.use(
      http.get("http://api.test/api/v1/health", () =>
        HttpResponse.json({ error: "down" }, { status: 503 })
      )
    );

    await expect(fetchHealth(fetch, "http://api.test")).rejects.toThrow(
      "Health check request failed"
    );
  });
});
