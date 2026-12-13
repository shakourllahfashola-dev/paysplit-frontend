import type { NextResponse } from "next/server";

export type PortalKind = "customer" | "admin";

export const CUSTOMER_ACCESS_COOKIE = "ps_session";
export const CUSTOMER_REFRESH_COOKIE = "ps_refresh";
export const ADMIN_ACCESS_COOKIE = "ps_admin_session";
export const ADMIN_REFRESH_COOKIE = "ps_admin_refresh";

export function getCookieNames(portal: PortalKind) {
  if (portal === "admin") {
    return {
      access: ADMIN_ACCESS_COOKIE,
      refresh: ADMIN_REFRESH_COOKIE,
    } as const;
  }
  return {
    access: CUSTOMER_ACCESS_COOKIE,
    refresh: CUSTOMER_REFRESH_COOKIE,
  } as const;
}

function baseCookieOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

export function setPortalSessionCookies(
  res: NextResponse,
  portal: PortalKind,
  tokens: {
    accessToken: string;
    refreshToken: string;
    accessExpiresInSeconds?: number;
    refreshExpiresInSeconds?: number;
  }
): void {
  const names = getCookieNames(portal);
  res.cookies.set(
    names.access,
    tokens.accessToken,
    baseCookieOptions(tokens.accessExpiresInSeconds ?? 15 * 60)
  );
  res.cookies.set(
    names.refresh,
    tokens.refreshToken,
    baseCookieOptions(tokens.refreshExpiresInSeconds ?? 7 * 24 * 60 * 60)
  );
}

export function clearPortalSessionCookies(res: NextResponse, portal: PortalKind): void {
  const names = getCookieNames(portal);
  res.cookies.set(names.access, "", baseCookieOptions(0));
  res.cookies.set(names.refresh, "", baseCookieOptions(0));
}
