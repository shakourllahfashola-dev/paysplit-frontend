"use client";

import * as React from "react";
import { Download, FileSpreadsheet, Receipt, Search } from "lucide-react";
import { sileo } from "sileo";
import { formatMinorToCurrency } from "@/lib/money";
import type { TransactionSummaryView } from "@/modules/contracts/types";
import { useFixtureStore } from "@/modules/preview/fixture-store";
import { TransactionReceiptModal } from "@/modules/transactions/transaction-receipt-modal";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Input, SelectField } from "@/ui/primitives/input";
import { EmptyStateCard } from "@/ui/primitives/state-feedback";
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
  const { transactions } = useFixtureStore();
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("ALL");
  const [directionFilter, setDirectionFilter] = React.useState("ALL");
  const [selectedTx, setSelectedTx] = React.useState<TransactionSummaryView | null>(null);

  const filtered = transactions.filter((tx) => {
    if (statusFilter !== "ALL" && tx.status !== statusFilter) return false;
    if (directionFilter !== "ALL" && tx.direction !== directionFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        tx.description.toLowerCase().includes(q) ||
        tx.referenceCode.toLowerCase().includes(q) ||
        (tx.destinationName?.toLowerCase().includes(q) ?? false)
      );
    }
    return true;
  });

  const handleExport = (format: "CSV" | "PDF") => {
    sileo.success({
      title: `${format} statement prepared`,
      description: `Statement (${filtered.length} entries) ready for download via Go API in Phase 5.`,
    });
  };

  return (
    <CustomerShell>
      <PageHeader
        title="Transactions"
        subtitle="Audit salary credits, wallet allocations, returns, and external beneficiary transfers."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => handleExport("CSV")}>
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              Export CSV
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => handleExport("PDF")}>
              <Download className="h-4 w-4" aria-hidden="true" />
              Export PDF
            </Button>
          </div>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-3 rounded-2xl border border-gray-100 bg-white p-4 sm:grid-cols-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gray-500"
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
          <option value="CREDIT">Credits Only</option>
          <option value="DEBIT">Debits Only</option>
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

      {filtered.length === 0 ? (
        <EmptyStateCard
          icon={<Receipt className="h-5 w-5" aria-hidden="true" />}
          title="No matching transactions"
          description="Try clearing search keywords or adjusting status filters."
        />
      ) : (
        <>
          {/* Desktop table */}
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
                {filtered.map((tx) => (
                  <DataTableRow key={tx.id}>
                    <DataTableCell className="font-mono text-xs">{tx.referenceCode}</DataTableCell>
                    <DataTableCell>
                      <p className="font-medium text-black">{tx.description}</p>
                      <p className="text-[11px] text-gray-600">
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
                        tx.direction === "CREDIT" ? "text-success-text" : "text-black"
                      }`}
                    >
                      {tx.direction === "CREDIT" ? "+" : "-"}
                      {formatMinorToCurrency(tx.amountMinor, { currency: tx.currencyCode })}
                    </DataTableCell>
                    <DataTableCell className="text-right">
                      <Button type="button" size="sm" variant="outline" onClick={() => setSelectedTx(tx)}>
                        View
                      </Button>
                    </DataTableCell>
                  </DataTableRow>
                ))}
              </DataTableBody>
            </DataTable>
          </div>

          {/* Mobile compact card list */}
          <div className="space-y-3 md:hidden">
            {filtered.map((tx) => (
              <div
                key={tx.id}
                className="rounded-2xl border border-gray-100 bg-white p-4 text-xs shadow-2xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-black">{tx.description}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-gray-600">{tx.referenceCode}</p>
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
                      tx.direction === "CREDIT" ? "text-success-text" : "text-black"
                    }`}
                  >
                    {tx.direction === "CREDIT" ? "+" : "-"}
                    {formatMinorToCurrency(tx.amountMinor, { currency: tx.currencyCode })}
                  </span>
                  <Button type="button" size="sm" variant="outline" onClick={() => setSelectedTx(tx)}>
                    Receipt
                  </Button>
                </div>
              </div>
            ))}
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
