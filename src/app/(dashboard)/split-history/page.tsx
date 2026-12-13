"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Eye, GitFork } from "lucide-react";
import { formatMinorToCurrency } from "@/lib/money";
import { useSplitHistory } from "@/modules/api/splits";
import { SplitExecutionDetailModal } from "@/modules/splits/split-execution-detail-modal";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Card, CardContent } from "@/ui/primitives/card";
import { EmptyStateCard, ErrorBanner, LoadingSkeleton } from "@/ui/primitives/state-feedback";
import { CustomerShell } from "@/ui/shells/customer-shell";
import { PageHeader } from "@/ui/shells/page-header";

export default function SplitHistoryPage() {
  const { data, isLoading, error, refetch } = useSplitHistory(0, 20);
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const executions = data?.items ?? [];

  return (
    <CustomerShell>
      <PageHeader
        title="Split Execution History"
        breadcrumbs={[
          { label: "Split Rules", href: "/split-rules" },
          { label: "Execution History" },
        ]}
        actions={
          <Button variant="outline" asChild>
            <Link href="/split-rules">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Rules
            </Link>
          </Button>
        }
      />

      {isLoading ? (
        <LoadingSkeleton rows={4} label="Loading split execution history" />
      ) : error ? (
        <ErrorBanner
          title="Could not load split history"
          message={error instanceof Error ? error.message : "Failed to fetch split executions."}
          onRetry={() => void refetch()}
        />
      ) : executions.length === 0 ? (
        <EmptyStateCard
          icon={<GitFork className="h-5 w-5" aria-hidden="true" />}
          title="No split runs yet"
          description="Automatic payroll splits and manual Run Now executions appear here with per-rule outcomes."
        />
      ) : (
        <div className="space-y-3">
          {executions.map((exec) => (
            <Card key={exec.id}>
              <CardContent className="flex flex-col gap-4 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-semibold text-black">
                      {exec.triggerType === "AUTOMATIC_PAYIN"
                        ? "Automatic Deposit Split"
                        : "Manual Run Now"}
                    </h2>
                    <Badge
                      variant={
                        exec.status === "COMPLETED"
                          ? "success"
                          : exec.status === "FAILED"
                            ? "danger"
                            : "warning"
                      }
                    >
                      {exec.status.replaceAll("_", " ")}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-gray-700">
                    {new Date(exec.startedAt).toLocaleString()} • {exec.itemCount} evaluated rules
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
                  <div className="text-left text-xs sm:text-right">
                    <p className="tabular-money font-bold text-black">
                      {formatMinorToCurrency(exec.totalAllocatedMinor, {
                        currency: exec.currencyCode,
                      })}{" "}
                      allocated
                    </p>
                    <p className="tabular-money text-gray-700">
                      Remainder:{" "}
                      {formatMinorToCurrency(exec.remainderMinor, {
                        currency: exec.currencyCode,
                      })}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedId(exec.id)}
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    Inspect
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <SplitExecutionDetailModal
        executionId={selectedId}
        open={Boolean(selectedId)}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
      />
    </CustomerShell>
  );
}
