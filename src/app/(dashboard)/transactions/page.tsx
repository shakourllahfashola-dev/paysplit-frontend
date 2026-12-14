"use client";

import * as React from "react";
import { ArrowDownLeft, ArrowUpRight, ChevronRight, Download, FileText, Receipt } from "lucide-react";
import { sileo } from "sileo";
import { formatMinorToCurrency } from "@/lib/money";
import { useTransactions } from "@/modules/api/dashboard-tx";
import type { TransactionSummaryView } from "@/modules/contracts/types";
import {
  mapTransactionStatusToBadge,
  TransactionReceiptModal,
} from "@/modules/transactions/transaction-receipt-modal";
import { CategoryBadge, StatusBadge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Card, CardContent, CardHeader, CardTitle, SurfaceFrame } from "@/ui/primitives/card";
import { Input, SearchInput } from "@/ui/primitives/input";
import { PaginationBar } from "@/ui/primitives/pagination-bar";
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
import { SegmentedTabs } from "@/ui/primitives/tabs";
import { CustomerShell } from "@/ui/shells/customer-shell";
import { PageHeader } from "@/ui/shells/page-header";

type TxScope = "ALL" | "SALARY" | "WALLET" | "BENEFICIARY";

function formatDateTime(iso?: string | null): string {
  if (!iso) {
    return "—";
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }
  return `${date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })} | ${date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
}

function resolveScope(tx: TransactionSummaryView): TxScope {
  const type = tx.transactionType.toUpperCase();
  const cat = tx.category.toUpperCase();
  if (type.includes("SALARY") || cat.includes("SALARY")) {
    return "SALARY";
  }
  if (type.includes("BENEFICIARY") || type.includes("PAYOUT") || cat.includes("BENEFICIARY")) {
    return "BENEFICIARY";
  }
  return "WALLET";
}

async function downloadStatement(
  kind: "csv" | "pdf",
  fromDate: string,
  toDate: string
): Promise<void> {
  const params = new URLSearchParams();
  if (fromDate) params.set("from", fromDate);
  if (toDate) params.set("to", toDate);
  const query = params.toString();
  const url = `/api/proxy/v1/transactions/statement.${kind}${query ? `?${query}` : ""}`;
  const response = await fetch(url, { credentials: "same-origin" });
  if (!response.ok) {
    throw new Error(`Could not export ${kind.toUpperCase()} statement (${response.status}).`);
  }
  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = `paysplit-statement.${kind}`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(objectUrl);
}

export default function TransactionsPage() {
  const [scope, setScope] = React.useState<TxScope>("ALL");
  const [search, setSearch] = React.useState("");
  const [fromDate, setFromDate] = React.useState("");
  const [toDate, setToDate] = React.useState("");
  const [page, setPage] = React.useState(0);
  const [selectedTxId, setSelectedTxId] = React.useState<string | null>(null);
  const [exportingCsv, setExportingCsv] = React.useState(false);
  const [exportingPdf, setExportingPdf] = React.useState(false);

  const txQuery = useTransactions({
    search,
    direction: "ALL",
    page,
    size: 10,
  });

  const txPage = txQuery.data;
  const rawItems = txPage?.items ?? [];
  const items = rawItems.filter((item) => {
    if (scope !== "ALL" && resolveScope(item) !== scope) {
      return false;
    }
    if (fromDate) {
      const fromTime = new Date(`${fromDate}T00:00:00`).getTime();
      const itemTime = new Date(item.createdAt).getTime();
      if (!Number.isNaN(fromTime) && !Number.isNaN(itemTime) && itemTime < fromTime) {
        return false;
      }
    }
    if (toDate) {
      const toTime = new Date(`${toDate}T23:59:59.999`).getTime();
      const itemTime = new Date(item.createdAt).getTime();
      if (!Number.isNaN(toTime) && !Number.isNaN(itemTime) && itemTime > toTime) {
        return false;
      }
    }
    return true;
  });

  const handleExportCsv = async () => {
    setExportingCsv(true);
    try {
      await downloadStatement("csv", fromDate, toDate);
      sileo.success({
        title: "CSV statement exported",
        description: "Your transaction statement has been downloaded.",
      });
    } catch (err) {
      sileo.error({
        title: "Export failed",
        description: err instanceof Error ? err.message : "Could not export CSV statement.",
      });
    } finally {
      setExportingCsv(false);
    }
  };

  const handleExportPdf = async () => {
    setExportingPdf(true);
    try {
      await downloadStatement("pdf", fromDate, toDate);
      sileo.success({
        title: "PDF statement exported",
        description: "Your PDF statement has been downloaded.",
      });
    } catch (err) {
      sileo.error({
        title: "Export failed",
        description: err instanceof Error ? err.message : "Could not export PDF statement.",
      });
    } finally {
      setExportingPdf(false);
    }
  };

  return (
    <CustomerShell>
      <PageHeader
        title="Transactions"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Transactions" },
        ]}
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              size="md"
              isLoading={exportingPdf}
              onClick={() => void handleExportPdf()}
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              Export PDF
            </Button>
            <Button
              type="button"
              variant="primary"
              size="md"
              isLoading={exportingCsv}
              onClick={() => void handleExportCsv()}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Export Statement CSV
            </Button>
          </>
        }
      />

      <SurfaceFrame>
        <Card>
          <CardHeader className="space-y-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <CardTitle>Transaction &amp; Splits History</CardTitle>

              <div className="flex flex-wrap items-center gap-3">
                <SearchInput
                  aria-label="Search transactions"
                  placeholder="Search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(0);
                  }}
                  className="w-full sm:w-52"
                />
                <SegmentedTabs
                  ariaLabel="Filter transactions by scope"
                  value={scope}
                  onChange={(nextScope) => {
                    setScope(nextScope);
                    setPage(0);
                  }}
                  options={[
                    { value: "ALL", label: "All" },
                    { value: "SALARY", label: "Salary" },
                    { value: "WALLET", label: "Wallet" },
                    { value: "BENEFICIARY", label: "Beneficiary" },
                  ]}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-end gap-3 border-t border-gray-100 pt-3 text-xs">
              <div>
                <label htmlFor="tx-from" className="mb-1 block font-medium text-gray-700">
                  From date
                </label>
                <Input
                  id="tx-from"
                  type="date"
                  value={fromDate}
                  onChange={(e) => {
                    setFromDate(e.target.value);
                    setPage(0);
                  }}
                  className="h-9 w-40"
                />
              </div>
              <div>
                <label htmlFor="tx-to" className="mb-1 block font-medium text-gray-700">
                  To date
                </label>
                <Input
                  id="tx-to"
                  type="date"
                  value={toDate}
                  onChange={(e) => {
                    setToDate(e.target.value);
                    setPage(0);
                  }}
                  className="h-9 w-40"
                />
              </div>
              {fromDate || toDate || search || scope !== "ALL" ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setFromDate("");
                    setToDate("");
                    setSearch("");
                    setScope("ALL");
                    setPage(0);
                  }}
                >
                  Clear Filters
                </Button>
              ) : null}
            </div>
          </CardHeader>

          <CardContent>
            {txQuery.isLoading ? (
              <LoadingSkeleton rows={5} label="Loading ledger transactions" />
            ) : txQuery.isError ? (
              <ErrorBanner
                message={
                  txQuery.error instanceof Error
                    ? txQuery.error.message
                    : "Unable to load transactions right now."
                }
                onRetry={() => void txQuery.refetch()}
              />
            ) : items.length === 0 ? (
              <EmptyState
                icon={<Receipt className="h-5 w-5" aria-hidden="true" />}
                title="No transactions yet"
                description="Confirmed salary deposits, automatic wallet allocations, and external beneficiary transfers will appear here."
              />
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
                          <TableHead className="text-right">Receipt</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {items.map((item) => {
                          const isPositive = (item.signedAmountMinor ?? 0) >= 0;
                          const isWallet = resolveScope(item) === "WALLET";
                          const amountClass = isPositive
                            ? "text-success-text"
                            : isWallet
                              ? "text-brand-700"
                              : "text-danger-text";
                          return (
                            <TableRow
                              key={item.id}
                              className="cursor-pointer"
                              onClick={() => setSelectedTxId(item.id)}
                            >
                              <TableCell className="font-mono text-xs text-gray-850">
                                {item.referenceCode}
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2.5">
                                  <span
                                    className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                                      isPositive
                                        ? "bg-success-bg text-success-text"
                                        : isWallet
                                          ? "bg-brand-50 text-brand-700"
                                          : "bg-danger-bg text-danger-text"
                                    }`}
                                  >
                                    {isPositive ? (
                                      <ArrowDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
                                    ) : (
                                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                                    )}
                                  </span>
                                  <div>
                                    <p className="font-medium text-black">{item.description}</p>
                                    <p className="text-xs text-gray-700">
                                      {item.destinationName ?? item.transactionType.replaceAll("_", " ")}
                                    </p>
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <CategoryBadge>{item.category}</CategoryBadge>
                              </TableCell>
                              <TableCell className="text-xs text-gray-700">
                                {formatDateTime(item.createdAt)}
                              </TableCell>
                              <TableCell>
                                <StatusBadge
                                  status={mapTransactionStatusToBadge(item.status)}
                                  label={item.status}
                                />
                              </TableCell>
                              <TableCell
                                className={`tabular-money text-right font-semibold ${amountClass}`}
                              >
                                {isPositive ? "+" : ""}
                                {formatMinorToCurrency(item.signedAmountMinor ?? 0, {
                                  currency: item.currencyCode ?? "NGN",
                                })}
                              </TableCell>
                              <TableCell className="text-right">
                                <button
                                  type="button"
                                  aria-label={`View receipt ${item.referenceCode}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedTxId(item.id);
                                  }}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-700 hover:bg-gray-50 hover:text-black focus-visible:outline-2 focus-visible:outline-brand-600"
                                >
                                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                                </button>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  }
                  mobileCards={
                    <div className="space-y-3">
                      {items.map((item) => {
                        const isPositive = (item.signedAmountMinor ?? 0) >= 0;
                        const isWallet = resolveScope(item) === "WALLET";
                        const amountClass = isPositive
                          ? "text-success-text"
                          : isWallet
                            ? "text-brand-700"
                            : "text-danger-text";
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSelectedTxId(item.id)}
                            className="w-full rounded-xl border border-gray-100 bg-surface-subtle p-4 text-left transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-brand-600"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-black">
                                  {item.description}
                                </p>
                                <p className="mt-0.5 font-mono text-xs text-gray-700">
                                  {item.referenceCode}
                                </p>
                              </div>
                              <span
                                className={`tabular-money shrink-0 text-sm font-semibold ${amountClass}`}
                              >
                                {isPositive ? "+" : ""}
                                {formatMinorToCurrency(item.signedAmountMinor ?? 0, {
                                  currency: item.currencyCode ?? "NGN",
                                })}
                              </span>
                            </div>
                            <div className="mt-3 flex items-center justify-between text-xs text-gray-700">
                              <span>{formatDateTime(item.createdAt)}</span>
                              <StatusBadge
                                status={mapTransactionStatusToBadge(item.status)}
                                label={item.status}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  }
                />

                <PaginationBar
                  page={txPage?.page ?? 0}
                  totalPages={Math.max(txPage?.totalPages ?? 1, 1)}
                  totalItems={txPage?.totalItems ?? items.length}
                  shownCount={items.length}
                  onPageChange={setPage}
                />
              </>
            )}
          </CardContent>
        </Card>
      </SurfaceFrame>

      <TransactionReceiptModal
        transactionId={selectedTxId}
        open={Boolean(selectedTxId)}
        onClose={() => setSelectedTxId(null)}
      />
    </CustomerShell>
  );
}
