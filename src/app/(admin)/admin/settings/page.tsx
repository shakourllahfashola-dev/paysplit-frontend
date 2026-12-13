"use client";

import { useRouter } from "next/navigation";
import { Activity, LogOut } from "lucide-react";
import { sileo } from "sileo";
import { useAdminAuditLogs, useAdminSystemStatus } from "@/modules/api/admin";
import { useAdminLogoutMutation } from "@/modules/api/auth";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/primitives/card";
import { LoadingSkeleton } from "@/ui/primitives/state-feedback";
import { AdminShell } from "@/ui/shells/admin-shell";
import { PageHeader } from "@/ui/shells/page-header";

export default function AdminSettingsPage() {
  const router = useRouter();
  const logoutMutation = useAdminLogoutMutation();
  const { data: systemStatus, isLoading: statusLoading } = useAdminSystemStatus();
  const { data: auditData, isLoading: auditLoading } = useAdminAuditLogs(0, 15);
  const auditLogs = auditData?.items ?? [];

  const handleSignOut = async () => {
    await logoutMutation.mutateAsync();
    sileo.info({ title: "Admin signed out" });
    router.push("/admin/login");
  };

  return (
    <AdminShell>
      <PageHeader
        title="Admin Settings & Audit Log"
        subtitle="Operations health checks, webhook processing status, and immutable administrative audit trail."
        actions={
          <Button
            type="button"
            variant="outline"
            isLoading={logoutMutation.isPending}
            onClick={() => void handleSignOut()}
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
            {statusLoading || !systemStatus ? (
              <LoadingSkeleton rows={2} label="Loading system status" />
            ) : (
              <>
                <p>Paystack Configured: {systemStatus.paystackConfigured ? "Yes" : "Sandbox Fallback"}</p>
                <p>Dojah KYC Configured: {systemStatus.dojahConfigured ? "Yes" : "Sandbox Fallback"}</p>
                <p>
                  Email Provider: {systemStatus.emailProvider} ({systemStatus.emailConfigured ? "Configured" : "Dev Log"})
                </p>
                <p>
                  Webhooks: {systemStatus.totalWebhooksCount} total ({systemStatus.failedWebhooksCount} failed)
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Operations Audit Trail</CardTitle>
          </CardHeader>
          <CardContent>
            {auditLoading ? (
              <LoadingSkeleton rows={3} label="Loading audit log entries" />
            ) : auditLogs.length === 0 ? (
              <p className="py-6 text-center text-xs text-gray-600">No audit entries recorded yet.</p>
            ) : (
              <ul className="divide-y divide-gray-100">
                {auditLogs.map((entry) => (
                  <li key={entry.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-xs">
                    <div>
                      <p className="font-mono font-semibold text-black">{entry.action}</p>
                      <p className="text-[11px] text-gray-600">
                        {entry.actorRole} • {entry.entityType} ({entry.entityId})
                      </p>
                    </div>
                    <span className="text-[11px] text-gray-500">
                      {new Date(entry.createdAt).toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}
