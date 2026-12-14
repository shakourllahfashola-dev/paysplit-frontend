"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronRight, Coins, Eye, Search, Upload, Users } from "lucide-react";
import { formatMinorToCurrency } from "@/lib/money";
import { useAdminOverview } from "@/modules/api/admin";
import type { UserProfileView } from "@/modules/contracts/types";
import {
  ActivityDirectionIcon,
  formatFigmaShortDate,
} from "@/ui/primitives/activity-row-helpers";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Card, CardContent } from "@/ui/primitives/card";
import { ErrorBanner, LoadingSkeleton } from "@/ui/primitives/state-feedback";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeaderCell,
  DataTableRow,
} from "@/ui/primitives/table";
import { AdminShell } from "@/ui/shells/admin-shell";

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

function AdminOverviewContent({ admin }: { admin: UserProfileView }) {
  const { data: overview, isLoading, error, refetch } = useAdminOverview();
  const [userSearch, setUserSearch] = React.useState("");
  const [paySearch, setPaySearch] = React.useState("");

  const formattedToday = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date());

  const recentUsers = (overview?.recentUsers ?? []).filter((u) => {
    if (!userSearch.trim()) return true;
    const q = userSearch.toLowerCase();
    return (
      u.firstName.toLowerCase().includes(q) ||
      u.lastName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q)
    );
  });

  const recentPayments = (overview?.recentSalaryPayments ?? []).filter((p) => {
    if (!paySearch.trim()) return true;
    const q = paySearch.toLowerCase();
    return (
      p.customerName.toLowerCase().includes(q) ||
      p.customerEmail.toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q)
    );
  });

  const verificationRate =
    overview && overview.totalUsers > 0
      ? Math.round((overview.verifiedUsers / overview.totalUsers) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-medium tracking-[-0.02em] text-black">
            {getTimeGreeting()}, {admin.firstName || "Admin"}!
          </h1>
          <p className="mt-1 text-xs text-gray-700">
            Admin Operations Overview • {formattedToday}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" size="md" asChild>
            <Link href="/admin/users">
              <Users className="h-4 w-4" aria-hidden="true" />
              Manage Users
            </Link>
          </Button>
          <Button variant="primary" size="md" asChild>
            <Link href="/admin/pay-in">
              <Coins className="h-4 w-4" aria-hidden="true" />
              Execute Test Pay-In
            </Link>
          </Button>
        </div>
      </div>

      {isLoading ? (
        <LoadingSkeleton rows={4} label="Loading admin operations overview" />
      ) : error || !overview ? (
        <ErrorBanner
          title="Could not load admin overview"
          message={error instanceof Error ? error.message : "Failed to fetch overview metrics."}
          onRetry={() => void refetch()}
        />
      ) : (
        <>
          {/* 4 Ice-Blue KPI Cards matching Figma Admin Overview */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="bg-kpi-ice rounded-[20px] border-brand-100/80">
              <CardContent className="flex h-full flex-col justify-between pt-5 pb-4">
                <div className="flex items-center justify-between text-xs text-gray-800">
                  <span>Total Users</span>
                  <ChevronRight className="h-4 w-4 text-gray-500" aria-hidden="true" />
                </div>
                <p className="tabular-money mt-3 text-3xl font-bold text-black">
                  {overview.totalUsers}
                </p>
                <div className="mt-3 flex items-center justify-between text-[11px]">
                  <span className="text-gray-700">Enrolled Customers</span>
                  <Link
                    href="/admin/users"
                    data-figma-brand="true"
                    className="font-semibold text-brand-500 hover:underline"
                  >
                    Browse/view all
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-kpi-ice rounded-[20px] border-brand-100/80">
              <CardContent className="flex h-full flex-col justify-between pt-5 pb-4">
                <div className="flex items-center justify-between text-xs text-gray-800">
                  <span>Verified Users</span>
                  <ChevronRight className="h-4 w-4 text-gray-500" aria-hidden="true" />
                </div>
                <p className="tabular-money mt-3 text-3xl font-bold text-black">
                  {overview.verifiedUsers}
                </p>
                <p className="mt-3 text-[11px] text-gray-700">
                  {verificationRate}% verification rate
                </p>
              </CardContent>
            </Card>

            <Card className="bg-kpi-ice rounded-[20px] border-brand-100/80">
              <CardContent className="flex h-full flex-col justify-between pt-5 pb-4">
                <div className="flex items-center justify-between text-xs text-gray-800">
                  <span>Pending Verification</span>
                  <ChevronRight className="h-4 w-4 text-gray-500" aria-hidden="true" />
                </div>
                <p className="tabular-money mt-3 text-3xl font-bold text-black">
                  {overview.pendingVerificationUsers}
                </p>
                <p className="mt-3 text-[11px] text-gray-700">Pending compliance ID review</p>
              </CardContent>
            </Card>

            <Card className="bg-kpi-ice rounded-[20px] border-brand-100/80">
              <CardContent className="flex h-full flex-col justify-between pt-5 pb-4">
                <div className="flex items-center justify-between text-xs text-gray-800">
                  <span>Total Salary Paid</span>
                  <ChevronRight className="h-4 w-4 text-gray-500" aria-hidden="true" />
                </div>
                <p className="tabular-money mt-3 text-3xl font-bold text-black">
                  {formatMinorToCurrency(overview.totalSalaryPaidMinor)}
                </p>
                <p className="mt-3 text-[11px] text-gray-700">
                  {overview.failedWebhooksCount} failed webhooks • {overview.pendingTransfersCount} pending
                </p>
              </CardContent>
            </Card>
          </div>

          {/* 2-Column Activity Panels matching Figma Admin Overview */}
          <div className="rounded-[24px] border border-gray-100 bg-white p-5 sm:p-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Recent Users Panel */}
              <div className="flex flex-col justify-between rounded-[20px] border border-gray-100 bg-white p-4 sm:p-5">
                <div>
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <h2 className="text-base font-medium text-black">Recent Users</h2>
                    <div className="relative">
                      <Search
                        className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-gray-500"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        aria-label="Search recent users"
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        placeholder="Search"
                        className="h-8 w-36 rounded-xl border border-gray-150 bg-white pr-3 pl-8 text-xs text-black placeholder:text-gray-500 focus:border-brand-500 focus:outline-none sm:w-44"
                      />
                    </div>
                  </div>

                  {recentUsers.length === 0 ? (
                    <p className="py-10 text-center text-xs text-gray-700">No customers found.</p>
                  ) : (
                    <DataTable>
                      <DataTableHead>
                        <DataTableRow>
                          <DataTableHeaderCell>Employee</DataTableHeaderCell>
                          <DataTableHeaderCell>Joined</DataTableHeaderCell>
                          <DataTableHeaderCell>Verification</DataTableHeaderCell>
                          <DataTableHeaderCell>Status</DataTableHeaderCell>
                          <DataTableHeaderCell className="text-right">Action</DataTableHeaderCell>
                        </DataTableRow>
                      </DataTableHead>
                      <DataTableBody>
                        {recentUsers.slice(0, 7).map((u) => (
                          <DataTableRow key={u.id}>
                            <DataTableCell>
                              <p className="font-medium text-black">
                                {u.firstName} {u.lastName}
                              </p>
                              <p className="max-w-[140px] truncate text-[11px] text-gray-700">
                                {u.email}
                              </p>
                            </DataTableCell>
                            <DataTableCell className="text-xs text-gray-700 whitespace-nowrap">
                              {formatFigmaShortDate(u.createdAt)}
                            </DataTableCell>
                            <DataTableCell className="text-xs font-medium text-gray-850">
                              {u.kycStatus === "APPROVED" ? "Verified" : u.kycStatus.replaceAll("_", " ")}
                            </DataTableCell>
                            <DataTableCell>
                              <Badge variant={u.active ? "success" : "danger"}>
                                {u.active ? "Active" : "Suspended"}
                              </Badge>
                            </DataTableCell>
                            <DataTableCell className="text-right">
                              <Link
                                href={`/admin/users/${u.id}`}
                                aria-label={`Inspect ${u.firstName} ${u.lastName}`}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-gray-700 hover:bg-gray-100 hover:text-black"
                              >
                                <Eye className="h-4 w-4" aria-hidden="true" />
                              </Link>
                            </DataTableCell>
                          </DataTableRow>
                        ))}
                      </DataTableBody>
                    </DataTable>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between text-xs text-gray-700">
                  <span>Showing {Math.min(7, recentUsers.length)} of {overview.totalUsers} activity entries</span>
                  <Link
                    href="/admin/users"
                    data-figma-brand="true"
                    className="inline-flex items-center gap-0.5 font-semibold text-brand-500 hover:underline"
                  >
                    View Full List
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              {/* Recent Salary Payment Panel */}
              <div className="flex flex-col justify-between rounded-[20px] border border-gray-100 bg-white p-4 sm:p-5">
                <div>
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <h2 className="text-base font-medium text-black">Recent Salary payment</h2>
                    <div className="relative">
                      <Search
                        className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-gray-500"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        aria-label="Search recent salary payments"
                        value={paySearch}
                        onChange={(e) => setPaySearch(e.target.value)}
                        placeholder="Search"
                        className="h-8 w-36 rounded-xl border border-gray-150 bg-white pr-3 pl-8 text-xs text-black placeholder:text-gray-500 focus:border-brand-500 focus:outline-none sm:w-44"
                      />
                    </div>
                  </div>

                  {recentPayments.length === 0 ? (
                    <p className="py-10 text-center text-xs text-gray-700">
                      No settled salary pay-ins recorded yet.
                    </p>
                  ) : (
                    <DataTable>
                      <DataTableHead>
                        <DataTableRow>
                          <DataTableHeaderCell>Employee</DataTableHeaderCell>
                          <DataTableHeaderCell>Pay ID</DataTableHeaderCell>
                          <DataTableHeaderCell>Status</DataTableHeaderCell>
                          <DataTableHeaderCell className="text-right">Amount</DataTableHeaderCell>
                          <DataTableHeaderCell className="text-right">Action</DataTableHeaderCell>
                        </DataTableRow>
                      </DataTableHead>
                      <DataTableBody>
                        {recentPayments.slice(0, 7).map((pay) => (
                          <DataTableRow key={pay.id}>
                            <DataTableCell>
                              <div className="flex items-center gap-2">
                                <ActivityDirectionIcon kind="wallet" />
                                <div className="min-w-0">
                                  <p className="truncate font-medium text-black">
                                    {pay.customerName}
                                  </p>
                                  <p className="max-w-[120px] truncate text-[11px] text-gray-700">
                                    {pay.customerEmail}
                                  </p>
                                </div>
                              </div>
                            </DataTableCell>
                            <DataTableCell className="font-mono text-xs text-gray-700">
                              pay-{pay.id.slice(0, 6)}
                            </DataTableCell>
                            <DataTableCell>
                              <Badge variant={pay.status === "FAILED" ? "danger" : "success"}>
                                {pay.status === "SETTLED" || pay.status === "COMPLETED"
                                  ? "Completed"
                                  : pay.status}
                              </Badge>
                            </DataTableCell>
                            <DataTableCell
                              data-figma-brand="true"
                              className="tabular-money text-right font-semibold text-brand-500"
                            >
                              {formatMinorToCurrency(pay.amountMinor, { currency: pay.currencyCode })}
                            </DataTableCell>
                            <DataTableCell className="text-right">
                              <Link
                                href="/admin/transactions"
                                aria-label={`Inspect ${pay.customerName} payment`}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-gray-700 hover:bg-gray-100 hover:text-black"
                              >
                                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                              </Link>
                            </DataTableCell>
                          </DataTableRow>
                        ))}
                      </DataTableBody>
                    </DataTable>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between text-xs text-gray-700">
                  <span>Showing {Math.min(7, recentPayments.length)} salary settlement entries</span>
                  <Link
                    href="/admin/transactions"
                    data-figma-brand="true"
                    className="inline-flex items-center gap-0.5 font-semibold text-brand-500 hover:underline"
                  >
                    View Full Ledger
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function AdminOverviewPage() {
  return <AdminShell>{(admin) => <AdminOverviewContent admin={admin} />}</AdminShell>;
}
