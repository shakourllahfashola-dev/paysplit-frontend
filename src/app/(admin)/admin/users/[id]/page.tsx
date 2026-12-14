"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Coins, ShieldAlert, UserCheck, UserX } from "lucide-react";
import { sileo } from "sileo";
import { formatBpsToPercent, formatMinorToCurrency } from "@/lib/money";
import { SimulatePayInModal } from "@/modules/admin/simulate-payin-modal";
import {
  formatAdminDateTime,
  mapAdminKycBadge,
  mapAdminOperationBadge,
} from "@/modules/admin/utils";
import {
  useAdminReviewKycMutation,
  useAdminUpdateUserStatusMutation,
  useAdminUserDetail,
} from "@/modules/api/admin";
import { StatusBadge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  SurfaceFrame,
} from "@/ui/primitives/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/ui/primitives/dialog";
import { Input, Label } from "@/ui/primitives/input";
import { EmptyState, ErrorBanner, LoadingSkeleton } from "@/ui/primitives/state-feedback";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/ui/primitives/table";
import { AdminShell } from "@/ui/shells/admin-shell";
import { PageHeader } from "@/ui/shells/page-header";

function AdminUserDetailContent({ userId }: { userId: string }) {
  const detailQuery = useAdminUserDetail(userId);
  const statusMutation = useAdminUpdateUserStatusMutation(userId);
  const kycMutation = useAdminReviewKycMutation(userId);

  const [payInModalOpen, setPayInModalOpen] = React.useState(false);
  const [statusDialogOpen, setStatusDialogOpen] = React.useState(false);
  const [kycDialogDecision, setKycDialogDecision] = React.useState<"APPROVE" | "REJECT" | null>(
    null
  );
  const [actionReason, setActionReason] = React.useState("");

  if (detailQuery.isLoading) {
    return <LoadingSkeleton rows={6} label="Loading customer compliance details" />;
  }

  if (detailQuery.error || !detailQuery.data) {
    return (
      <ErrorBanner
        title="Unable to load customer details"
        message={
          detailQuery.error instanceof Error
            ? detailQuery.error.message
            : "Customer record not found"
        }
        onRetry={() => void detailQuery.refetch()}
      />
    );
  }

  const detail = detailQuery.data;
  const user = detail.user;
  const kycBadge = mapAdminKycBadge(user.kycStatus);
  const wallets = detail.wallets ?? [];
  const beneficiaries = detail.beneficiaries ?? [];
  const rules = detail.splitRules ?? [];
  const executions = detail.recentExecutions ?? [];

  const handleConfirmStatusToggle = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const nextActive = !user.active;
      await statusMutation.mutateAsync({
        active: nextActive,
        reason: actionReason.trim() || undefined,
      });
      setStatusDialogOpen(false);
      setActionReason("");
      sileo.success({
        title: nextActive ? "Customer reactivated" : "Customer suspended",
        description: nextActive
          ? "Customer account reactivated and audit log updated."
          : "Customer account suspended and all active sessions revoked.",
      });
    } catch (err) {
      sileo.error({
        title: "Action failed",
        description: err instanceof Error ? err.message : "Failed to update account status.",
      });
    }
  };

  const handleConfirmKycReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kycDialogDecision) return;
    if (kycDialogDecision === "REJECT" && actionReason.trim().length < 5) {
      sileo.error({
        title: "Rejection reason required",
        description: "Please enter a clear rejection reason (at least 5 characters).",
      });
      return;
    }
    try {
      await kycMutation.mutateAsync({
        decision: kycDialogDecision,
        reason: actionReason.trim() || undefined,
      });
      setKycDialogDecision(null);
      setActionReason("");
      sileo.success({
        title:
          kycDialogDecision === "APPROVE" ? "Customer KYC approved" : "Customer KYC rejected",
        description:
          kycDialogDecision === "APPROVE"
            ? "Virtual salary account provisioned."
            : "Notification sent to customer.",
      });
    } catch (err) {
      sileo.error({
        title: "Review failed",
        description: err instanceof Error ? err.message : "Failed to submit KYC review.",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm">
        <Link
          href="/admin/users"
          className="inline-flex items-center gap-1.5 font-medium text-brand-700 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Manage Users
        </Link>
      </div>

      <PageHeader
        title={`${user.firstName} ${user.lastName}`}
        subtitle={`${user.email} • ${user.countryCode ?? "NG"}`}
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            {detail.salaryAccount ? (
              <Button variant="primary" size="md" onClick={() => setPayInModalOpen(true)}>
                <Coins className="h-4 w-4" aria-hidden="true" />
                Simulate Salary Pay-In
              </Button>
            ) : null}

            <Button
              variant={user.active ? "destructive" : "brandOutline"}
              size="md"
              onClick={() => {
                setActionReason("");
                setStatusDialogOpen(true);
              }}
            >
              {user.active ? (
                <>
                  <UserX className="h-4 w-4" aria-hidden="true" />
                  Suspend Account
                </>
              ) : (
                <>
                  <UserCheck className="h-4 w-4" aria-hidden="true" />
                  Reactivate Account
                </>
              )}
            </Button>
          </div>
        }
      />

      <SurfaceFrame>
        <div className="grid gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle>Identity &amp; Compliance (KYC)</CardTitle>
                <div className="flex items-center gap-2">
                  <StatusBadge status={kycBadge.variant} label={kycBadge.label} />
                  <StatusBadge
                    status={user.active ? "active" : "failed"}
                    label={user.active ? "Active" : "Suspended"}
                  />
                </div>
              </div>
              <CardDescription>
                Sensitive identity values are masked by server policy and never exposed in raw form.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {detail.latestKyc ? (
                <dl className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-xs text-gray-700">Provider / Region</dt>
                    <dd className="font-medium text-black">
                      {detail.latestKyc.providerName} ({detail.latestKyc.regionCode})
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-gray-700">Document / ID Type</dt>
                    <dd className="font-medium text-black">
                      {detail.latestKyc.idType} • {detail.latestKyc.idMasked}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-gray-700">Liveness Check</dt>
                    <dd className="font-medium text-black">
                      {detail.latestKyc.livenessPassed ? "Passed" : "Pending / Failed"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-gray-700">Submitted</dt>
                    <dd className="font-medium text-black">
                      {formatAdminDateTime(detail.latestKyc.createdAt)}
                    </dd>
                  </div>
                  {detail.latestKyc.failureReason ? (
                    <div className="col-span-2 rounded-xl bg-danger-bg px-3 py-2 text-xs text-danger-text">
                      Failure reason: {detail.latestKyc.failureReason}
                    </div>
                  ) : null}
                </dl>
              ) : (
                <p className="text-sm text-gray-700">
                  Customer has not submitted an identity check yet.
                </p>
              )}

              <div className="flex flex-wrap gap-2 pt-2">
                <Button
                  variant="brandOutline"
                  size="sm"
                  onClick={() => {
                    setActionReason("");
                    setKycDialogDecision("APPROVE");
                  }}
                >
                  Approve KYC
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setActionReason("");
                    setKycDialogDecision("REJECT");
                  }}
                >
                  <ShieldAlert className="h-4 w-4 text-danger-text" aria-hidden="true" />
                  Reject KYC
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle>Salary Collection Account</CardTitle>
                {detail.salaryAccount ? (
                  <StatusBadge status="active" label={detail.salaryAccount.status} />
                ) : (
                  <StatusBadge status="pending" label="Not Provisioned" />
                )}
              </div>
              <CardDescription>
                Dedicated virtual account provisioned for confirmed employer deposits.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {detail.salaryAccount ? (
                <dl className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-xs text-gray-700">Bank / Account</dt>
                    <dd className="font-semibold text-black">
                      {detail.salaryAccount.bankName} • {detail.salaryAccount.accountNumber}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-gray-700">Current Ledger Balance</dt>
                    <dd className="tabular-money font-bold text-brand-700">
                      {formatMinorToCurrency(detail.salaryBalanceMinor ?? 0, {
                        currency: detail.salaryAccount.currencyCode ?? "NGN",
                      })}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-gray-700">Employer</dt>
                    <dd className="font-medium text-black">
                      {detail.salaryAccount.employerName ?? "Not specified"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-gray-700">Expected Monthly Pay</dt>
                    <dd className="tabular-money font-medium text-black">
                      {detail.salaryAccount.expectedSalaryMinor
                        ? `${formatMinorToCurrency(detail.salaryAccount.expectedSalaryMinor, {
                            showDecimals: false,
                          })} (Day ${detail.salaryAccount.expectedSalaryDay ?? "—"})`
                        : "Not configured"}
                    </dd>
                  </div>
                </dl>
              ) : (
                <p className="text-sm text-gray-700">
                  Virtual salary account is provisioned automatically once identity verification is
                  approved.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>
                Wallets ({wallets.length}) &amp; Beneficiaries ({beneficiaries.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {wallets.length === 0 && beneficiaries.length === 0 ? (
                <p className="text-sm text-gray-700">No destinations created yet.</p>
              ) : (
                <div className="space-y-3">
                  {wallets.map((w) => (
                    <div
                      key={w.id}
                      className="flex items-center justify-between rounded-xl border border-gray-100 bg-surface-subtle px-3.5 py-2.5 text-sm"
                    >
                      <div>
                        <p className="font-medium text-black">{w.name}</p>
                        <p className="text-xs text-gray-700">{w.category} Wallet</p>
                      </div>
                      <span className="tabular-money font-semibold text-black">
                        {formatMinorToCurrency(w.balanceMinor ?? 0)}
                      </span>
                    </div>
                  ))}
                  {beneficiaries.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between rounded-xl border border-gray-100 bg-white px-3.5 py-2.5 text-sm"
                    >
                      <div>
                        <p className="font-medium text-black">{b.accountName}</p>
                        <p className="text-xs text-gray-700">
                          {b.bankName} • {b.maskedAccountNumber}
                        </p>
                      </div>
                      <StatusBadge
                        status={b.status === "ACTIVE" ? "active" : "paused"}
                        label={b.status}
                      />
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Configured Split Rules ({rules.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {rules.length === 0 ? (
                <p className="text-sm text-gray-700">Customer has not created split rules yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {rules.map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between rounded-xl border border-gray-100 bg-white px-3.5 py-2.5 text-sm"
                    >
                      <div>
                        <p className="font-medium text-black">
                          P{r.priority} • {r.name}
                        </p>
                        <p className="text-xs text-gray-700">
                          {r.destinationType} •{" "}
                          {r.allocationType === "FIXED"
                            ? formatMinorToCurrency(r.fixedAmountMinor ?? 0)
                            : formatBpsToPercent(r.percentageBps ?? 0)}
                        </p>
                      </div>
                      <StatusBadge
                        status={r.status === "ACTIVE" ? "active" : "paused"}
                        label={r.status}
                      />
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="mt-5">
          <CardHeader>
            <CardTitle>Recent Split Executions ({executions.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {executions.length === 0 ? (
              <EmptyState
                title="No deposit or split activity yet"
                description="Use Simulate Salary Pay-In above to run a verified deposit and split test."
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Trigger</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Allocated</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {executions.map((ex) => {
                    const badge = mapAdminOperationBadge(ex.status);
                    return (
                      <TableRow key={ex.id}>
                        <TableCell>
                          <div className="font-medium text-black">{ex.triggerType}</div>
                          <div className="text-xs text-gray-700">
                            {formatAdminDateTime(ex.startedAt)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={badge.variant} label={badge.label} />
                        </TableCell>
                        <TableCell className="tabular-money text-right font-semibold text-black">
                          {formatMinorToCurrency(ex.totalAllocatedMinor ?? 0, {
                            currency: ex.currencyCode ?? "NGN",
                          })}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </SurfaceFrame>

      {detail.salaryAccount ? (
        <SimulatePayInModal
          open={payInModalOpen}
          onOpenChange={setPayInModalOpen}
          targetUserId={userId}
          targetUserName={`${user.firstName} ${user.lastName}`}
          defaultSenderName={detail.salaryAccount.employerName}
        />
      ) : null}

      <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {user.active ? "Suspend Customer Account" : "Reactivate Customer Account"}
            </DialogTitle>
            <DialogDescription>
              {user.active
                ? "Suspending immediately blocks login and revokes active customer sessions."
                : "Reactivating allows the customer to sign in again."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={(e) => void handleConfirmStatusToggle(e)} className="mt-4 space-y-4">
            <div>
              <Label htmlFor="status-reason">Audit Reason (optional)</Label>
              <Input
                id="status-reason"
                placeholder="e.g. Compliance review completed"
                value={actionReason}
                onChange={(e) => setActionReason(e.target.value)}
                className="mt-1.5"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setStatusDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant={user.active ? "destructive" : "primary"}
                isLoading={statusMutation.isPending}
              >
                {user.active ? "Confirm Suspension" : "Confirm Reactivation"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={kycDialogDecision !== null}
        onOpenChange={(open) => {
          if (!open) setKycDialogDecision(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {kycDialogDecision === "APPROVE"
                ? "Approve Customer Identity Verification"
                : "Reject Customer Identity Verification"}
            </DialogTitle>
            <DialogDescription>
              {kycDialogDecision === "APPROVE"
                ? "Approving KYC immediately provisions the customer's PaySplit Salary Account."
                : "Enter a clear reason shown to the customer so they can re-submit valid details."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={(e) => void handleConfirmKycReview(e)} className="mt-4 space-y-4">
            <div>
              <Label htmlFor="kyc-reason">
                {kycDialogDecision === "REJECT" ? "Rejection Reason (required)" : "Review Notes"}
              </Label>
              <Input
                id="kyc-reason"
                placeholder={
                  kycDialogDecision === "REJECT"
                    ? "e.g. Document mismatch on BVN record"
                    : "Manual compliance check passed"
                }
                value={actionReason}
                onChange={(e) => setActionReason(e.target.value)}
                className="mt-1.5"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setKycDialogDecision(null)}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant={kycDialogDecision === "REJECT" ? "destructive" : "primary"}
                isLoading={kycMutation.isPending}
              >
                {kycDialogDecision === "APPROVE" ? "Confirm Approval" : "Confirm Rejection"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function AdminUserDetailPage() {
  const params = useParams<{ id: string }>();
  const userId = params?.id ?? "";
  return <AdminShell>{() => <AdminUserDetailContent userId={userId} />}</AdminShell>;
}
