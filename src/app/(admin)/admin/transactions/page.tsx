"use client";

import * as React from "react";
import { Receipt, Search } from "lucide-react";
import { formatMinorToCurrency } from "@/lib/money";
import { useAdminTransactions } from "@/modules/api/admin";
import { Badge } from "@/ui/primitives/badge";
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
import { AdminShell } from "@/ui/shells/admin-shell";
import { PageHeader } from "@/ui/shells/page-header";

export default function AdminTransactionsPage() {
  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState("ALL");

  const { data, isLoading, error, refetch } = useAdminTransactions({
    search,
    status,
    page: 0,
    size: 25,
  });

  const transactions = data?.items ?? [];

  return (
    <AdminShell>
      <PageHeader
        title="Platform Ledger & Transfers"
        subtitle="Audit global PaySplit inflows, internal splits, and external payouts."
      />

      <div className="mb-6 grid grid-cols-1 gap-3 rounded-2xl border border-gray-100 bg-white p-4 sm:grid-cols-2">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gray-700"
            aria-hidden="true"
          />
          <Input
            aria-label="Search platform transactions"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference code or description..."
            className="pl-10"
          />
        </div>
        <SelectField aria-label="Filter status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="ALL">All Statuses</option>
          <option value="COMPLETED">Completed</option>
          <option value="PENDING">Pending</option>
          <option value="FAILED">Failed</option>
        </SelectField>
      </div>

      {isLoading ? (
        <LoadingSkeleton rows={4} label="Loading platform transactions" />
      ) : error ? (
        <ErrorBanner
          title="Could not load platform ledger"
          message={error instanceof Error ? error.message : "Transaction query failed."}
          onRetry={() => void refetch()}
        />
      ) : transactions.length === 0 ? (
        <EmptyStateCard
          icon={<Receipt className="h-5 w-5" aria-hidden="true" />}
          title="No transactions found"
          description="Global platform inflows and split payouts appear here."
        />
      ) : (
        <DataTable>
          <DataTableHead>
            <DataTableRow>
              <DataTableHeaderCell>Reference</DataTableHeaderCell>
              <DataTableHeaderCell>Customer</DataTableHeaderCell>
              <DataTableHeaderCell>Description</DataTableHeaderCell>
              <DataTableHeaderCell>Status</DataTableHeaderCell>
              <DataTableHeaderCell className="text-right">Amount</DataTableHeaderCell>
            </DataTableRow>
          </DataTableHead>
          <DataTableBody>
            {transactions.map((tx) => (
              <DataTableRow key={tx.id}>
                <DataTableCell className="font-mono text-xs">{tx.referenceCode}</DataTableCell>
                <DataTableCell className="text-xs">
                  {tx.customerEmail ?? "Platform"}
                </DataTableCell>
                <DataTableCell className="text-xs font-medium text-black">{tx.description}</DataTableCell>
                <DataTableCell>
                  <Badge
                    variant={
                      tx.status === "COMPLETED" ? "success" : tx.status === "FAILED" ? "danger" : "warning"
                    }
                  >
                    {tx.status}
                  </Badge>
                </DataTableCell>
                <DataTableCell className="tabular-money text-right font-semibold">
                  {formatMinorToCurrency(tx.amountMinor, { currency: tx.currencyCode })}
                </DataTableCell>
              </DataTableRow>
            ))}
          </DataTableBody>
        </DataTable>
      )}
    </AdminShell>
  );
}
