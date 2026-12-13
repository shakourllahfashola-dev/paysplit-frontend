import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { handleAuthLogoutProxy, handleAuthSessionProxy } from "@/server/bff/auth-route";

describe("BFF Auth Route Handlers", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("sets HttpOnly session cookies and strips raw tokens from customer login response", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          accessToken: "jwt-access-secret",
          refreshToken: "opaque-refresh-secret",
          accessExpiresInSeconds: 900,
          refreshExpiresInSeconds: 604800,
          user: {
            id: "usr-1",
            email: "adaeze@acme.ng",
            firstName: "Adaeze",
            role: "CUSTOMER",
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    const req = new NextRequest("http://localhost:3000/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: "adaeze@acme.ng", password: "Password123" }),
    });

    const res = await handleAuthSessionProxy(req, "/api/v1/auth/login", "customer");
    expect(res.status).toBe(200);

    const body = (await res.json()) as Record<string, unknown>;
    expect(body).toHaveProperty("user");
    expect(body).not.toHaveProperty("accessToken");
    expect(body).not.toHaveProperty("refreshToken");

    const setCookieHeader = res.headers.get("set-cookie") ?? "";
    expect(setCookieHeader).toContain("ps_session=jwt-access-secret");
    expect(setCookieHeader).toContain("ps_refresh=opaque-refresh-secret");
    expect(setCookieHeader.toLowerCase()).toContain("httponly");
  });

  it("sets isolated admin session cookies for admin portal login", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          accessToken: "admin-jwt",
          refreshToken: "admin-refresh",
          user: { id: "adm-1", email: "admin@paysplit.ng", role: "ADMIN" },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    const req = new NextRequest("http://localhost:3000/api/admin/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: "admin@paysplit.ng", password: "AdminPaySplit123!" }),
    });

    const res = await handleAuthSessionProxy(req, "/api/v1/admin/auth/login", "admin");
    expect(res.status).toBe(200);

    const setCookieHeader = res.headers.get("set-cookie") ?? "";
    expect(setCookieHeader).toContain("ps_admin_session=admin-jwt");
    expect(setCookieHeader).toContain("ps_admin_refresh=admin-refresh");
  });

  it("clears admin HttpOnly cookies on logout even if upstream revocation fails", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new Error("network down"));

    const req = new NextRequest("http://localhost:3000/api/admin/auth/logout", {
      method: "POST",
      headers: { cookie: "ps_admin_refresh=old-refresh-token" },
    });

    const res = await handleAuthLogoutProxy(req, "/api/v1/admin/auth/logout", "admin");
    expect(res.status).toBe(200);

    const setCookieHeader = res.headers.get("set-cookie") ?? "";
    expect(setCookieHeader).toContain("ps_admin_session=;");
    expect(setCookieHeader).toContain("ps_admin_refresh=;");
  });
});
