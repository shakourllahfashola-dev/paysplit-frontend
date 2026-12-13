import { NextResponse } from "next/server";

export const BACKEND_TIMEOUT_MS = 45_000;
export const REFRESH_TIMEOUT_MS = 15_000;
export const PROXY_WAKEUP_RETRY_DELAY_MS = 2_500;

export function getBackendBaseUrl(): string {
  const raw = process.env.BACKEND_API_URL ?? "http://localhost:8080";
  return raw.replace(/\/+$/, "");
}

export function isTransientGatewayResponse(res: Response): boolean {
  if (![502, 503, 504].includes(res.status)) {
    return false;
  }
  const contentType = res.headers.get("content-type") ?? "";
  return !contentType.includes("json");
}

export function buildProblemJsonResponse(
  status: number,
  code: string,
  detail: string,
  extraHeaders?: Record<string, string>
): NextResponse {
  const res = NextResponse.json(
    {
      type: "about:blank",
      title: status === 503 ? "Service Unavailable" : "Bad Request",
      status,
      detail,
      code,
      timestamp: new Date().toISOString(),
    },
    {
      status,
      headers: {
        "Content-Type": "application/problem+json",
        ...extraHeaders,
      },
    }
  );
  return res;
}

export async function fetchUpstream(
  url: string,
  init: RequestInit,
  timeoutMs: number = BACKEND_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      ...init,
      signal: controller.signal,
      cache: "no-store",
    });
    return res;
  } finally {
    clearTimeout(timer);
  }
}

export function mapUpstreamFailureToProblem(err: unknown): NextResponse {
  const isTimeout =
    err instanceof Error &&
    (err.name === "AbortError" || err.name === "TimeoutError");

  if (isTimeout) {
    return buildProblemJsonResponse(
      503,
      "BACKEND_WAKEUP_TIMEOUT",
      "The PaySplit backend took too long to respond. Please try again in a few seconds.",
      { "Retry-After": "5" }
    );
  }

  return buildProblemJsonResponse(
    503,
    "BACKEND_UNAVAILABLE",
    "Unable to reach the PaySplit backend right now. Please try again shortly.",
    { "Retry-After": "5" }
  );
}
