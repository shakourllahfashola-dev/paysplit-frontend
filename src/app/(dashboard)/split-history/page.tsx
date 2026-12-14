"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronRight, GitFork, History, Play } from "lucide-react";
import { formatMinorToCurrency } from "@/lib/money";
import { useOnboardingStatus } from "@/modules/api/onboarding";
import { useSplitHistory } from "@/modules/api/splits";
import type { UserProfileView } from "@/modules/contracts/types";
import { KycLockedState } from "@/modules/destinations/kyc-locked-state";
import { RunNowModal } from "@/modules/splits/run-now-modal";
import {
  mapExecutionStatusToBadge,
  SplitExecutionDetailModal,
} from "@/modules/splits/split-execution-detail-modal";
import { CategoryBadge, StatusBadge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Card, CardContent, CardHeader, CardTitle, SurfaceFrame } from "@/ui/primitives/card";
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

type ExecutionFilter = "ALL" | "COMPLETED" | "IN_PROGRESS" | "PARTIALLY_COMPLETED" | "FAILED";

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

function SplitHistoryInner({ user }: { user: UserProfileView }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryExecutionId = searchParams.get("execution");

  const [statusFilter, setStatusFilter] = React.useState<ExecutionFilter>("ALL");
  const [page, setPage] = React.useState(0);
  const [selectedExecutionId, setSelectedExecutionId] = React.useState<string | null>(null);
  const [runNowOpen, setRunNowOpen] = React.useState(false);

  const onboardingQuery = useOnboardingStatus();
  const onboarding = onboardingQuery.data;
  const kycStatus = onboarding?.kycStatus ?? user.kycStatus;
  const unlocked =
    kycStatus === "APPROVED" &&
    (onboarding && typeof onboarding.salaryAccountProvisioned === "boolean"
      ? onboarding.salaryAccountProvisioned
      : true);

  const historyQuery = useSplitHistory(page, 10);
  const activeExecutionId = selectedExecutionId ?? queryExecutionId;

  const history = historyQuery.data;
  const rawExecutions = history?.items ?? [];
  const executions =
    statusFilter === "ALL"
      ? rawExecutions
      : rawExecutions.filter((exec) => exec.status === statusFilter);

  const handleCloseDetail = (nextOpen: boolean) => {
    if (nextOpen) {
      return;
    }
    setSelectedExecutionId(null);
    if (queryExecutionId) {
      router.replace("/split-history");
    }
  };

  return (
    <>
      <PageHeader
        title="Split History"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Split Rules", href: "/split-rules" },
          { label: "Split History" },
        ]}
        actions={
          unlocked ? (
            <>
              <Button variant="outline" size="md" asChild>
                <Link href="/split-rules">
                  <GitFork className="h-4 w-4" aria-hidden="true" />
                  Manage Split Rules
                </Link>
              </Button>
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={() => setRunNowOpen(true)}
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                Run Split Now
              </Button>
            </>
          ) : null
        }
      />

      {!unlocked ? (
        <KycLockedState
          kycStatus={kycStatus}
          salaryProvisioned={onboarding?.salaryAccountProvisioned}
        />
      ) : (
        <SurfaceFrame>
          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle>Execution Log</CardTitle>

              <SegmentedTabs
                ariaLabel="Filter split executions by status"
                value={statusFilter}
                onChange={(nextStatus) => {
                  setStatusFilter(nextStatus);
                  setPage(0);
                }}
                options={[
                  { value: "ALL", label: "All" },
                  { value: "COMPLETED", label: "Completed" },
                  { value: "IN_PROGRESS", label: "In Progress" },
                  { value: "PARTIALLY_COMPLETED", label: "Partial" },
                  { value: "FAILED", label: "Failed" },
                ]}
              />
            </CardHeader>

            <CardContent>
              {historyQuery.isLoading ? (
                <LoadingSkeleton rows={4} label="Loading split executions" />
              ) : historyQuery.isError ? (
                <ErrorBanner
                  message={
                    historyQuery.error instanceof Error
                      ? historyQuery.error.message
                      : "Unable to load split execution history."
                  }
                  onRetry={() => void historyQuery.refetch()}
                />
              ) : executions.length === 0 ? (
                <EmptyState
                  icon={<History className="h-5 w-5" aria-hidden="true" />}
                  title="No split executions yet"
                  description="Automatic salary pay-ins and manual Run Now executions will appear here with full per-rule breakdowns."
                  action={
                    <Button variant="primary" size="md" asChild>
                      <Link href="/split-rules">Review Split Rules</Link>
                    </Button>
                  }
                />
              ) : (
                <>
                  <ResponsiveDataView
                    desktopTable={
                      <Table>
                        <TableHeader>
                          <TableRow className="hover:bg-transparent">
                            <TableHead>Date</TableHead>
                            <TableHead>Trigger</TableHead>
                            <TableHead>Base Salary</TableHead>
                            <TableHead>Total Allocated</TableHead>
                            <TableHead>Remainder</TableHead>
                            <TableHead>Rules</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Details</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {executions.map((exec) => {
                            const currency = exec.currencyCode ?? "NGN";
                            const isAuto = exec.triggerType === "AUTOMATIC_PAYIN";
                            return (
                              <TableRow
                                key={exec.id}
                                className="cursor-pointer"
                                onClick={() => setSelectedExecutionId(exec.id)}
                              >
                                <TableCell className="text-xs text-gray-700">
                                  {formatDateTime(exec.startedAt)}
                                </TableCell>
                                <TableCell>
                                  <CategoryBadge>
                                    {isAuto ? "Automatic Pay-In" : "Manual Run Now"}
                                  </CategoryBadge>
                                </TableCell>
                                <TableCell className="tabular-money font-medium text-black">
                                  {formatMinorToCurrency(exec.baseSalaryMinor ?? 0, { currency })}
                                </TableCell>
                                <TableCell className="tabular-money font-semibold text-brand-700">
                                  {formatMinorToCurrency(exec.totalAllocatedMinor ?? 0, {
                                    currency,
                                  })}
                                </TableCell>
                                <TableCell className="tabular-money text-success-text font-medium">
                                  {formatMinorToCurrency(exec.remainderMinor ?? 0, { currency })}
                                </TableCell>
                                <TableCell className="text-xs text-gray-700">
                                  {exec.itemCount} rule{exec.itemCount === 1 ? "" : "s"}
                                </TableCell>
                                <TableCell>
                                  <StatusBadge
                                    status={mapExecutionStatusToBadge(exec.status)}
                                    label={exec.status?.replaceAll("_", " ")}
                                  />
                                </TableCell>
                                <TableCell className="text-right">
                                  <button
                                    type="button"
                                    aria-label={`Inspect split execution ${exec.id}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedExecutionId(exec.id);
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
                        {executions.map((exec) => {
                          const currency = exec.currencyCode ?? "NGN";
                          const isAuto = exec.triggerType === "AUTOMATIC_PAYIN";
                          return (
                            <button
                              key={exec.id}
                              type="button"
                              onClick={() => setSelectedExecutionId(exec.id)}
                              className="w-full rounded-xl border border-gray-100 bg-surface-subtle p-4 text-left transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-brand-600"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <CategoryBadge>
                                    {isAuto ? "Automatic Pay-In" : "Manual Run Now"}
                                  </CategoryBadge>
                                  <p className="mt-1.5 text-xs text-gray-700">
                                    {formatDateTime(exec.startedAt)}
                                  </p>
                                </div>
                                <StatusBadge
                                  status={mapExecutionStatusToBadge(exec.status)}
                                  label={exec.status?.replaceAll("_", " ")}
                                />
                              </div>

                              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-gray-100 pt-3 text-xs">
                                <div>
                                  <span className="text-gray-700">Allocated</span>
                                  <p className="tabular-money font-bold text-black">
                                    {formatMinorToCurrency(exec.totalAllocatedMinor ?? 0, {
                                      currency,
                                    })}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <span className="text-gray-700">Remainder</span>
                                  <p className="tabular-money text-success-text font-semibold">
                                    {formatMinorToCurrency(exec.remainderMinor ?? 0, { currency })}
                                  </p>
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    }
                  />

                  <PaginationBar
                    page={history?.page ?? 0}
                    totalPages={Math.max(history?.totalPages ?? 1, 1)}
                    totalItems={history?.totalItems ?? executions.length}
                    shownCount={executions.length}
                    entityLabel="split executions"
                    onPageChange={setPage}
                  />
                </>
              )}
            </CardContent>
          </Card>
        </SurfaceFrame>
      )}

      <SplitExecutionDetailModal
        executionId={activeExecutionId}
        open={Boolean(activeExecutionId)}
        onOpenChange={handleCloseDetail}
      />

      <RunNowModal
        open={runNowOpen}
        onOpenChange={setRunNowOpen}
        onCompleted={(exec) => {
          if (exec.id) {
            setSelectedExecutionId(exec.id);
          }
        }}
      />
    </>
  );
}

export default function SplitHistoryPage() {
  return (
    <CustomerShell>
      {(user) => (
        <React.Suspense
          fallback={<LoadingSkeleton rows={5} label="Loading split history" />}
        >
          <SplitHistoryInner user={user} />
        </React.Suspense>
      )}
    </CustomerShell>
  );
}
