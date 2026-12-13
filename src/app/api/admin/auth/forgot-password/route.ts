import { NextRequest } from "next/server";
import { handleAuthPassthroughProxy } from "@/server/bff/auth-route";

export async function POST(req: NextRequest) {
  return handleAuthPassthroughProxy(req, "/api/v1/admin/auth/forgot-password");
}
