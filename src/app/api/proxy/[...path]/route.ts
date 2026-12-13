import { NextRequest, NextResponse } from "next/server";
import {
  clearPortalSessionCookies,
  getCookieNames,
  setPortalSessionCookies,
  type PortalKind,
} from "@/server/bff/cookies";
import {
  BACKEND_TIMEOUT_MS,
  PROXY_WAKEUP_RETRY_DELAY_MS,
  REFRESH_TIMEOUT_MS,
  buildProblemJsonResponse,
  fetchUpstream,
  getBackendBaseUrl,
  isTransientGatewayResponse,
  mapUpstreamFailureToProblem,
} from "@/server/bff/upstream";

export const maxDuration = 60;

interface RefreshTokenPayload {
  accessToken: string;
  refreshToken: string;
  accessExpiresInSeconds?: number;
  refreshExpiresInSeconds?: number;
}

function validateProxyPath(segments: string[] | undefined): string | null {
  if (!segments || segments.length === 0) return null;
  for (const seg of segments) {
    if (!seg || seg === "." || seg === ".." || seg.includes("\\")) {
      return null;
    }
  }
  const joined = segments.join("/");
  if (!joined.startsWith("v1/")) {
    return null;
  }
  return joined;
}

function resolvePortal(joinedPath: string): PortalKind {
  return joinedPath === "v1/admin" || joinedPath.startsWith("v1/admin/") ? "admin" : "customer";
}

function buildForwardHeaders(req: NextRequest, accessToken?: string): Headers {
  const headers = new Headers();
  const contentType = req.headers.get("content-type");
  const accept = req.headers.get("accept");
  const idempotencyKey = req.headers.get("idempotency-key");

  if (contentType) headers.set("Content-Type", contentType);
  if (accept) headers.set("Accept", accept);
  if (idempotencyKey) headers.set("Idempotency-Key", idempotencyKey);
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
  return headers;
}

async function tryRefreshSession(
  portal: PortalKind,
  refreshToken: string
): Promise<RefreshTokenPayload | null> {
  const refreshPath =
    portal === "admin" ? "/api/v1/admin/auth/refresh" : "/api/v1/auth/refresh";
  const url = `${getBackendBaseUrl()}${refreshPath}`;

  try {
    const res = await fetchUpstream(
      url,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ refreshToken }),
      },
      REFRESH_TIMEOUT_MS
    );
    if (!res.ok) return null;
    const data = (await res.json()) as Partial<RefreshTokenPayload>;
    if (!data.accessToken || !data.refreshToken) return null;
    return {
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
      accessExpiresInSeconds: data.accessExpiresInSeconds,
      refreshExpiresInSeconds: data.refreshExpiresInSeconds,
    };
  } catch {
    return null;
  }
}

async function relayUpstreamResponse(upstream: Response): Promise<NextResponse> {
  const headers = new Headers();
  const passthroughHeaders = [
    "content-type",
    "content-disposition",
    "cache-control",
    "x-request-id",
    "retry-after",
  ];
  for (const name of passthroughHeaders) {
    const val = upstream.headers.get(name);
    if (val) headers.set(name, val);
  }

  if (upstream.status === 204) {
    return new NextResponse(null, { status: 204, headers });
  }

  const body = await upstream.arrayBuffer();
  return new NextResponse(body, { status: upstream.status, headers });
}

async function handleProxy(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
): Promise<NextResponse> {
  const { path } = await context.params;
  const joinedPath = validateProxyPath(path);
  if (!joinedPath) {
    return buildProblemJsonResponse(
      403,
      "FORBIDDEN_PROXY_TARGET",
      "The requested upstream path is not permitted through the BFF proxy."
    );
  }

  const portal = resolvePortal(joinedPath);
  const cookieNames = getCookieNames(portal);
  const accessToken = req.cookies.get(cookieNames.access)?.value;
  const refreshToken = req.cookies.get(cookieNames.refresh)?.value;

  const targetUrl = `${getBackendBaseUrl()}/api/${joinedPath}${req.nextUrl.search}`;
  const rawBody =
    req.method === "GET" || req.method === "HEAD" ? undefined : await req.arrayBuffer();

  const sendOnce = async (token?: string) => {
    return fetchUpstream(
      targetUrl,
      {
        method: req.method,
        headers: buildForwardHeaders(req, token),
        body: rawBody && rawBody.byteLength > 0 ? rawBody : undefined,
      },
      BACKEND_TIMEOUT_MS
    );
  };

  let upstream: Response;
  try {
    upstream = await sendOnce(accessToken);

    if (req.method === "GET" && isTransientGatewayResponse(upstream)) {
      await new Promise((resolve) => setTimeout(resolve, PROXY_WAKEUP_RETRY_DELAY_MS));
      upstream = await sendOnce(accessToken);
    }
  } catch (err) {
    return mapUpstreamFailureToProblem(err);
  }

  let rotatedTokens: RefreshTokenPayload | null = null;
  let shouldClearCookies = false;

  if (upstream.status === 401 && refreshToken) {
    rotatedTokens = await tryRefreshSession(portal, refreshToken);
    if (rotatedTokens) {
      try {
        upstream = await sendOnce(rotatedTokens.accessToken);
      } catch (err) {
        return mapUpstreamFailureToProblem(err);
      }
    } else {
      shouldClearCookies = true;
    }
  } else if (upstream.status === 401 && accessToken) {
    shouldClearCookies = true;
  }

  if (isTransientGatewayResponse(upstream)) {
    return buildProblemJsonResponse(
      503,
      "BACKEND_WAKEUP",
      "PaySplit backend is starting up. Please retry in a few seconds.",
      { "Retry-After": "5" }
    );
  }

  const res = await relayUpstreamResponse(upstream);
  if (rotatedTokens) {
    setPortalSessionCookies(res, portal, rotatedTokens);
  } else if (shouldClearCookies) {
    clearPortalSessionCookies(res, portal);
  }
  return res;
}

export const GET = handleProxy;
export const POST = handleProxy;
export const PUT = handleProxy;
export const PATCH = handleProxy;
export const DELETE = handleProxy;
