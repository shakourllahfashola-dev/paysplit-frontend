import { NextRequest } from "next/server";
import { handleAuthSessionProxy } from "@/server/bff/auth-route";

export async function POST(req: NextRequest) {
  return handleAuthSessionProxy(req, "/api/v1/auth/verify-email", "customer");
}
