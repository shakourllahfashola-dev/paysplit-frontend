"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CheckCircle2, Lock, Unlock, XCircle } from "lucide-react";
import { sileo } from "sileo";
import { formatMinorToCurrency } from "@/lib/money";
import {
  useAdminReviewKycMutation,
  useAdminUpdateUserStatusMutation,
  useAdminUserDetail,
} from "@/modules/api/admin";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/primitives/card";
import { EmptyStateCard, ErrorBanner, LoadingSkeleton } from "@/ui/primitives/state-feedback";
import { AdminShell } from "@/ui/shells/admin-shell";
import { PageHeader } from "@/ui/shells/page-header";

export default function AdminUserDetailPage() {
  const params = useParams<{ id: string }>();
  const userId = params.id;

  const { data: detail, isLoading, error, refetch } = useAdminUserDetail(userId);
  const reviewKyc = useAdminReviewKycMutation(userId);
  const updateStatus = useAdminUpdateUserStatusMutation(userId);
  const [rejectNote, setRejectNote] = React.useState("");

  const handleToggleStatus = async () => {
    if (!detail) return;
    const nextActive = !detail.user.active;
    try {
      await updateStatus.mutateAsync({
        active: nextActive,
        reason: nextActive ? "Admin reactivated customer account" : "Admin compliance hold",
      });
      sileo.info({
        title: nextActive ? "Account activated" : "Account suspended",
        description: `${detail.user.firstName} ${detail.user.lastName} status updated.`,
      });
    } catch (err) {
      sileo.error({
        title: "Status update failed",
        description: err instanceof Error ? err.message : "Could not update status.",
      });
    }
  };

  const handleReview = async (decision: "APPROVE" | "REJECT") => {
    if (!detail) return;
    if (decision === "REJECT" && rejectNote.trim().length < 5) {
      sileo.error({
        title: "Reason required",
        description: "Enter a rejection reason of at least 5 characters.",
      });
      return;
    }
    try {
      await reviewKyc.mutateAsync({ decision, reason: rejectNote.trim() });
      sileo.success({
        title: decision === "APPROVE" ? "KYC Approved" : "KYC Rejected",
        description: `${detail.user.firstName} ${detail.user.lastName} updated.`,
      });
    } catch (err) {
      sileo.error({
        title: "Review failed",
        description: err instanceof Error ? err.message : "Could not submit decision.",
      });
    }
  };

  return (
    <AdminShell>
      {isLoading ? (
        <LoadingSkeleton rows={4} label="Loading customer details" />
      ) : error ? (
        <ErrorBanner
          title="Could not load customer"
          message={error instanceof Error ? error.message : "User detail fetch failed."}
          onRetry={() => void refetch()}
        />
      ) : !detail ? (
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
      ) : (
        <>
          <PageHeader
            title={`${detail.user.firstName} ${detail.user.lastName}`}
            subtitle={detail.user.email}
            breadcrumbs={[
              { label: "Users", href: "/admin/users" },
              { label: `${detail.user.firstName} ${detail.user.lastName}` },
            ]}
            actions={
              <Button
                type="button"
                variant={detail.user.active ? "destructive" : "outline"}
                isLoading={updateStatus.isPending}
                onClick={() => void handleToggleStatus()}
              >
                {detail.user.active ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
                {detail.user.active ? "Suspend Account" : "Reactivate Account"}
              </Button>
            }
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Account &amp; Salary Summary</CardTitle>
                <Badge variant={detail.user.active ? "success" : "danger"}>
                  {detail.user.active ? "Active" : "Suspended"}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-2.5 text-xs">
                <p><span className="text-gray-700">Country:</span> <strong className="text-black">{detail.user.countryCode ?? "—"}</strong></p>
                <p><span className="text-gray-700">Salary Account Status:</span> <strong className="text-black">{detail.salaryAccount?.status ?? "NOT PROVISIONED"}</strong></p>
                <p><span className="text-gray-700">Salary Balance:</span> <strong className="tabular-money text-black">{formatMinorToCurrency(detail.salaryBalanceMinor)}</strong></p>
                <p><span className="text-gray-700">KYC Status:</span> <strong className="text-black">{detail.user.kycStatus}</strong></p>
                <p><span className="text-gray-700">Wallets / Beneficiaries:</span> <strong className="text-black">{detail.wallets.length} / {detail.beneficiaries.length}</strong></p>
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
                  placeholder="Optional note or required reason (min 5 chars) when rejecting KYC..."
                  className="min-h-20 w-full rounded-xl border border-input-border p-3 text-xs text-black focus:border-brand-500 focus:outline-none"
                />
                <div className="flex flex-wrap gap-2.5">
                  <Button
                    type="button"
                    variant="primary"
                    isLoading={reviewKyc.isPending}
                    onClick={() => void handleReview("APPROVE")}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Approve KYC
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    isLoading={reviewKyc.isPending}
                    onClick={() => void handleReview("REJECT")}
                  >
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                    Reject KYC
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </AdminShell>
  );
}
