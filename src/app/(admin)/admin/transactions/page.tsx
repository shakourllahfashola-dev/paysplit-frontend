"use client";

import * as React from "react";
import { RotateCw, Search } from "lucide-react";
import { sileo } from "sileo";
import { formatMinorToCurrency } from "@/lib/money";
import { useFixtureStore } from "@/modules/preview/fixture-store";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Input, SelectField } from "@/ui/primitives/input";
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
  const { transactions } = useFixtureStore();
  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState("ALL");

  const filtered = transactions.filter((t) => {
    if (status !== "ALL" && t.status !== status) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return t.referenceCode.toLowerCase().includes(q) || t.description.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <AdminShell>
      <PageHeader
        title="Platform Ledger & Transfers"
        subtitle="Audit global PaySplit inflows, internal splits, and external payouts."
      />

      <div className="mb-6 grid grid-cols-1 gap-3 rounded-2xl border border-gray-100 bg-white p-4 sm:grid-cols-2">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gray-500" aria-hidden="true" />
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

      <DataTable>
        <DataTableHead>
          <DataTableRow>
            <DataTableHeaderCell>Reference</DataTableHeaderCell>
            <DataTableHeaderCell>Description</DataTableHeaderCell>
            <DataTableHeaderCell>Status</DataTableHeaderCell>
            <DataTableHeaderCell className="text-right">Amount</DataTableHeaderCell>
            <DataTableHeaderCell className="text-right">Action</DataTableHeaderCell>
          </DataTableRow>
        </DataTableHead>
        <DataTableBody>
          {filtered.map((tx) => (
            <DataTableRow key={tx.id}>
              <DataTableCell className="font-mono text-xs">{tx.referenceCode}</DataTableCell>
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
                {formatMinorToCurrency(tx.amountMinor)}
              </DataTableCell>
              <DataTableCell className="text-right">
                {tx.status === "FAILED" ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      sileo.success({
                        title: "Transfer queued for retry",
                        description: `${tx.referenceCode} dispatched to settlement worker.`,
                      })
                    }
                  >
                    <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Retry
                  </Button>
                ) : (
                  <span className="text-xs text-gray-500">—</span>
                )}
              </DataTableCell>
            </DataTableRow>
          ))}
        </DataTableBody>
      </DataTable>
    </AdminShell>
  );
}
