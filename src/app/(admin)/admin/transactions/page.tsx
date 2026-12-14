"use client";

import * as React from "react";
import Link from "next/link";
import { formatMinorToCurrency } from "@/lib/money";
import { formatAdminDateTime, mapAdminOperationBadge } from "@/modules/admin/utils";
import { useAdminAuditLogs, useAdminTransactions } from "@/modules/api/admin";
import { CategoryBadge, StatusBadge } from "@/ui/primitives/badge";
import { Card, CardContent, CardHeader, CardTitle, SurfaceFrame } from "@/ui/primitives/card";
import { SearchInput } from "@/ui/primitives/input";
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
import { AdminShell } from "@/ui/shells/admin-shell";
import { PageHeader } from "@/ui/shells/page-header";

function formatTxType(raw?: string | null): string {
  switch (raw) {
    case "SALARY_DEPOSIT":
      return "Salary Deposit";
    case "SPLIT_ALLOCATION":
      return "Wallet Split";
    case "SPLIT_PAYOUT_HOLD":
    case "BENEFICIARY_PAYOUT":
      return "Beneficiary Payout";
    case "SPLIT_PAYOUT_REVERSED":
      return "Payout Reversal";
    case "WALLET_MOVE_TO_SALARY":
    case "WALLET_RETURN":
      return "Wallet Move";
    case "MANUAL_ADJUSTMENT":
      return "Adjustment";
    default:
      return raw ? raw.replaceAll("_", " ") : "Transaction";
  }
}

