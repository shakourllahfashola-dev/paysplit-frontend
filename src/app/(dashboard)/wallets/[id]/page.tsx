"use client";

import * as React from "react";
import { ArrowLeft, ArrowRightLeft, Pencil, RefreshCw, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { sileo } from "sileo";
import { ApiError } from "@/lib/api/problem";
import { formatBpsToPercent, formatMinorToCurrency } from "@/lib/money";
import {
  useDeleteWalletMutation,
  useWalletActivity,
  useWalletDetail,
} from "@/modules/api/destinations";
import { useOnboardingStatus } from "@/modules/api/onboarding";
import { useSplitRulesOverview } from "@/modules/api/splits";
import type { UserProfileView, WalletActivityItemView } from "@/modules/contracts/types";
import { KycLockedState } from "@/modules/destinations/kyc-locked-state";
import { MoveToSalaryModal } from "@/modules/destinations/move-to-salary-modal";
import { WalletFormModal } from "@/modules/destinations/wallet-form-modal";
import { CategoryBadge, StatusBadge } from "@/ui/primitives/badge";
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
import { SearchInput } from "@/ui/primitives/input";
import { PaginationBar } from "@/ui/primitives/pagination-bar";
import { ErrorBanner, LoadingSkeleton } from "@/ui/primitives/state-feedback";
import {
  ResponsiveDataView,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/ui/primitives/table";
import { SegmentedTabs } from "@/ui/primitives/tabs";
import { CustomerShell } from "@/ui/shells/customer-shell";
import { PageHeader } from "@/ui/shells/page-header";

function formatActivityDateTime(iso?: string): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  const datePart = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const timePart = date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${datePart} | ${timePart}`;
}

function WalletDetailContent({ user }: { user: UserProfileView }) {
  const params = useParams<{ id: string }>();
  const walletId = params.id ?? "";
  const router = useRouter();
  const onboardingQuery = useOnboardingStatus();

  const [editOpen, setEditOpen] = React.useState(false);
  const [moveOpen, setMoveOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [activitySearch, setActivitySearch] = React.useState("");
  const [directionFilter, setDirectionFilter] = React.useState<"ALL" | "IN" | "OUT">("ALL");
  const [page, setPage] = React.useState(0);

  const onboarding = onboardingQuery.data;
  const kycStatus = onboarding?.kycStatus ?? user.kycStatus;
  const destinationsUnlocked =
    kycStatus === "APPROVED" &&
    (onboarding ? Boolean(onboarding.salaryAccountProvisioned) : true);

  const detailQuery = useWalletDetail(walletId);
  const rulesQuery = useSplitRulesOverview();
  const activityQuery = useWalletActivity(walletId, {
    direction: directionFilter,
    search: activitySearch,
    page,
    size: 10,
  });
  const deleteWallet = useDeleteWalletMutation();

  const wallet = detailQuery.data;
  const activity = activityQuery.data;
  const activityItems: WalletActivityItemView[] = activity?.items ?? [];

  const linkedRules = (rulesQuery.data?.rules ?? []).filter(
    (rule) => rule.destinationType === "WALLET" && rule.destinationId === walletId
  );
  const primaryLinkedRule =
    linkedRules.find((rule) => rule.status === "ACTIVE") ?? linkedRules[0] ?? null;

  const handleConfirmDelete = async () => {
    if (!wallet?.id) return;
    try {
      await deleteWallet.mutateAsync(wallet.id);
      sileo.success({
        title: "Wallet deleted",
        description: `${wallet.name} has been archived.`,
      });
      setDeleteOpen(false);
      router.push("/wallets");
    } catch (err) {
      sileo.error({
        title: "Could not delete wallet",
        description: err instanceof Error ? err.message : "Unable to delete wallet.",
      });
    }
  };

  return (
    <>
      <PageHeader
        title="Destinations"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Destinations", href: "/wallets" },
          { label: wallet?.name ?? "Wallet" },
        ]}
      />

      {onboardingQuery.isLoading ? (
        <LoadingSkeleton rows={5} label="Loading wallet details" />
      ) : !destinationsUnlocked ? (
        <KycLockedState
          kycStatus={kycStatus}
          salaryProvisioned={onboarding?.salaryAccountProvisioned}
        />
      ) : detailQuery.isLoading ? (
        <LoadingSkeleton rows={5} label="Loading wallet details" />
      ) : detailQuery.isError || !wallet ? (
        <ErrorBanner
          message={
            detailQuery.error instanceof ApiError
              ? detailQuery.error.message
              : "Wallet could not be found."
          }
          onRetry={() => void detailQuery.refetch()}
        />
      ) : (
        <SurfaceFrame className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/wallets"
              className="inline-flex items-center gap-2 text-lg font-semibold text-black hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-brand-600"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {wallet.name}
            </Link>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button type="button" variant="ghost" size="md" onClick={() => setEditOpen(true)}>
                <Pencil className="h-4 w-4" aria-hidden="true" />
                Edit Wallet
              </Button>
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 className="h-4 w-4 text-danger-text" aria-hidden="true" />
                Delete
              </Button>
              <Button type="button" variant="primary" size="md" onClick={() => setMoveOpen(true)}>
                <ArrowRightLeft className="h-4 w-4" aria-hidden="true" />
                Move
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label="Available Balance"
              value={formatMinorToCurrency(wallet.balanceMinor ?? 0, {
                currency: wallet.currencyCode,
              })}
              footer="Available in wallet"
            />
            <KpiCard
              label="Total Allocated"
              value={formatMinorToCurrency(wallet.totalAllocatedMinor ?? 0, {
                currency: wallet.currencyCode,
              })}
              footer="Cumulative salary split"
            />
            <KpiCard
              label="Total Moved back"
              value={formatMinorToCurrency(wallet.totalMovedBackMinor ?? 0, {
                currency: wallet.currencyCode,
              })}
              footer="Transferred to main salary"
            />

            <div className="bg-kpi-gradient flex flex-col justify-between rounded-2xl border border-brand-100/70 p-5">
              <span className="text-xs font-medium text-gray-700">Goal Progress Target</span>
              {wallet.targetAmountMinor ? (
                <div className="mt-4">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="text-gray-700">
                      Target:{" "}
                      {formatMinorToCurrency(wallet.targetAmountMinor, {
                        currency: wallet.currencyCode,
                      })}
                    </span>
                    <span className="font-semibold text-black">
                      {wallet.progressPercent ?? 0}%
                    </span>
                  </div>
                  <div className="relative h-4 w-full rounded-full bg-gray-150">
                    <div
                      className="striped-progress relative h-4 rounded-full transition-all"
                      style={{
                        width: `${Math.max(10, Math.min(wallet.progressPercent ?? 0, 100))}%`,
                      }}
                    >
                      <span
                        aria-hidden="true"
                        className="absolute top-1/2 -right-2 h-6 w-6 -translate-y-1/2 rounded-full border-2 border-white bg-gradient-to-br from-gray-100 to-gray-500 shadow"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-4">
                  <p className="text-base font-semibold text-black">No Target</p>
                  <p className="mt-1 text-xs text-gray-700">Optional target not configured</p>
                </div>
              )}
            </div>
          </div>

          <div>
            <h2 className="mb-2.5 text-sm font-semibold text-black">Linked Rule</h2>
            <Card>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
                {rulesQuery.isLoading ? (
                  <div className="w-full">
                    <LoadingSkeleton rows={1} label="Loading linked rule" />
                  </div>
                ) : primaryLinkedRule ? (
                  <>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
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
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                      {linkedRules.length > 1 ? (
                        <span className="text-xs text-gray-700">
                          +{linkedRules.length - 1} more rule
                          {linkedRules.length - 1 === 1 ? "" : "s"} linked
                        </span>
                      ) : null}
                      <Button type="button" variant="outline" size="sm" asChild>
                        <Link href="/split-rules">
                          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                          Reconfigure Rule
                        </Link>
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <p className="text-xs text-gray-700">Allocation Method/Value</p>
                      <p className="mt-1 text-base font-semibold text-black">
                        No active split rule linked yet
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                      <span className="text-xs text-gray-700">Available in Split Rules setup</span>
                      <Button type="button" variant="outline" size="sm" asChild>
                        <Link href="/split-rules">
                          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                          Configure Rule
                        </Link>
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle>Wallet Transaction History</CardTitle>

              <div className="flex flex-wrap items-center gap-3">
                <SearchInput
                  aria-label="Search wallet transaction history"
                  placeholder="Search"
                  value={activitySearch}
                  onChange={(event) => {
                    setActivitySearch(event.target.value);
                    setPage(0);
                  }}
                  className="w-full sm:w-52"
                />
                <SegmentedTabs
                  ariaLabel="Filter wallet history"
                  value={directionFilter}
                  onChange={(nextDir) => {
                    setDirectionFilter(nextDir);
                    setPage(0);
                  }}
                  options={[
                    { value: "ALL", label: "All" },
                    { value: "IN", label: "Allocated" },
                    { value: "OUT", label: "Moved" },
                  ]}
                />
              </div>
            </CardHeader>

            <CardContent>
              {activityQuery.isLoading ? (
                <LoadingSkeleton rows={4} label="Loading wallet transaction history" />
              ) : activityQuery.isError ? (
                <ErrorBanner
                  message={
                    activityQuery.error instanceof ApiError
                      ? activityQuery.error.message
                      : "Unable to load wallet transaction history."
                  }
                  onRetry={() => void activityQuery.refetch()}
                />
              ) : activityItems.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-200 bg-surface-subtle px-4 py-10 text-center">
                  <p className="text-sm font-medium text-black">
                    No transactions recorded for this wallet
                  </p>
                  <p className="mt-1 text-xs text-gray-700">
                    Every split allocation into this wallet and movement back to salary is recorded
                    immutably here.
                  </p>
                </div>
              ) : (
                <>
                  <ResponsiveDataView
                    desktopTable={
                      <Table>
                        <TableHeader>
                          <TableRow className="hover:bg-transparent">
                            <TableHead>Reference</TableHead>
                            <TableHead>Destination</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {activityItems.map((item, idx) => {
                            const isCredit =
                              item.direction === "CREDIT" || item.direction === "IN";
                            return (
                              <TableRow key={item.transactionId ?? item.referenceCode ?? `wd-${idx}`}>
                                <TableCell className="font-mono text-xs text-gray-850">
                                  {item.referenceCode}
                                </TableCell>
                                <TableCell className="font-medium text-black">
                                  {item.description || item.walletName}
                                </TableCell>
                                <TableCell>
                                  <CategoryBadge>
                                    {item.transactionType?.replaceAll("_", " ").toLowerCase()}
                                  </CategoryBadge>
                                </TableCell>
                                <TableCell className="text-gray-700">
                                  {formatActivityDateTime(item.createdAt)}
                                </TableCell>
                                <TableCell>
                                  <StatusBadge status="completed" label="Completed" />
                                </TableCell>
                                <TableCell
                                  className={`tabular-money text-right font-semibold ${
                                    isCredit ? "text-success-text" : "text-brand-700"
                                  }`}
                                >
                                  {isCredit ? "+" : "-"}
                                  {formatMinorToCurrency(item.amountMinor ?? 0, {
                                    currency: item.currencyCode,
                                  })}
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    }
                    mobileCards={
                      <div className="space-y-3">
                        {activityItems.map((item) => {
                          const isCredit =
                            item.direction === "CREDIT" || item.direction === "IN";
                          return (
                            <div
                              key={item.transactionId}
                              className="rounded-xl border border-gray-100 bg-surface-subtle p-4"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <p className="text-sm font-semibold text-black">
                                    {item.description || item.walletName}
                                  </p>
                                  <p className="font-mono text-xs text-gray-700">
                                    {item.referenceCode}
                                  </p>
                                </div>
                                <span
                                  className={`tabular-money text-sm font-semibold ${
                                    isCredit ? "text-success-text" : "text-brand-700"
                                  }`}
                                >
                                  {isCredit ? "+" : "-"}
                                  {formatMinorToCurrency(item.amountMinor ?? 0, {
                                    currency: item.currencyCode,
                                  })}
                                </span>
                              </div>
                              <div className="mt-3 flex items-center justify-between text-xs text-gray-700">
                                <span>{formatActivityDateTime(item.createdAt)}</span>
                                <StatusBadge status="completed" label="Completed" />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    }
                  />

                  <PaginationBar
                    page={activity?.page ?? 0}
                    totalPages={Math.max(activity?.totalPages ?? 1, 1)}
                    shownCount={activityItems.length}
                    totalItems={activity?.totalItems ?? activityItems.length}
                    onPageChange={setPage}
                  />
                </>
              )}
            </CardContent>
          </Card>
        </SurfaceFrame>
      )}

      {wallet ? (
        <>
          <WalletFormModal
            open={editOpen}
            onOpenChange={setEditOpen}
            editingWallet={wallet}
          />

          <MoveToSalaryModal
            open={moveOpen}
            onOpenChange={setMoveOpen}
            wallet={wallet}
          />

          <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            <DialogContent className="max-w-[440px]">
              <DialogHeader>
                <DialogTitle>Delete {wallet.name}?</DialogTitle>
                <DialogDescription>
                  {(wallet.balanceMinor ?? 0) > 0
                    ? `This wallet still holds ${formatMinorToCurrency(wallet.balanceMinor ?? 0, {
                        currency: wallet.currencyCode,
                      })}. Move all remaining funds back to your salary account before deleting it.`
                    : "Deleting this wallet archives it from Destinations while keeping historical ledger entries intact."}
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
                  isLoading={deleteWallet.isPending}
                  disabled={(wallet.balanceMinor ?? 0) > 0}
                  onClick={() => void handleConfirmDelete()}
                >
                  Confirm Delete
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      ) : null}
    </>
  );
}

export default function WalletDetailPage() {
  return <CustomerShell>{(user) => <WalletDetailContent user={user} />}</CustomerShell>;
}
