import { describe, expect, it } from "vitest";
import { ApiError, parseProblemResponse } from "../problem";

describe("RFC 9457 problem parsing", () => {
  it("parses application/problem+json payloads with fieldErrors", async () => {
    const res = new Response(
      JSON.stringify({
        type: "about:blank",
        title: "Bad Request",
        status: 400,
        detail: "Validation failed",
        code: "VALIDATION_ERROR",
        fieldErrors: { email: "Enter a valid email address" },
        traceId: "trace-abc",
      }),
      {
        status: 400,
        headers: { "Content-Type": "application/problem+json" },
      }
    );

    const err = await parseProblemResponse(res);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(400);
    expect(err.code).toBe("VALIDATION_ERROR");
    expect(err.fieldErrors.email).toBe("Enter a valid email address");
    expect(err.traceId).toBe("trace-abc");
  });

  it("normalizes non-JSON gateway 502/503/504 HTML errors into BACKEND_WAKEUP", async () => {
    const res = new Response("<html>Bad Gateway</html>", {
      status: 502,
      headers: { "Content-Type": "text/html" },
    });

    const err = await parseProblemResponse(res);
    expect(err.status).toBe(503);
    expect(err.code).toBe("BACKEND_WAKEUP");
  });
});
