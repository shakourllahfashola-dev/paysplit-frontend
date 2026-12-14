"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ArrowLeftRight, ChevronRight, Pencil, RefreshCw, Search, Trash2, Wallet } from "lucide-react";
import { sileo } from "sileo";
import { formatBpsToPercent, formatMinorToCurrency } from "@/lib/money";
import {
  useDeleteWalletMutation,
  useWalletActivity,
  useWalletDetail,
} from "@/modules/api/destinations";
import { useSplitRulesOverview } from "@/modules/api/splits";
import { MoveToSalaryModal } from "@/modules/destinations/move-to-salary-modal";
import { WalletFormModal } from "@/modules/destinations/wallet-form-modal";
import {
  ActivityDirectionIcon,
  formatFigmaDateTime,
  formatFigmaShortDate,
  getAmountColorClass,
} from "@/ui/primitives/activity-row-helpers";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Card, CardContent } from "@/ui/primitives/card";
import { GoalProgressBar } from "@/ui/primitives/goal-progress-bar";
import { PaginationBar } from "@/ui/primitives/pagination-bar";
import { EmptyStateCard, ErrorBanner, LoadingSkeleton } from "@/ui/primitives/state-feedback";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeaderCell,
  DataTableRow,
} from "@/ui/primitives/table";
import { Tabs } from "@/ui/primitives/tabs";
import { CustomerShell } from "@/ui/shells/customer-shell";
import { PageHeader } from "@/ui/shells/page-header";

