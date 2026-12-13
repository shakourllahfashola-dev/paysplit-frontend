import { NextRequest } from "next/server";
import { handleAuthLogoutProxy } from "@/server/bff/auth-route";

export async function POST(req: NextRequest) {
  return handleAuthLogoutProxy(req, "/api/v1/admin/auth/logout", "admin");
}
