"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronRight, Eye, Search, Users } from "lucide-react";
import { useAdminOverview, useAdminUsers } from "@/modules/api/admin";
import { formatFigmaDateTime } from "@/ui/primitives/activity-row-helpers";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Card, CardContent } from "@/ui/primitives/card";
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
import { AdminShell } from "@/ui/shells/admin-shell";
import { PageHeader } from "@/ui/shells/page-header";

export default function AdminUsersPage() {
  const [search, setSearch] = React.useState("");
  const [quickTab, setQuickTab] = React.useState<"ALL" | "VERIFIED" | "UNVERIFIED">("ALL");
  const [kycFilter, setKycFilter] = React.useState("ALL");
  const [page, setPage] = React.useState(0);

  const effectiveKyc =
    quickTab === "VERIFIED" ? "APPROVED" : kycFilter !== "ALL" ? kycFilter : "ALL";

  const { data: overview } = useAdminOverview();
  const { data, isLoading, error, refetch } = useAdminUsers({
    search,
    kycStatus: effectiveKyc,
    page,
    size: 10,
  });

  const allItems = data?.items ?? [];
  const users =
    quickTab === "UNVERIFIED"
      ? allItems.filter((u) => u.kycStatus !== "APPROVED")
      : allItems;

  const verificationRate =
    overview && overview.totalUsers > 0
      ? Math.round((overview.verifiedUsers / overview.totalUsers) * 100)
      : 0;

  return (
    <AdminShell>
      <PageHeader
        title="Users"
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Manage Users" },
        ]}
      />

      {overview ? (
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card className="bg-kpi-ice rounded-[20px] border-brand-100/80">
            <CardContent className="pt-5 pb-4">
              <div className="flex items-center justify-between text-xs text-gray-800">
                <span>Total Users</span>
                <ChevronRight className="h-4 w-4 text-gray-500" aria-hidden="true" />
              </div>
              <p className="tabular-money mt-3 text-3xl font-bold text-black">
                {overview.totalUsers}
              </p>
              <p className="mt-2 text-[11px] text-gray-700">Enrolled Customers</p>
            </CardContent>
          </Card>

          <Card className="bg-kpi-ice rounded-[20px] border-brand-100/80">
            <CardContent className="pt-5 pb-4">
              <div className="flex items-center justify-between text-xs text-gray-800">
                <span>Verified Users</span>
                <ChevronRight className="h-4 w-4 text-gray-500" aria-hidden="true" />
              </div>
              <p className="tabular-money mt-3 text-3xl font-bold text-black">
                {overview.verifiedUsers}
              </p>
              <p className="mt-2 text-[11px] text-gray-700">{verificationRate}% verification rate</p>
            </CardContent>
          </Card>

          <Card className="bg-kpi-ice rounded-[20px] border-brand-100/80">
            <CardContent className="pt-5 pb-4">
              <div className="flex items-center justify-between text-xs text-gray-800">
                <span>Pending Verification</span>
                <ChevronRight className="h-4 w-4 text-gray-500" aria-hidden="true" />
              </div>
              <p className="tabular-money mt-3 text-3xl font-bold text-black">
                {overview.pendingVerificationUsers}
              </p>
              <p className="mt-2 text-[11px] text-gray-700">Pending compliance ID review</p>
            </CardContent>
          </Card>
        </div>
      ) : null}

      <div className="rounded-[24px] border border-gray-100 bg-white p-5 sm:p-6">
        <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="text-base font-medium text-black">All Employees</h2>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gray-500"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search customers"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(0);
                }}
                placeholder="Search"
                className="h-9 w-48 rounded-xl border border-gray-150 bg-white pr-3 pl-9 text-xs text-black placeholder:text-gray-500 focus:border-brand-500 focus:outline-none sm:w-56"
              />
            </div>

            <Tabs
              ariaLabel="Quick user verification filter"
              value={quickTab}
              onChange={(id) => {
                setQuickTab(id as "ALL" | "VERIFIED" | "UNVERIFIED");
                setPage(0);
              }}
              options={[
                { id: "ALL", label: "All" },
                { id: "VERIFIED", label: "Verified" },
                { id: "UNVERIFIED", label: "Unverified" },
              ]}
            />

            <SelectField
              aria-label="Filter by KYC status"
              value={kycFilter}
              onChange={(e) => {
                setKycFilter(e.target.value);
                setQuickTab("ALL");
                setPage(0);
              }}
              className="h-9 w-40 rounded-xl text-xs"
            >
              <option value="ALL">All KYC Statuses</option>
              <option value="APPROVED">Approved</option>
              <option value="PENDING_REVIEW">Pending Review</option>
              <option value="ACTION_REQUIRED">Action Required</option>
              <option value="REJECTED">Rejected</option>
            </SelectField>
          </div>
        </div>

        {isLoading ? (
          <LoadingSkeleton rows={4} label="Loading customers" />
        ) : error ? (
          <ErrorBanner
            title="Could not load customers"
            message={error instanceof Error ? error.message : "Users query failed."}
            onRetry={() => void refetch()}
          />
        ) : users.length === 0 ? (
          <EmptyStateCard
            icon={<Users className="h-5 w-5" aria-hidden="true" />}
            title="No matching customers"
            description="Clear search or KYC status filters to view all platform customers."
          />
        ) : (
          <>
            <div className="hidden md:block">
              <DataTable>
                <DataTableHead>
                  <DataTableRow>
                    <DataTableHeaderCell>Employee</DataTableHeaderCell>
                    <DataTableHeaderCell>Country</DataTableHeaderCell>
                    <DataTableHeaderCell>Date Joined</DataTableHeaderCell>
                    <DataTableHeaderCell>KYC Verification</DataTableHeaderCell>
                    <DataTableHeaderCell>Salary Account</DataTableHeaderCell>
                    <DataTableHeaderCell>Status</DataTableHeaderCell>
                    <DataTableHeaderCell className="text-right">Action</DataTableHeaderCell>
                  </DataTableRow>
                </DataTableHead>
                <DataTableBody>
                  {users.map((u) => (
                    <DataTableRow key={u.id}>
                      <DataTableCell>
                        <p className="font-semibold text-black">
                          {u.firstName} {u.lastName}
                        </p>
                        <p className="text-[11px] text-gray-700">{u.email}</p>
                      </DataTableCell>
                      <DataTableCell>{u.countryCode ?? "Nigeria"}</DataTableCell>
                      <DataTableCell className="text-xs text-gray-700">
                        {formatFigmaDateTime(u.createdAt)}
                      </DataTableCell>
                      <DataTableCell>
                        <Badge
                          variant={
                            u.kycStatus === "APPROVED"
                              ? "success"
                              : u.kycStatus === "REJECTED"
                                ? "danger"
                                : "warning"
                          }
                        >
                          {u.kycStatus === "APPROVED" ? "Verified" : u.kycStatus.replaceAll("_", " ")}
                        </Badge>
                      </DataTableCell>
                      <DataTableCell>
                        <Badge variant={u.hasSalaryAccount ? "brand" : "neutral"}>
                          {u.hasSalaryAccount ? "Provisioned" : "Pending"}
                        </Badge>
                      </DataTableCell>
                      <DataTableCell>
                        <Badge variant={u.active ? "success" : "danger"}>
                          {u.active ? "Active" : "Suspended"}
                        </Badge>
                      </DataTableCell>
                      <DataTableCell className="text-right">
                        <div className="inline-flex items-center gap-2">
                          {u.kycStatus === "APPROVED" && u.hasSalaryAccount ? (
                            <Button size="sm" variant="primary" asChild>
                              <Link href="/admin/pay-in">Pay salary</Link>
                            </Button>
                          ) : null}
                          <Link
                            href={`/admin/users/${u.id}`}
                            aria-label={`Manage ${u.firstName} ${u.lastName}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-gray-150 text-gray-700 hover:bg-gray-50 hover:text-black"
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </Link>
                        </div>
                      </DataTableCell>
                    </DataTableRow>
                  ))}
                </DataTableBody>
              </DataTable>
            </div>

            <div className="space-y-3 md:hidden">
              {users.map((u) => (
                <div key={u.id} className="rounded-2xl border border-gray-100 bg-white p-4 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-black">
                        {u.firstName} {u.lastName}
                      </p>
                      <p className="text-gray-700">{u.email}</p>
                    </div>
                    <Badge variant={u.kycStatus === "APPROVED" ? "success" : "warning"}>
                      {u.kycStatus}
                    </Badge>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-2.5">
                    <span className="text-gray-700">{u.active ? "Active" : "Suspended"}</span>
                    <Button size="sm" variant="outline" asChild>
                      <Link href={`/admin/users/${u.id}`}>Review</Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <PaginationBar
              page={data?.page ?? 0}
              totalPages={data?.totalPages ?? 1}
              shownCount={users.length}
              totalItems={data?.totalItems ?? users.length}
              onPageChange={setPage}
            />
          </>
        )}
      </div>
    </AdminShell>
  );
}