export default function WalletDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const walletId = params.id;

  const [search, setSearch] = React.useState("");
  const [direction, setDirection] = React.useState<"ALL" | "IN" | "OUT">("ALL");
  const [page, setPage] = React.useState(0);

  const { data: wallet, isLoading, error, refetch } = useWalletDetail(walletId);
  const { data: activityData, isLoading: activityLoading } = useWalletActivity(walletId, {
    search,
    direction,
    page,
    size: 8,
  });
  const { data: splitOverview } = useSplitRulesOverview();
  const deleteWallet = useDeleteWalletMutation();

  const [editOpen, setEditOpen] = React.useState(false);
  const [moveOpen, setMoveOpen] = React.useState(false);

  const activityItems = activityData?.items ?? [];
  const linkedRule = splitOverview?.rules.find(
    (r) => r.destinationType === "WALLET" && r.destinationId === walletId
  );

  const handleDelete = async () => {
    if (!wallet) return;
    try {
      await deleteWallet.mutateAsync(wallet.id);
      sileo.info({ title: "Wallet deleted", description: `${wallet.name} removed.` });
      router.push("/wallets");
    } catch (err) {
      sileo.error({
        title: "Cannot delete wallet",
        description: err instanceof Error ? err.message : "Failed to delete wallet.",
      });
    }
  };

  return (
    <CustomerShell>
      {isLoading ? (
        <LoadingSkeleton rows={4} label="Loading wallet details" />
      ) : error ? (
        <ErrorBanner
          title="Could not load wallet"
          message={error instanceof Error ? error.message : "Wallet fetch failed."}
          onRetry={() => void refetch()}
        />
      ) : !wallet ? (
        <EmptyStateCard
          icon={<Wallet className="h-5 w-5" aria-hidden="true" />}
          title="Wallet not found"
          description="The requested internal wallet could not be located."
          action={
            <Button asChild>
              <Link href="/wallets">Back to Wallets</Link>
            </Button>
          }
        />
      ) : (
        <>
          <PageHeader
            title="Destinations"
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Destinations", href: "/wallets" },
              { label: wallet.name },
            ]}
          />

          <div className="space-y-6 rounded-[24px] border border-gray-100 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Link
                  href="/wallets"
                  aria-label="Back to Destinations"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-gray-800 hover:bg-gray-100"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </Link>
                <h2 className="text-lg font-semibold text-black">{wallet.name}</h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {wallet.balanceMinor === 0 ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={deleteWallet.isPending}
                    onClick={() => void handleDelete()}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Delete
                  </Button>
                ) : null}
                <Button type="button" variant="ghost" size="sm" onClick={() => setEditOpen(true)}>
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  Edit Wallet
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  disabled={wallet.balanceMinor <= 0}
                  onClick={() => setMoveOpen(true)}
                >
                  <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                  Move
                </Button>
              </div>
            </div>

            {/* 4 Ice-Blue KPI Cards matching Figma Wallet Detail */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card className="bg-kpi-ice rounded-[20px] border-brand-100/70">
                <CardContent className="flex h-full flex-col justify-between pt-5 pb-4">
                  <div className="flex items-center justify-between text-xs text-gray-800">
                    <span>Available Balance</span>
                    <ChevronRight className="h-4 w-4 text-gray-500" aria-hidden="true" />
                  </div>
                  <p className="tabular-money mt-3 text-2xl font-bold text-black">
                    {formatMinorToCurrency(wallet.balanceMinor, { currency: wallet.currencyCode })}
                  </p>
                  <p className="mt-3 text-[11px] text-gray-700">Available in wallet</p>
                </CardContent>
              </Card>

              <Card className="bg-kpi-ice rounded-[20px] border-brand-100/70">
                <CardContent className="flex h-full flex-col justify-between pt-5 pb-4">
                  <div className="flex items-center justify-between text-xs text-gray-800">
                    <span>Total Allocated</span>
                    <ChevronRight className="h-4 w-4 text-gray-500" aria-hidden="true" />
                  </div>
                  <p className="tabular-money mt-3 text-2xl font-bold text-black">
                    {formatMinorToCurrency(wallet.totalAllocatedMinor, {
                      currency: wallet.currencyCode,
                    })}
                  </p>
                  <p className="mt-3 text-[11px] text-gray-700">Cumulative salary split</p>
                </CardContent>
              </Card>

              <Card className="bg-kpi-ice rounded-[20px] border-brand-100/70">
                <CardContent className="flex h-full flex-col justify-between pt-5 pb-4">
                  <div className="flex items-center justify-between text-xs text-gray-800">
                    <span>Total Moved back</span>
                    <ChevronRight className="h-4 w-4 text-gray-500" aria-hidden="true" />
                  </div>
                  <p className="tabular-money mt-3 text-2xl font-bold text-black">
                    {formatMinorToCurrency(wallet.totalMovedBackMinor, {
                      currency: wallet.currencyCode,
                    })}
                  </p>
                  <p className="mt-3 text-[11px] text-gray-700">Transferred to main salary</p>
                </CardContent>
              </Card>

              <Card className="bg-kpi-ice rounded-[20px] border-brand-100/70">
                <CardContent className="flex h-full flex-col justify-between pt-5 pb-4">
                  <p className="text-xs text-gray-800">Goal Progress Target</p>
                  <div className="mt-3">
                    <GoalProgressBar
                      targetMinor={wallet.targetAmountMinor}
                      progressPercent={wallet.progressPercent}
                      currencyCode={wallet.currencyCode}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Linked Rule Strip matching Figma */}
            <div className="space-y-2.5">
              <h3 className="text-sm font-medium text-black">Linked Rule</h3>
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-100 bg-white px-5 py-4">
                <div>
                  <p className="text-xs text-gray-700">Allocation Method/Value</p>
                  <p className="mt-1 text-base font-bold text-black">
                    {linkedRule
                      ? linkedRule.allocationType === "PERCENTAGE" && linkedRule.percentageBps
                        ? `${formatBpsToPercent(linkedRule.percentageBps)} (${linkedRule.name})`
                        : `${formatMinorToCurrency(linkedRule.fixedAmountMinor ?? 0)} (${linkedRule.name})`
                      : "No split rule linked yet"}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  {linkedRule ? (
                    <span className="text-xs text-gray-700">
                      Created: {formatFigmaShortDate(linkedRule.createdAt)}
                    </span>
                  ) : null}
                  <Button variant="brandOutline" size="sm" asChild>
                    <Link href="/split-rules">
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      Reconfigure Rule
                    </Link>
                  </Button>
                </div>
              </div>
            </div>

            {/* Wallet Transaction History matching Figma */}
            <div className="rounded-[20px] border border-gray-100 bg-white p-5">
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="text-base font-medium text-black">Wallet Transaction History</h3>
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-500"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      aria-label="Search wallet transactions"
                      value={search}
                      onChange={(e) => {
                        setSearch(e.target.value);
                        setPage(0);
                      }}
                      placeholder="Search"
                      className="h-9 w-44 rounded-xl border border-gray-150 bg-white pr-3 pl-9 text-xs text-black placeholder:text-gray-500 focus:border-brand-500 focus:outline-none sm:w-52"
                    />
                  </div>
                  <Tabs
                    ariaLabel="Filter wallet entries"
                    value={direction}
                    onChange={(id) => {
                      setDirection(id as "ALL" | "IN" | "OUT");
                      setPage(0);
                    }}
                    options={[
                      { id: "ALL", label: "All" },
                      { id: "IN", label: "Allocated" },
                      { id: "OUT", label: "Moved" },
                    ]}
                  />
                </div>
              </div>

              {activityLoading ? (
                <LoadingSkeleton rows={3} label="Loading wallet ledger" />
              ) : activityItems.length === 0 ? (
                <p className="py-8 text-center text-xs text-gray-700">
                  No ledger entries recorded for {wallet.name} yet.
                </p>
              ) : (
                <>
                  <div className="hidden md:block">
                    <DataTable>
                      <DataTableHead>
                        <DataTableRow>
                          <DataTableHeaderCell>Reference</DataTableHeaderCell>
                          <DataTableHeaderCell>Destination</DataTableHeaderCell>
                          <DataTableHeaderCell>Type</DataTableHeaderCell>
                          <DataTableHeaderCell>Date</DataTableHeaderCell>
                          <DataTableHeaderCell>Status</DataTableHeaderCell>
                          <DataTableHeaderCell className="text-right">Amount</DataTableHeaderCell>
                        </DataTableRow>
                      </DataTableHead>
                      <DataTableBody>
                        {activityItems.map((tx) => {
                          const isCredit = tx.direction === "CREDIT" || tx.direction === "IN";
                          const kind = isCredit ? "salary" : "wallet";
                          return (
                            <DataTableRow key={tx.transactionId}>
                              <DataTableCell className="font-mono text-xs text-gray-800">
                                {tx.referenceCode}
                              </DataTableCell>
                              <DataTableCell>
                                <div className="flex items-center gap-2.5">
                                  <ActivityDirectionIcon kind={kind} />
                                  <span className="font-medium text-black">{tx.description}</span>
                                </div>
                              </DataTableCell>
                              <DataTableCell>
                                <span className="inline-flex rounded-lg border border-gray-150 bg-surface-subtle px-2.5 py-0.5 text-xs text-gray-800">
                                  {isCredit ? "Allocated" : "Moved back"}
                                </span>
                              </DataTableCell>
                              <DataTableCell className="text-xs text-gray-700">
                                {formatFigmaDateTime(tx.createdAt)}
                              </DataTableCell>
                              <DataTableCell>
                                <Badge variant="success">Success</Badge>
                              </DataTableCell>
                              <DataTableCell
                                data-figma-brand="true"
                                className={`tabular-money text-right font-semibold ${getAmountColorClass(kind)}`}
                              >
                                {isCredit ? "" : "-"}
                                {formatMinorToCurrency(tx.amountMinor, {
                                  currency: tx.currencyCode,
                                })}
                              </DataTableCell>
                            </DataTableRow>
                          );
                        })}
                      </DataTableBody>
                    </DataTable>
                  </div>

                  <ul className="divide-y divide-gray-100 md:hidden">
                    {activityItems.map((tx) => {
                      const isCredit = tx.direction === "CREDIT" || tx.direction === "IN";
                      return (
                        <li
                          key={tx.transactionId}
                          className="flex items-center justify-between gap-4 py-3 text-xs"
                        >
                          <div>
                            <p className="font-semibold text-black">{tx.description}</p>
                            <p className="text-[11px] text-gray-700">{tx.referenceCode}</p>
                          </div>
                          <span className="tabular-money font-semibold text-black">
                            {isCredit ? "+" : "-"}
                            {formatMinorToCurrency(tx.amountMinor, { currency: tx.currencyCode })}
                          </span>
                        </li>
                      );
                    })}
                  </ul>

                  <PaginationBar
                    page={activityData?.page ?? 0}
                    totalPages={activityData?.totalPages ?? 1}
                    shownCount={activityItems.length}
                    totalItems={activityData?.totalItems ?? activityItems.length}
                    onPageChange={setPage}
                  />
                </>
              )}
            </div>
          </div>

          <WalletFormModal open={editOpen} onOpenChange={setEditOpen} editingWallet={wallet} />
          <MoveToSalaryModal open={moveOpen} onOpenChange={setMoveOpen} wallet={wallet} />
        </>
      )}
    </CustomerShell>
  );
}