function AdminTransactionsContent() {
  const [activeTab, setActiveTab] = React.useState<"transactions" | "audit">("transactions");
  const [txType, setTxType] = React.useState("ALL");
  const [txStatus, setTxStatus] = React.useState("ALL");
  const [txSearch, setTxSearch] = React.useState("");
  const [txPage, setTxPage] = React.useState(0);

  const [auditSearch, setAuditSearch] = React.useState("");
  const [auditPage, setAuditPage] = React.useState(0);

  const txQuery = useAdminTransactions({
    status: txStatus,
    search: txSearch,
    page: txPage,
    size: 15,
  });

  const auditQuery = useAdminAuditLogs(auditPage, 15);

  const rawTxItems = txQuery.data?.items ?? [];
  const txItems =
    txType === "ALL"
      ? rawTxItems
      : rawTxItems.filter((tx) => tx.transactionType === txType);

  const rawAuditItems = auditQuery.data?.items ?? [];
  const auditItems = rawAuditItems
    .map((entry, idx) => ({
      id: entry.id ?? entry.ID ?? `audit-${idx}`,
      action: entry.action ?? entry.Action ?? "EVENT",
      actorRole: entry.actorRole ?? entry.ActorRole ?? "SYSTEM",
      actorUserId: entry.actorUserId ?? entry.ActorID ?? null,
      entityType: entry.entityType ?? entry.EntityType ?? "ENTITY",
      entityId: entry.entityId ?? entry.EntityID ?? "",
      createdAt: entry.createdAt ?? entry.CreatedAt ?? "",
    }))
    .filter((entry) => {
      if (!auditSearch.trim()) return true;
      const q = auditSearch.trim().toLowerCase();
      return (
        entry.action.toLowerCase().includes(q) ||
        entry.entityType.toLowerCase().includes(q) ||
        entry.actorRole.toLowerCase().includes(q)
      );
    });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Ledger & Audit Log"
        subtitle="Inspect platform-wide double-entry transactions and immutable administrative audit events."
        actions={
          <SegmentedTabs
            ariaLabel="Switch ledger or audit view"
            value={activeTab}
            onChange={(val) => setActiveTab(val === "audit" ? "audit" : "transactions")}
            options={[
              { value: "transactions", label: "Transactions" },
              { value: "audit", label: "Audit Log" },
            ]}
          />
        }
      />

      {activeTab === "transactions" ? (
        <SurfaceFrame>
          <Card>
            <CardHeader className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <CardTitle>Platform Transactions</CardTitle>
                <div className="w-full sm:w-72">
                  <SearchInput
                    aria-label="Search transactions by reference, user, or description"
                    placeholder="Search ref, email, title..."
                    value={txSearch}
                    onChange={(e) => {
                      setTxSearch(e.target.value);
                      setTxPage(0);
                    }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <SegmentedTabs
                  ariaLabel="Filter by transaction type"
                  value={txType}
                  onChange={(val) => {
                    setTxType(val);
                    setTxPage(0);
                  }}
                  options={[
                    { value: "ALL", label: "All Types" },
                    { value: "SALARY_DEPOSIT", label: "Salaries" },
                    { value: "SPLIT_ALLOCATION", label: "Wallets" },
                    { value: "SPLIT_PAYOUT_HOLD", label: "Payouts" },
                    { value: "SPLIT_PAYOUT_REVERSED", label: "Reversals" },
                  ]}
                />

                <SegmentedTabs
                  ariaLabel="Filter by status"
                  value={txStatus}
                  onChange={(val) => {
                    setTxStatus(val);
                    setTxPage(0);
                  }}
                  options={[
                    { value: "ALL", label: "All Status" },
                    { value: "COMPLETED", label: "Completed" },
                    { value: "PENDING", label: "Pending" },
                    { value: "FAILED", label: "Failed" },
                    { value: "REVERSED", label: "Reversed" },
                  ]}
                />
              </div>
            </CardHeader>

            <CardContent>
              {txQuery.isLoading ? (
                <LoadingSkeleton rows={5} label="Loading platform transactions" />
              ) : txQuery.error ? (
                <ErrorBanner
                  title="Unable to load platform transactions"
                  message={
                    txQuery.error instanceof Error
                      ? txQuery.error.message
                      : "Failed to load transactions"
                  }
                  onRetry={() => void txQuery.refetch()}
                />
              ) : txItems.length === 0 ? (
                <EmptyState
                  title="No Transactions"
                  description="No platform ledger transactions matched your active filters."
                />
              ) : (
                <>
                  <ResponsiveDataView
                    desktopTable={
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Reference &amp; Title</TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {txItems.map((tx) => {
                            const badge = mapAdminOperationBadge(tx.status);
                            return (
                              <TableRow key={tx.id}>
                                <TableCell>
                                  <div className="font-medium text-black">{tx.description}</div>
                                  <div className="font-mono text-xs text-gray-700">
                                    {tx.referenceCode}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  {tx.customerId ? (
                                    <Link
                                      href={`/admin/users/${tx.customerId}`}
                                      className="font-medium text-brand-700 hover:underline"
                                    >
                                      {tx.customerName ?? tx.customerEmail ?? tx.customerId}
                                    </Link>
                                  ) : (
                                    <span>{tx.customerName ?? "—"}</span>
                                  )}
                                  {tx.customerEmail ? (
                                    <div className="text-xs text-gray-700">{tx.customerEmail}</div>
                                  ) : null}
                                </TableCell>
                                <TableCell>
                                  <CategoryBadge>{formatTxType(tx.transactionType)}</CategoryBadge>
                                </TableCell>
                                <TableCell>
                                  <StatusBadge status={badge.variant} label={badge.label} />
                                </TableCell>
                                <TableCell className="whitespace-nowrap text-xs text-gray-700">
                                  {formatAdminDateTime(tx.createdAt)}
                                </TableCell>
                                <TableCell className="tabular-money text-right font-semibold text-black">
                                  {formatMinorToCurrency(tx.amountMinor ?? 0, {
                                    currency: tx.currencyCode ?? "NGN",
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
                        {txItems.map((tx) => {
                          const badge = mapAdminOperationBadge(tx.status);
                          return (
                            <div
                              key={tx.id}
                              className="rounded-xl border border-gray-100 bg-white p-4"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <p className="font-medium text-black">{tx.description}</p>
                                  <p className="font-mono text-xs text-gray-700">
                                    {tx.referenceCode}
                                  </p>
                                </div>
                                <span className="tabular-money font-semibold text-black">
                                  {formatMinorToCurrency(tx.amountMinor ?? 0, {
                                    currency: tx.currencyCode ?? "NGN",
                                  })}
                                </span>
                              </div>
                              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-700">
                                <span>{tx.customerName ?? tx.customerEmail ?? "Customer"}</span>
                                <StatusBadge status={badge.variant} label={badge.label} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    }
                  />

                  <PaginationBar
                    page={txQuery.data?.page ?? 0}
                    totalPages={txQuery.data?.totalPages ?? 1}
                    totalItems={txQuery.data?.totalItems ?? txItems.length}
                    shownCount={txItems.length}
                    entityLabel="transactions"
                    onPageChange={setTxPage}
                  />
                </>
              )}
            </CardContent>
          </Card>
        </SurfaceFrame>
      ) : (
        <SurfaceFrame>
          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle>Immutable Audit Log</CardTitle>
              <div className="w-full sm:w-72">
                <SearchInput
                  aria-label="Search audit events by action or entity type"
                  placeholder="Search action or entity..."
                  value={auditSearch}
                  onChange={(e) => {
                    setAuditSearch(e.target.value);
                    setAuditPage(0);
                  }}
                />
              </div>
            </CardHeader>

            <CardContent>
              {auditQuery.isLoading ? (
                <LoadingSkeleton rows={5} label="Loading audit log entries" />
              ) : auditQuery.error ? (
                <ErrorBanner
                  title="Unable to load audit logs"
                  message={
                    auditQuery.error instanceof Error
                      ? auditQuery.error.message
                      : "Failed to load audit log"
                  }
                  onRetry={() => void auditQuery.refetch()}
                />
              ) : auditItems.length === 0 ? (
                <EmptyState
                  title="No audit events found"
                  description="Sensitive actions by customers, admins, and webhooks are recorded here."
                />
              ) : (
                <>
                  <ResponsiveDataView
                    desktopTable={
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Action</TableHead>
                            <TableHead>Actor</TableHead>
                            <TableHead>Entity</TableHead>
                            <TableHead>Timestamp</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {auditItems.map((entry) => (
                            <TableRow key={entry.id}>
                              <TableCell className="font-mono text-xs font-semibold text-black">
                                {entry.action}
                              </TableCell>
                              <TableCell>
                                <div className="text-sm font-medium text-black">
                                  {entry.actorRole}
                                </div>
                                {entry.actorUserId ? (
                                  <div className="font-mono text-[11px] text-gray-700">
                                    {entry.actorUserId}
                                  </div>
                                ) : null}
                              </TableCell>
                              <TableCell className="text-xs text-gray-850">
                                <span className="font-medium">{entry.entityType}</span>
                                {entry.entityId ? (
                                  <div className="font-mono text-[11px] text-gray-700">
                                    {entry.entityId}
                                  </div>
                                ) : null}
                              </TableCell>
                              <TableCell className="whitespace-nowrap text-xs text-gray-700">
                                {formatAdminDateTime(entry.createdAt)}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    }
                    mobileCards={
                      <div className="space-y-3">
                        {auditItems.map((entry) => (
                          <div
                            key={entry.id}
                            className="rounded-xl border border-gray-100 bg-white p-3.5 text-sm"
                          >
                            <p className="font-mono text-xs font-semibold text-black">
                              {entry.action}
                            </p>
                            <p className="mt-1 text-xs text-gray-700">
                              {entry.actorRole} • {entry.entityType}
                            </p>
                            <p className="mt-1 text-xs text-gray-700">
                              {formatAdminDateTime(entry.createdAt)}
                            </p>
                          </div>
                        ))}
                      </div>
                    }
                  />

                  <PaginationBar
                    page={auditQuery.data?.page ?? 0}
                    totalPages={auditQuery.data?.totalPages ?? 1}
                    totalItems={auditQuery.data?.totalItems ?? auditItems.length}
                    shownCount={auditItems.length}
                    entityLabel="audit events"
                    onPageChange={setAuditPage}
                  />
                </>
              )}
            </CardContent>
          </Card>
        </SurfaceFrame>
      )}
    </div>
  );
}

export default function AdminTransactionsPage() {
  return <AdminShell>{() => <AdminTransactionsContent />}</AdminShell>;
}
