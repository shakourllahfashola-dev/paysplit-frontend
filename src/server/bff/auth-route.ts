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
  fetchUpstream,
  getBackendBaseUrl,
  isTransientGatewayResponse,
  mapUpstreamFailureToProblem,
} from "@/server/bff/upstream";

interface UpstreamAuthSession {
  accessToken: string;
  refreshToken: string;
  accessExpiresInSeconds?: number;
  refreshExpiresInSeconds?: number;
  user: Record<string, unknown>;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function postUpstreamWithWakeup(
  upstreamPath: string,
  rawBody: string
): Promise<Response | NextResponse> {
  const url = `${getBackendBaseUrl()}${upstreamPath}`;
  const send = () =>
    fetchUpstream(
      url,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: rawBody,
      },
      BACKEND_TIMEOUT_MS
    );

  try {
    let res = await send();
    if (isTransientGatewayResponse(res)) {
      await delay(PROXY_WAKEUP_RETRY_DELAY_MS);
      res = await send();
    }
    return res;
  } catch (err) {
    return mapUpstreamFailureToProblem(err);
  }
}

async function relayNonSessionResponse(upstream: Response): Promise<NextResponse> {
  const headers = new Headers();
  const contentType = upstream.headers.get("content-type");
  if (contentType) headers.set("Content-Type", contentType);
  const body = await upstream.arrayBuffer();
  return new NextResponse(body, { status: upstream.status, headers });
}

export async function handleAuthSessionProxy(
  req: NextRequest,
  upstreamPath: string,
  portal: PortalKind
): Promise<NextResponse> {
  const rawBody = await req.text();
  const result = await postUpstreamWithWakeup(upstreamPath, rawBody);
  if (result instanceof NextResponse) {
    return result;
  }

  if (!result.ok) {
    return relayNonSessionResponse(result);
  }

  const payload = (await result.json()) as Partial<UpstreamAuthSession>;
  if (!payload.accessToken || !payload.refreshToken || !payload.user) {
    return NextResponse.json(
      {
        type: "about:blank",
        title: "Bad Gateway",
        status: 502,
        detail: "Authentication response did not include expected session tokens.",
        code: "INVALID_AUTH_UPSTREAM_PAYLOAD",
      },
      { status: 502, headers: { "Content-Type": "application/problem+json" } }
    );
  }

  const response = NextResponse.json({ user: payload.user }, { status: result.status });
  setPortalSessionCookies(response, portal, {
    accessToken: payload.accessToken,
    refreshToken: payload.refreshToken,
    accessExpiresInSeconds: payload.accessExpiresInSeconds,
    refreshExpiresInSeconds: payload.refreshExpiresInSeconds,
  });
  return response;
}

export async function handleAuthPassthroughProxy(
  req: NextRequest,
  upstreamPath: string
): Promise<NextResponse> {
  const rawBody = await req.text();
  const result = await postUpstreamWithWakeup(upstreamPath, rawBody);
  if (result instanceof NextResponse) {
    return result;
  }
  return relayNonSessionResponse(result);
}

export async function handleAuthLogoutProxy(
  req: NextRequest,
  upstreamPath: string,
  portal: PortalKind
): Promise<NextResponse> {
  const cookieNames = getCookieNames(portal);
  const refreshToken = req.cookies.get(cookieNames.refresh)?.value;

  if (refreshToken) {
    try {
      await fetchUpstream(
        `${getBackendBaseUrl()}${upstreamPath}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ refreshToken }),
        },
        8_000
      );
    } catch {
      // Clear local HttpOnly session cookies regardless of upstream revocation failure
    }
  }

  const response = NextResponse.json({ message: "Signed out successfully." }, { status: 200 });
  clearPortalSessionCookies(response, portal);
  return response;
}
