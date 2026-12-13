"use client";

import { useRouter } from "next/navigation";
import { Activity, LogOut } from "lucide-react";
import { sileo } from "sileo";
import { useFixtureStore } from "@/modules/preview/fixture-store";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/primitives/card";
import { AdminShell } from "@/ui/shells/admin-shell";
import { PageHeader } from "@/ui/shells/page-header";

export default function AdminSettingsPage() {
  const router = useRouter();
  const { auditLogs } = useFixtureStore();

  return (
    <AdminShell>
      <PageHeader
        title="Admin Settings & Audit Log"
        subtitle="Operations health checks, webhook processing status, and immutable administrative audit trail."
        actions={
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              sileo.info({ title: "Admin signed out" });
              router.push("/admin/login");
            }}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign Out
          </Button>
        }
      />

      <div id="operations" className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-brand-700" aria-hidden="true" />
              System Health
            </CardTitle>
            <Badge variant="success">Healthy</Badge>
          </CardHeader>
          <CardContent className="space-y-2 text-xs text-gray-700">
            <p>Go API Service: Connected via /api/proxy</p>
            <p>Paystack Webhook Verifier: HMAC-SHA512 Active</p>
            <p>Dojah KYC Router: Sandbox / Production Ready</p>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Operations Audit Trail</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-gray-100">
              {auditLogs.map((entry) => (
                <li key={entry.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-xs">
                  <div>
                    <p className="font-mono font-semibold text-black">{entry.action}</p>
                    <p className="text-[11px] text-gray-600">
                      {entry.actor} → {entry.target}
                    </p>
                  </div>
                  <span className="text-[11px] text-gray-500">
                    {new Date(entry.createdAt).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}
