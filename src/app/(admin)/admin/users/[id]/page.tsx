"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CheckCircle2, Lock, Unlock, XCircle } from "lucide-react";
import { sileo } from "sileo";
import { formatMinorToCurrency } from "@/lib/money";
import { useFixtureStore } from "@/modules/preview/fixture-store";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/primitives/card";
import { EmptyStateCard } from "@/ui/primitives/state-feedback";
import { AdminShell } from "@/ui/shells/admin-shell";
import { PageHeader } from "@/ui/shells/page-header";

export default function AdminUserDetailPage() {
  const params = useParams<{ id: string }>();
  const { adminUsers, decideUserKyc, toggleUserFreeze } = useFixtureStore();
  const target = adminUsers.find((u) => u.id === params.id);
  const [rejectNote, setRejectNote] = React.useState("");

  if (!target) {
    return (
      <AdminShell>
        <EmptyStateCard
          icon={<Lock className="h-5 w-5" aria-hidden="true" />}
          title="Customer not found"
          description="No customer matches this ID."
          action={
            <Button asChild>
              <Link href="/admin/users">Back to Users</Link>
            </Button>
          }
        />
      </AdminShell>
    );
  }

  return (
    <AdminShell>
      <PageHeader
        title={target.fullName}
        subtitle={target.email}
        breadcrumbs={[
          { label: "Users", href: "/admin/users" },
          { label: target.fullName },
        ]}
        actions={
          <Button
            type="button"
            variant={target.frozen ? "outline" : "destructive"}
            onClick={() => {
              toggleUserFreeze(target.id);
              sileo.info({
                title: target.frozen ? "Account unfrozen" : "Account frozen",
                description: `${target.fullName} status updated.`,
              });
            }}
          >
            {target.frozen ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
            {target.frozen ? "Unfreeze Account" : "Freeze Account"}
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Account &amp; Salary Summary</CardTitle>
            <Badge variant={target.frozen ? "danger" : "success"}>
              {target.frozen ? "Frozen" : "Active"}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            <p><span className="text-gray-600">Country:</span> <strong className="text-black">{target.countryCode}</strong></p>
            <p><span className="text-gray-600">Salary Account Status:</span> <strong className="text-black">{target.salaryAccountStatus}</strong></p>
            <p><span className="text-gray-600">Salary Balance:</span> <strong className="tabular-money text-black">{formatMinorToCurrency(target.salaryBalanceMinor)}</strong></p>
            <p><span className="text-gray-600">KYC Status:</span> <strong className="text-black">{target.kycStatus}</strong></p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>KYC Compliance Decision</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <textarea
              aria-label="Compliance review notes"
              value={rejectNote}
              onChange={(e) => setRejectNote(e.target.value)}
              placeholder="Optional note or required reason when rejecting KYC..."
              className="min-h-20 w-full rounded-xl border border-input-border p-3 text-xs text-black focus:border-brand-500 focus:outline-none"
            />
            <div className="flex flex-wrap gap-2.5">
              <Button
                type="button"
                variant="primary"
                onClick={() => {
                  decideUserKyc(target.id, "APPROVED");
                  sileo.success({
                    title: "KYC Approved",
                    description: `${target.fullName} approved and DVA active.`,
                  });
                }}
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Approve KYC
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={() => {
                  if (!rejectNote.trim()) {
                    sileo.error({
                      title: "Reason required",
                      description: "Enter a rejection note before rejecting KYC.",
                    });
                    return;
                  }
                  decideUserKyc(target.id, "REJECTED");
                  sileo.info({ title: "KYC Rejected" });
                }}
              >
                <XCircle className="h-4 w-4" aria-hidden="true" />
                Reject KYC
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}
