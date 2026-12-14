"use client";

import * as React from "react";
import { ChevronRight, Download, FileSpreadsheet, Receipt, Search } from "lucide-react";
import { formatMinorToCurrency } from "@/lib/money";
import { useTransactions } from "@/modules/api/dashboard-tx";
import type { TransactionSummaryView } from "@/modules/contracts/types";
import { TransactionReceiptModal } from "@/modules/transactions/transaction-receipt-modal";
import {
  ActivityDirectionIcon,
  formatFigmaDateTime,
  getAmountColorClass,
  resolveActivityVisualKind,
} from "@/ui/primitives/activity-row-helpers";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { SelectField } from "@/ui/primitives/input";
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

export default function TransactionsPage() {
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("ALL");
  const [scopeFilter, setScopeFilter] = React.useState<"ALL" | "WALLET" | "BENEFICIARY">("ALL");
  const [page, setPage] = React.useState(0);
  const [selectedTx, setSelectedTx] = React.useState<TransactionSummaryView | null>(null);

  const { data, isLoading, error, refetch } = useTransactions({
    search,
    status: statusFilter,
    direction: "ALL",
    page,
    size: 10,
  });

  const allItems = data?.items ?? [];
  const transactions = allItems.filter((tx) => {
    if (scopeFilter === "ALL") return true;
    const kind = resolveActivityVisualKind(tx.direction, tx.transactionType, tx.category);
    return scopeFilter === "WALLET" ? kind === "wallet" : kind === "beneficiary";
  });

  return (
    <CustomerShell>
      <PageHeader
        title="Transactions"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Transactions" },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="outline" size="md" asChild>
              <a href="/api/proxy/v1/transactions/statement.pdf" download="paysplit-statement.pdf">
                <Download className="h-4 w-4" aria-hidden="true" />
                Export PDF
              </a>
            </Button>
            <Button variant="primary" size="md" asChild>
              <a href="/api/proxy/v1/transactions/statement.csv" download="paysplit-statement.csv">
                <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                Export Statement CSV
              </a>
            </Button>
          </div>
        }
      />

      <div className="rounded-[24px] border border-gray-100 bg-white p-5 sm:p-6">
        <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="text-base font-medium text-black">Transaction &amp; Splits History</h2>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gray-500"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search transactions"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(0);
                }}
                placeholder="Search"
                className="h-9 w-48 rounded-[10px] border border-[#E5E7EB] bg-white pr-3 pl-9 text-xs text-black placeholder:text-gray-500 focus:border-brand-500 focus:outline-none sm:w-56"
              />
            </div>

            <Tabs
              ariaLabel="Filter by destination kind"
              value={scopeFilter}
              onChange={(id) => setScopeFilter(id as "ALL" | "WALLET" | "BENEFICIARY")}
              options={[
                { id: "ALL", label: "All" },
                { id: "WALLET", label: "Wallet" },
                { id: "BENEFICIARY", label: "Beneficiary" },
              ]}
            />

            <SelectField
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(0);
              }}
              className="h-9 w-36 rounded-[10px] text-xs"
            >
              <option value="ALL">All Statuses</option>
              <option value="COMPLETED">Completed</option>
              <option value="PENDING">Pending</option>
              <option value="FAILED">Failed</option>
            </SelectField>
          </div>
        </div>

        {isLoading ? (
          <LoadingSkeleton rows={5} label="Loading ledger transactions" />
        ) : error ? (
          <ErrorBanner
            title="Could not load transactions"
            message={error instanceof Error ? error.message : "Transaction query failed."}
            onRetry={() => void refetch()}
          />
        ) : transactions.length === 0 ? (
          <EmptyStateCard
            icon={<Receipt className="h-5 w-5" aria-hidden="true" />}
            title="No matching transactions"
            description="Try clearing search keywords or adjusting status filters."
          />
        ) : (
          <>
            <div className="hidden md:block">
              <DataTable>
                <DataTableHead>
                  <DataTableRow>
                    <DataTableHeaderCell>Reference</DataTableHeaderCell>
                    <DataTableHeaderCell>Destination</DataTableHeaderCell>
                    <DataTableHeaderCell>Category</DataTableHeaderCell>
                    <DataTableHeaderCell>Date</DataTableHeaderCell>
                    <DataTableHeaderCell>Status</DataTableHeaderCell>
                    <DataTableHeaderCell className="text-right">Amount</DataTableHeaderCell>
                    <DataTableHeaderCell className="w-12" />
                  </DataTableRow>
                </DataTableHead>
                <DataTableBody>
                  {transactions.map((tx) => {
                    const kind = resolveActivityVisualKind(
                      tx.direction,
                      tx.transactionType,
                      tx.category
                    );
                    const isInflow = kind === "salary";
                    return (
                      <DataTableRow key={tx.id}>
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
                          <span className="inline-flex rounded-[6px] border border-[#D0D5DD] bg-white px-2.5 py-0.5 text-xs text-gray-800">
                            {tx.category}
                          </span>
                        </DataTableCell>
                        <DataTableCell className="text-xs text-gray-700">
                          {formatFigmaDateTime(tx.createdAt)}
                        </DataTableCell>
                        <DataTableCell>
                          <Badge
                            variant={
                              tx.status === "COMPLETED"
                                ? "success"
                                : tx.status === "FAILED"
                                  ? "danger"
                                  : "warning"
                            }
                          >
                            {tx.status === "COMPLETED" ? "Success" : tx.status}
                          </Badge>
                        </DataTableCell>
                        <DataTableCell
                          data-figma-brand="true"
                          className={`tabular-money text-right font-semibold ${getAmountColorClass(kind)}`}
                        >
                          {isInflow ? "" : "-"}
                          {formatMinorToCurrency(tx.amountMinor, { currency: tx.currencyCode })}
                        </DataTableCell>
                        <DataTableCell className="text-right">
                          <button
                            type="button"
                            aria-label={`View receipt for ${tx.referenceCode}`}
                            onClick={() => setSelectedTx(tx)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-gray-700 hover:bg-gray-100 hover:text-black cursor-pointer"
                          >
                            <ChevronRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </DataTableCell>
                      </DataTableRow>
                    );
                  })}
                </DataTableBody>
              </DataTable>
            </div>

            <div className="space-y-3 md:hidden">
              {transactions.map((tx) => {
                const kind = resolveActivityVisualKind(
                  tx.direction,
                  tx.transactionType,
                  tx.category
                );
                const isInflow = kind === "salary";
                return (
                  <div
                    key={tx.id}
                    className="rounded-2xl border border-gray-100 bg-white p-4 text-xs shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <ActivityDirectionIcon kind={kind} />
                        <div>
                          <p className="font-semibold text-black">{tx.description}</p>
                          <p className="mt-0.5 font-mono text-[11px] text-gray-700">
                            {tx.referenceCode}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant={
                          tx.status === "COMPLETED"
                            ? "success"
                            : tx.status === "FAILED"
                              ? "danger"
                              : "warning"
                        }
                      >
                        {tx.status}
                      </Badge>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-2.5">
                      <span
                        data-figma-brand="true"
                        className={`tabular-money text-sm font-bold ${getAmountColorClass(kind)}`}
                      >
                        {isInflow ? "" : "-"}
                        {formatMinorToCurrency(tx.amountMinor, { currency: tx.currencyCode })}
                      </span>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedTx(tx)}
                      >
                        Receipt
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>

            <PaginationBar
              page={data?.page ?? 0}
              totalPages={data?.totalPages ?? 1}
              shownCount={transactions.length}
              totalItems={data?.totalItems ?? transactions.length}
              onPageChange={setPage}
            />
          </>
        )}
      </div>

      <TransactionReceiptModal
        transaction={selectedTx}
        open={Boolean(selectedTx)}
        onOpenChange={(open) => {
          if (!open) setSelectedTx(null);
        }}
      />
    </CustomerShell>
  );
}
