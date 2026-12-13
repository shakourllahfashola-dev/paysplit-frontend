"use client";

import Link from "next/link";
import { Coins, ShieldCheck, Users } from "lucide-react";
import { formatMinorToCurrency } from "@/lib/money";
import { useAdminOverview } from "@/modules/api/admin";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/primitives/card";
import { ErrorBanner, LoadingSkeleton } from "@/ui/primitives/state-feedback";
import { AdminShell } from "@/ui/shells/admin-shell";
import { PageHeader } from "@/ui/shells/page-header";

export default function AdminOverviewPage() {
  const { data: overview, isLoading, error, refetch } = useAdminOverview();

  const pendingKyc = (overview?.recentUsers ?? []).filter(
    (u) => u.kycStatus === "PENDING_REVIEW" || u.kycStatus === "ACTION_REQUIRED"
  );

  return (
    <AdminShell>
      <PageHeader
        title="Admin Operations Overview"
        subtitle="Monitor KYC reviews, virtual salary accounts, ledger health, and sandbox pay-in triggers."
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="outline" asChild>
              <Link href="/admin/users">
                <Users className="h-4 w-4" aria-hidden="true" />
                Manage Users
              </Link>
            </Button>
            <Button variant="primary" asChild>
              <Link href="/admin/pay-in">
                <Coins className="h-4 w-4" aria-hidden="true" />
                Execute Test Pay-In
              </Link>
            </Button>
          </div>
        }
      />

      {isLoading ? (
        <LoadingSkeleton rows={4} label="Loading admin operations overview" />
      ) : error || !overview ? (
        <ErrorBanner
          title="Could not load admin overview"
          message={error instanceof Error ? error.message : "Failed to fetch overview metrics."}
          onRetry={() => void refetch()}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="border-brand-100 bg-kpi-gradient">
              <CardContent className="pt-5">
                <p className="text-xs font-medium text-gray-700">Total Salary Paid</p>
                <p className="tabular-money mt-2 text-2xl font-bold text-black">
                  {formatMinorToCurrency(overview.totalSalaryPaidMinor)}
                </p>
                <p className="mt-1 text-[11px] text-gray-700">{overview.totalUsers} registered customer(s)</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-5">
                <p className="text-xs font-medium text-gray-700">Pending KYC Reviews</p>
                <p className="tabular-money mt-2 text-2xl font-bold text-warning-text">
                  {overview.pendingVerificationUsers}
                </p>
                <p className="mt-1 text-[11px] text-gray-700">{overview.verifiedUsers} KYC approved</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-5">
                <p className="text-xs font-medium text-gray-700">Failed Payouts</p>
                <p className="tabular-money mt-2 text-2xl font-bold text-danger-text">
                  {overview.failedTransfersCount}
                </p>
                <p className="mt-1 text-[11px] text-gray-700">
                  {overview.pendingTransfersCount} transfer(s) in flight
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-5">
                <p className="text-xs font-medium text-gray-700">Total Volume Processed</p>
                <p className="tabular-money mt-2 text-2xl font-bold text-black">
                  {formatMinorToCurrency(overview.totalVolumeProcessedMinor)}
                </p>
                <p className="mt-1 text-[11px] text-gray-700">
                  {overview.failedWebhooksCount} failed webhook(s)
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="mt-6">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-brand-700" aria-hidden="true" />
                Recent KYC Review Queue
              </CardTitle>
              <Link href="/admin/users" className="text-xs font-semibold text-brand-700 hover:underline">
                View all users
              </Link>
            </CardHeader>
            <CardContent>
              {pendingKyc.length === 0 ? (
                <p className="py-6 text-center text-xs text-gray-700">All recent customer KYC reviews are clear.</p>
              ) : (
                <ul className="divide-y divide-gray-100">
                  {pendingKyc.map((u) => (
                    <li key={u.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                      <div>
                        <p className="font-semibold text-black">
                          {u.firstName} {u.lastName}
                        </p>
                        <p className="text-gray-700">
                          {u.email} • {u.countryCode ?? "—"}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant="warning">{u.kycStatus.replaceAll("_", " ")}</Badge>
                        <Button size="sm" variant="outline" asChild>
                          <Link href={`/admin/users/${u.id}`}>Review</Link>
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </AdminShell>
  );
}
