"use client";

import * as React from "react";
import Link from "next/link";
import { Search, Users } from "lucide-react";
import { useAdminUsers } from "@/modules/api/admin";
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
import { AdminShell } from "@/ui/shells/admin-shell";
import { PageHeader } from "@/ui/shells/page-header";

export default function AdminUsersPage() {
  const [search, setSearch] = React.useState("");
  const [kycFilter, setKycFilter] = React.useState("ALL");

  const { data, isLoading, error, refetch } = useAdminUsers({
    search,
    kycStatus: kycFilter,
    page: 0,
    size: 25,
  });

  const users = data?.items ?? [];

  return (
    <AdminShell>
      <PageHeader
        title="Manage Users"
        subtitle="Inspect customer KYC status, dedicated salary accounts, and account freeze controls."
      />

      <div className="mb-6 grid grid-cols-1 gap-3 rounded-2xl border border-gray-100 bg-white p-4 sm:grid-cols-2">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gray-700"
            aria-hidden="true"
          />
          <Input
            aria-label="Search customers"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name or email..."
            className="pl-10"
          />
        </div>
        <SelectField
          aria-label="Filter by KYC status"
          value={kycFilter}
          onChange={(e) => setKycFilter(e.target.value)}
        >
          <option value="ALL">All KYC Statuses</option>
          <option value="APPROVED">Approved</option>
          <option value="PENDING_REVIEW">Pending Review</option>
          <option value="ACTION_REQUIRED">Action Required</option>
          <option value="REJECTED">Rejected</option>
        </SelectField>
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
                  <DataTableHeaderCell>Customer</DataTableHeaderCell>
                  <DataTableHeaderCell>Country</DataTableHeaderCell>
                  <DataTableHeaderCell>KYC Status</DataTableHeaderCell>
                  <DataTableHeaderCell>Account Status</DataTableHeaderCell>
                  <DataTableHeaderCell>DVA Provisioned</DataTableHeaderCell>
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
                    <DataTableCell>{u.countryCode ?? "—"}</DataTableCell>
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
                        {u.kycStatus.replaceAll("_", " ")}
                      </Badge>
                    </DataTableCell>
                    <DataTableCell>
                      <Badge variant={u.active ? "success" : "danger"}>
                        {u.active ? "Active" : "Suspended"}
                      </Badge>
                    </DataTableCell>
                    <DataTableCell>
                      <Badge variant={u.hasSalaryAccount ? "brand" : "neutral"}>
                        {u.hasSalaryAccount ? "Active" : "Pending"}
                      </Badge>
                    </DataTableCell>
                    <DataTableCell className="text-right">
                      <Button size="sm" variant="outline" asChild>
                        <Link href={`/admin/users/${u.id}`}>Manage</Link>
                      </Button>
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
        </>
      )}
    </AdminShell>
  );
}
