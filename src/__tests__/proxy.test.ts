import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "../proxy";

describe("Next.js portal guard proxy", () => {
  it("redirects unauthenticated customer access to /login with next param", () => {
    const req = new NextRequest("http://localhost:3000/wallets/123?tab=activity");
    const res = proxy(req);

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(
      "http://localhost:3000/login?next=%2Fwallets%2F123%3Ftab%3Dactivity"
    );
  });

  it("blocks customer cookies from entering /admin routes", () => {
    const req = new NextRequest("http://localhost:3000/admin/users", {
      headers: { cookie: "ps_session=customer-jwt" },
    });
    const res = proxy(req);

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(
      "http://localhost:3000/admin/login?next=%2Fadmin%2Fusers"
    );
  });

  it("allows admin access with ps_admin_session cookie", () => {
    const req = new NextRequest("http://localhost:3000/admin/users", {
      headers: { cookie: "ps_admin_session=admin-jwt" },
    });
    const res = proxy(req);

    expect(res.status).toBe(200);
  });
});
