"use client";

import * as React from "react";
import {
  ArrowLeft,
  Check,
  Copy,
  Eye,
  EyeOff,
  Landmark,
  Receipt,
  RefreshCw,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { sileo } from "sileo";
import { ApiError } from "@/lib/api/problem";
import { formatBpsToPercent, formatMinorToCurrency } from "@/lib/money";
import {
  useBeneficiaryDetail,
  useBeneficiaryTransfers,
  useDeleteBeneficiaryMutation,
} from "@/modules/api/destinations";
import { useOnboardingStatus } from "@/modules/api/onboarding";
import { useSplitRulesOverview } from "@/modules/api/splits";
import type { UserProfileView } from "@/modules/contracts/types";
import { KycLockedState } from "@/modules/destinations/kyc-locked-state";
import {
  mapTransactionStatusToBadge,
  TransactionReceiptModal,
} from "@/modules/transactions/transaction-receipt-modal";
import { StatusBadge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Card, CardContent, CardHeader, CardTitle, KpiCard, SurfaceFrame } from "@/ui/primitives/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/ui/primitives/dialog";
import { EmptyState, ErrorBanner, LoadingSkeleton } from "@/ui/primitives/state-feedback";
import {
  ResponsiveDataView,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/ui/primitives/table";
import { CustomerShell } from "@/ui/shells/customer-shell";
import { PageHeader } from "@/ui/shells/page-header";

function formatPayoutDateTime(iso?: string): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return `${date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })} | ${date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
}

function BeneficiaryDetailContent({ user }: { user: UserProfileView }) {
  const params = useParams<{ id: string }>();
  const beneficiaryId = params.id ?? "";
  const router = useRouter();
  const onboardingQuery = useOnboardingStatus();

  const [revealed, setRevealed] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [selectedTxId, setSelectedTxId] = React.useState<string | null>(null);

  const onboarding = onboardingQuery.data;
  const kycStatus = onboarding?.kycStatus ?? user.kycStatus;
  const destinationsUnlocked =
    kycStatus === "APPROVED" &&
    (onboarding ? Boolean(onboarding.salaryAccountProvisioned) : true);

  const detailQuery = useBeneficiaryDetail(beneficiaryId);
  const rulesQuery = useSplitRulesOverview();
  const transfersQuery = useBeneficiaryTransfers(beneficiaryId);
  const deleteBeneficiary = useDeleteBeneficiaryMutation();

  const beneficiary = detailQuery.data;
  const transfers = Array.isArray(transfersQuery.data) ? transfersQuery.data : [];

  const linkedRules = (rulesQuery.data?.rules ?? []).filter(
    (rule) => rule.destinationType === "BENEFICIARY" && rule.destinationId === beneficiaryId
  );
  const primaryLinkedRule =
    linkedRules.find((rule) => rule.status === "ACTIVE") ?? linkedRules[0] ?? null;

  const totalAllocatedMinor =
    beneficiary?.totalAllocatedMinor ??
    transfers
      .filter((tx) => tx.status !== "FAILED" && tx.status !== "REVERSED")
      .reduce((sum, tx) => sum + (tx.amountMinor ?? 0), 0);

  const displayedAccountNumber = revealed
    ? (beneficiary?.accountNumber ?? beneficiary?.maskedAccountNumber ?? "—")
    : (beneficiary?.maskedAccountNumber ?? "—");

  const handleCopyAccount = async () => {
    const raw = beneficiary?.accountNumber;
    if (!raw) return;
    try {
      await navigator.clipboard.writeText(raw);
      setCopied(true);
      sileo.success({
        title: "Account number copied",
        description: "Beneficiary account number copied to clipboard.",
      });
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      sileo.error({
        title: "Clipboard unavailable",
        description: "Could not copy account number automatically.",
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!beneficiary?.id) return;
    try {
      await deleteBeneficiary.mutateAsync(beneficiary.id);
      sileo.success({
        title: "Beneficiary removed",
        description: `${beneficiary.accountName || beneficiary.name} has been removed.`,
      });
      setDeleteOpen(false);
      router.push("/beneficiaries");
    } catch (err) {
      sileo.error({
        title: "Could not remove beneficiary",
        description: err instanceof Error ? err.message : "Unable to remove beneficiary.",
      });
    }
  };

  return (
    <>
      <PageHeader
        title="Destinations"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Destinations", href: "/beneficiaries" },
          { label: beneficiary?.accountName ?? beneficiary?.name ?? "Beneficiary" },
        ]}
      />

      {onboardingQuery.isLoading ? (
        <LoadingSkeleton rows={5} label="Loading beneficiary details" />
      ) : !destinationsUnlocked ? (
        <KycLockedState
          kycStatus={kycStatus}
          salaryProvisioned={onboarding?.salaryAccountProvisioned}
        />
      ) : detailQuery.isLoading ? (
        <LoadingSkeleton rows={5} label="Loading beneficiary details" />
      ) : detailQuery.isError || !beneficiary ? (
        <ErrorBanner
          message={
            detailQuery.error instanceof ApiError
              ? detailQuery.error.message
              : "Beneficiary could not be found."
          }
          onRetry={() => void detailQuery.refetch()}
        />
      ) : (
        <SurfaceFrame className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/beneficiaries"
                className="inline-flex items-center gap-2 text-lg font-semibold text-black hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-brand-600"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                {beneficiary.accountName || beneficiary.name}
              </Link>
              <StatusBadge
                status={beneficiary.status === "INACTIVE" ? "paused" : "active"}
                label={beneficiary.status === "INACTIVE" ? "Paused" : "Active"}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 className="h-4 w-4 text-danger-text" aria-hidden="true" />
                Delete
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-4">
              <KpiCard
                label="Total Allocated"
                value={formatMinorToCurrency(totalAllocatedMinor)}
                footer="Cumulative salary split"
              />

              <div>
                <h2 className="mb-2 text-sm font-semibold text-black">Linked Rule</h2>
                <Card>
                  <CardContent className="space-y-3 p-4">
                    {rulesQuery.isLoading ? (
                      <LoadingSkeleton rows={1} label="Loading linked rule" />
                    ) : primaryLinkedRule ? (
                      <>
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs text-gray-700">{primaryLinkedRule.name}</p>
                            <StatusBadge
                              status={primaryLinkedRule.status === "PAUSED" ? "paused" : "active"}
                              label={primaryLinkedRule.status === "PAUSED" ? "Paused" : "Active"}
                            />
                          </div>
                          <p className="tabular-money mt-1 text-base font-semibold text-black">
                            {primaryLinkedRule.allocationType === "PERCENTAGE"
                              ? `${formatBpsToPercent(primaryLinkedRule.percentageBps ?? 0)} of Salary`
                              : `${formatMinorToCurrency(primaryLinkedRule.fixedAmountMinor ?? 0, {
                                  currency: primaryLinkedRule.currencyCode,
                                })} fixed per cycle`}
                          </p>
                          {primaryLinkedRule.allocationType === "PERCENTAGE" &&
                          primaryLinkedRule.projectedAmountMinor != null ? (
                            <p className="tabular-money mt-0.5 text-xs text-gray-700">
                              Projected:{" "}
                              {formatMinorToCurrency(primaryLinkedRule.projectedAmountMinor, {
                                currency: primaryLinkedRule.currencyCode,
                              })}{" "}
                              per cycle
                            </p>
                          ) : null}
                          {linkedRules.length > 1 ? (
                            <p className="mt-1 text-xs text-gray-700">
                              +{linkedRules.length - 1} more rule
                              {linkedRules.length - 1 === 1 ? "" : "s"} linked
                            </p>
                          ) : null}
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="w-full text-brand-700"
                          asChild
                        >
                          <Link href="/split-rules">
                            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                            Reconfigure Rule
                          </Link>
                        </Button>
                      </>
                    ) : (
                      <>
                        <div>
                          <p className="text-xs text-gray-700">Allocation Method &amp; Value</p>
                          <p className="mt-1 text-base font-semibold text-black">
                            No active split rule linked yet
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="w-full text-brand-700"
                          asChild
                        >
                          <Link href="/split-rules">
                            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                            Configure Rule
                          </Link>
                        </Button>
                      </>
                    )}
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardContent className="space-y-4 p-5">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-700">Account Number:</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-label={revealed ? "Hide account number" : "Reveal account number"}
                          onClick={() => setRevealed((prev) => !prev)}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-gray-700 hover:bg-gray-50 hover:text-black focus-visible:outline-2 focus-visible:outline-brand-600"
                        >
                          {revealed ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                        {beneficiary.accountNumber ? (
                          <button
                            type="button"
                            aria-label="Copy account number"
                            onClick={() => void handleCopyAccount()}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-gray-700 hover:bg-gray-50 hover:text-black focus-visible:outline-2 focus-visible:outline-brand-600"
                          >
                            {copied ? (
                              <Check className="h-4 w-4 text-success-text" aria-hidden="true" />
                            ) : (
                              <Copy className="h-4 w-4" aria-hidden="true" />
                            )}
                          </button>
                        ) : null}
                      </div>
                    </div>
                    <p
                      data-testid="beneficiary-account-number"
                      className="tabular-money mt-1 font-mono text-2xl font-bold text-black"
                    >
                      {displayedAccountNumber}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-700">Account Name:</p>
                    <p className="mt-0.5 text-sm font-medium text-black">
                      {beneficiary.accountName}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-700">Bank Name:</p>
                    <p className="mt-0.5 text-sm font-medium text-black">
                      {beneficiary.bankName}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-700">Category</p>
                    <p className="mt-0.5 text-sm font-medium text-black">
                      {beneficiary.category}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-700">Narration:</p>
                    <p className="mt-0.5 text-sm font-medium text-black">
                      {beneficiary.narration || "No payment narration configured"}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-8">
              <Card className="h-full">
                <CardHeader>
                  <CardTitle>Transfer History</CardTitle>
                </CardHeader>
                <CardContent>
                  {transfersQuery.isLoading ? (
                    <LoadingSkeleton rows={4} label="Loading transfer history" />
                  ) : transfersQuery.isError ? (
                    <ErrorBanner
                      message={
                        transfersQuery.error instanceof ApiError
                          ? transfersQuery.error.message
                          : "Unable to load transfer history."
                      }
                      onRetry={() => void transfersQuery.refetch()}
                    />
                  ) : transfers.length === 0 ? (
                    <EmptyState
                      icon={<Landmark className="h-5 w-5" aria-hidden="true" />}
                      title="No external payouts yet"
                      description="External Paystack transfer records for this recipient will appear here automatically once a linked salary split executes."
                    />
                  ) : (
                    <ResponsiveDataView
                      desktopTable={
                        <Table>
                          <TableHeader>
                            <TableRow className="hover:bg-transparent">
                              <TableHead>Reference</TableHead>
                              <TableHead>Date</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead className="text-right">Amount</TableHead>
                              <TableHead className="text-right">Receipt</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {transfers.map((tx) => {
                              const badge = mapTransactionStatusToBadge(tx.status);
                              return (
                                <TableRow key={tx.id}>
                                  <TableCell className="font-mono text-xs text-gray-850">
                                    {tx.referenceCode}
                                  </TableCell>
                                  <TableCell className="text-gray-700">
                                    {formatPayoutDateTime(tx.createdAt)}
                                  </TableCell>
                                  <TableCell>
                                    <StatusBadge status={badge} label={tx.status ?? "Pending"} />
                                  </TableCell>
                                  <TableCell className="tabular-money text-right font-semibold text-black">
                                    {formatMinorToCurrency(tx.amountMinor ?? 0, {
                                      currency: tx.currencyCode ?? "NGN",
                                    })}
                                  </TableCell>
                                  <TableCell className="text-right">
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="sm"
                                      aria-label={`View receipt for ${tx.referenceCode}`}
                                      onClick={() => setSelectedTxId(tx.id ?? null)}
                                    >
                                      <Receipt className="h-4 w-4" aria-hidden="true" />
                                    </Button>
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      }
                      mobileCards={
                        <div className="space-y-3">
                          {transfers.map((tx) => {
                            const badge = mapTransactionStatusToBadge(tx.status);
                            return (
                              <div
                                key={tx.id}
                                className="rounded-xl border border-gray-100 bg-surface-subtle p-4"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <p className="font-mono text-xs font-medium text-black">
                                      {tx.referenceCode}
                                    </p>
                                    <p className="mt-0.5 text-xs text-gray-700">
                                      {formatPayoutDateTime(tx.createdAt)}
                                    </p>
                                  </div>
                                  <span className="tabular-money text-sm font-semibold text-black">
                                    {formatMinorToCurrency(tx.amountMinor ?? 0, {
                                      currency: tx.currencyCode ?? "NGN",
                                    })}
                                  </span>
                                </div>
                                <div className="mt-3 flex items-center justify-between">
                                  <StatusBadge status={badge} label={tx.status ?? "Pending"} />
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setSelectedTxId(tx.id ?? null)}
                                  >
                                    <Receipt className="h-4 w-4" aria-hidden="true" />
                                    Receipt
                                  </Button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      }
                    />
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </SurfaceFrame>
      )}

      {beneficiary ? (
        <>
          <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            <DialogContent className="max-w-[440px]">
              <DialogHeader>
                <DialogTitle>Remove {beneficiary.accountName || beneficiary.name}?</DialogTitle>
                <DialogDescription>
                  Removing this beneficiary prevents future split payouts to {beneficiary.bankName} (
                  {beneficiary.maskedAccountNumber}).
                </DialogDescription>
              </DialogHeader>
              <DialogFooter className="mt-5 sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={() => setDeleteOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="md"
                  isLoading={deleteBeneficiary.isPending}
                  onClick={() => void handleConfirmDelete()}
                >
                  Confirm Remove
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <TransactionReceiptModal
            transactionId={selectedTxId}
            open={Boolean(selectedTxId)}
            onClose={() => setSelectedTxId(null)}
          />
        </>
      ) : null}
    </>
  );
}

export default function BeneficiaryDetailPage() {
  return <CustomerShell>{(user) => <BeneficiaryDetailContent user={user} />}</CustomerShell>;
}
