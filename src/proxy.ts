import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_ACCESS_COOKIE,
  ADMIN_REFRESH_COOKIE,
  CUSTOMER_ACCESS_COOKIE,
  CUSTOMER_REFRESH_COOKIE,
} from "@/server/bff/cookies";

const CUSTOMER_PROTECTED_PREFIXES = [
  "/dashboard",
  "/wallets",
  "/beneficiaries",
  "/split-rules",
  "/split-history",
  "/transactions",
  "/settings",
  "/onboarding",
];

const ADMIN_PUBLIC_ROUTES = new Set([
  "/admin/login",
  "/admin/forgot-password",
  "/admin/reset-password",
]);

function hasCustomerSession(req: NextRequest): boolean {
  return Boolean(
    req.cookies.get(CUSTOMER_ACCESS_COOKIE)?.value ||
      req.cookies.get(CUSTOMER_REFRESH_COOKIE)?.value
  );
}

function hasAdminSession(req: NextRequest): boolean {
  return Boolean(
    req.cookies.get(ADMIN_ACCESS_COOKIE)?.value ||
      req.cookies.get(ADMIN_REFRESH_COOKIE)?.value
  );
}

export function proxy(request: NextRequest): NextResponse {
  const { pathname, search } = request.nextUrl;

  // Admin portal isolation
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (ADMIN_PUBLIC_ROUTES.has(pathname)) {
      if (hasAdminSession(request) && pathname === "/admin/login") {
        return NextResponse.redirect(new URL("/admin", request.url));
      }
      return NextResponse.next();
    }

    if (!hasAdminSession(request)) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("next", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // Customer protected portals
  const isProtectedCustomer = CUSTOMER_PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  if (isProtectedCustomer && !hasCustomerSession(request)) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  // Convenience redirect for returning signed-in customers
  if ((pathname === "/" || pathname === "/login") && hasCustomerSession(request)) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|images|icon.svg).*)"],
};
