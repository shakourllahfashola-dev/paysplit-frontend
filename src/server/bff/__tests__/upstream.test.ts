import { describe, expect, it } from "vitest";
import {
  isTransientGatewayResponse,
  mapUpstreamFailureToProblem,
} from "../upstream";

describe("BFF upstream helpers", () => {
  it("detects non-JSON 502/503/504 responses as transient gateway failures", () => {
    const html502 = new Response("<html>Bad Gateway</html>", {
      status: 502,
      headers: { "Content-Type": "text/html" },
    });
    const json503 = new Response(JSON.stringify({ code: "PROVIDER_DOWN" }), {
      status: 503,
      headers: { "Content-Type": "application/problem+json" },
    });

    expect(isTransientGatewayResponse(html502)).toBe(true);
    expect(isTransientGatewayResponse(json503)).toBe(false);
  });

  it("maps abort errors to 503 BACKEND_WAKEUP_TIMEOUT with Retry-After", async () => {
    const abortErr = new Error("aborted");
    abortErr.name = "AbortError";

    const res = mapUpstreamFailureToProblem(abortErr);
    expect(res.status).toBe(503);
    expect(res.headers.get("Retry-After")).toBe("5");
    const body = (await res.json()) as { code: string };
    expect(body.code).toBe("BACKEND_WAKEUP_TIMEOUT");
  });
});
