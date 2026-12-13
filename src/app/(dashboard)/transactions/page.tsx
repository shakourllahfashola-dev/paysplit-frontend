"use client";

import * as React from "react";
import { Download, FileSpreadsheet, Receipt, Search } from "lucide-react";
import { formatMinorToCurrency } from "@/lib/money";
import { useTransactions } from "@/modules/api/dashboard-tx";
import type { TransactionSummaryView } from "@/modules/contracts/types";
import { TransactionReceiptModal } from "@/modules/transactions/transaction-receipt-modal";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Input, SelectField } from "@/ui/primitives/input";
import { EmptyStateCard, ErrorBanner, LoadingSkeleton } from "@/ui/primitives/state-feedback";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeaderCell,
  DataTableRow,
} from "@/ui/primitives/table";
import { CustomerShell } from "@/ui/shells/customer-shell";
import { PageHeader } from "@/ui/shells/page-header";

export default function TransactionsPage() {
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("ALL");
  const [directionFilter, setDirectionFilter] = React.useState("ALL");
  const [selectedTx, setSelectedTx] = React.useState<TransactionSummaryView | null>(null);

  const { data, isLoading, error, refetch } = useTransactions({
    search,
    status: statusFilter,
    direction: directionFilter,
    page: 0,
    size: 25,
  });

  const transactions = data?.items ?? [];

  return (
    <CustomerShell>
      <PageHeader
        title="Transactions"
        subtitle="Audit salary credits, wallet allocations, returns, and external beneficiary transfers."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" asChild>
              <a href="/api/proxy/v1/transactions/statement.csv" download="paysplit-statement.csv">
                <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                Export CSV
              </a>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <a href="/api/proxy/v1/transactions/statement.pdf" download="paysplit-statement.pdf">
                <Download className="h-4 w-4" aria-hidden="true" />
                Export PDF
              </a>
            </Button>
          </div>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-3 rounded-2xl border border-gray-100 bg-white p-4 sm:grid-cols-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gray-700"
            aria-hidden="true"
          />
          <Input
            aria-label="Search transactions"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference or destination..."
            className="pl-10"
          />
        </div>

        <SelectField
          aria-label="Filter by direction"
          value={directionFilter}
          onChange={(e) => setDirectionFilter(e.target.value)}
        >
          <option value="ALL">All Directions</option>
          <option value="INFLOW">Inflows Only</option>
          <option value="OUTFLOW">Outflows Only</option>
        </SelectField>

        <SelectField
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">All Statuses</option>
          <option value="COMPLETED">Completed</option>
          <option value="PENDING">Pending</option>
          <option value="FAILED">Failed</option>
        </SelectField>
      </div>

      {isLoading ? (
        <LoadingSkeleton rows={4} label="Loading ledger transactions" />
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
                  <DataTableHeaderCell>Description</DataTableHeaderCell>
                  <DataTableHeaderCell>Category</DataTableHeaderCell>
                  <DataTableHeaderCell>Status</DataTableHeaderCell>
                  <DataTableHeaderCell className="text-right">Amount</DataTableHeaderCell>
                  <DataTableHeaderCell className="text-right">Receipt</DataTableHeaderCell>
                </DataTableRow>
              </DataTableHead>
              <DataTableBody>
                {transactions.map((tx) => {
                  const isInflow = tx.direction === "INFLOW" || tx.signedAmountMinor > 0;
                  return (
                    <DataTableRow key={tx.id}>
                      <DataTableCell className="font-mono text-xs">{tx.referenceCode}</DataTableCell>
                      <DataTableCell>
                        <p className="font-medium text-black">{tx.description}</p>
                        <p className="text-[11px] text-gray-700">
                          {new Date(tx.createdAt).toLocaleDateString()}
                        </p>
                      </DataTableCell>
                      <DataTableCell className="text-xs">{tx.category}</DataTableCell>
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
                          {tx.status}
                        </Badge>
                      </DataTableCell>
                      <DataTableCell
                        className={`tabular-money text-right font-semibold ${
                          isInflow ? "text-success-text" : "text-black"
                        }`}
                      >
                        {isInflow ? "+" : "-"}
                        {formatMinorToCurrency(tx.amountMinor, { currency: tx.currencyCode })}
                      </DataTableCell>
                      <DataTableCell className="text-right">
                        <Button type="button" size="sm" variant="outline" onClick={() => setSelectedTx(tx)}>
                          View
                        </Button>
                      </DataTableCell>
                    </DataTableRow>
                  );
                })}
              </DataTableBody>
            </DataTable>
          </div>

          <div className="space-y-3 md:hidden">
            {transactions.map((tx) => {
              const isInflow = tx.direction === "INFLOW" || tx.signedAmountMinor > 0;
              return (
                <div
                  key={tx.id}
                  className="rounded-2xl border border-gray-100 bg-white p-4 text-xs shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-black">{tx.description}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-gray-700">{tx.referenceCode}</p>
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
                      className={`tabular-money text-sm font-bold ${
                        isInflow ? "text-success-text" : "text-black"
                      }`}
                    >
                      {isInflow ? "+" : "-"}
                      {formatMinorToCurrency(tx.amountMinor, { currency: tx.currencyCode })}
                    </span>
                    <Button type="button" size="sm" variant="outline" onClick={() => setSelectedTx(tx)}>
                      Receipt
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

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
