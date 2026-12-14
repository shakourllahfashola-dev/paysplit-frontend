"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, Info, Play } from "lucide-react";
import { sileo } from "sileo";
import { formatMinorToCurrency } from "@/lib/money";
import { useExecuteRunNowMutation, useRunNowPreview } from "@/modules/api/splits";
import type { SplitExecutionDetailResponse } from "@/modules/contracts/types";
import { CategoryBadge, StatusBadge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/ui/primitives/dialog";
import { ErrorBanner, LoadingSkeleton } from "@/ui/primitives/state-feedback";

interface RunNowModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCompleted?: (execution: SplitExecutionDetailResponse) => void;
}

function RunNowModalBody({
  onClose,
  onCompleted,
}: {
  onClose: () => void;
  onCompleted?: (execution: SplitExecutionDetailResponse) => void;
}) {
  const previewQuery = useRunNowPreview(true);
  const executeRunNow = useExecuteRunNowMutation();
  const [result, setResult] = React.useState<SplitExecutionDetailResponse | null>(null);

  const preview = previewQuery.data;
  const currency = preview?.currencyCode ?? "NGN";

  const handleConfirmRun = async () => {
    try {
      const detail = await executeRunNow.mutateAsync(preview?.targetSalaryDepositId ?? null);
      sileo.success({
        title: "Split execution submitted",
        description: `Allocated ${formatMinorToCurrency(detail.totalAllocatedMinor ?? 0, {
          currency: detail.currencyCode ?? "NGN",
        })}.`,
      });
      setResult(detail);
      onCompleted?.(detail);
    } catch (err) {
      sileo.error({
        title: "Split execution failed",
        description:
          err instanceof Error ? err.message : "Could not execute manual split right now.",
      });
    }
  };

  if (result) {
    return (
      <div className="mt-4 space-y-5">
        <div className="flex items-start gap-3 rounded-xl border border-success-accent/30 bg-success-bg p-4">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success-text" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-black">Split Execution Submitted</p>
            <p className="mt-1 text-xs text-gray-800">
              Allocated{" "}
              <strong className="tabular-money">
                {formatMinorToCurrency(result.totalAllocatedMinor ?? 0, {
                  currency: result.currencyCode ?? "NGN",
                })}
              </strong>{" "}
              across {(result.items ?? []).length} rule(s). Remaining salary balance:{" "}
              <strong className="tabular-money">
                {formatMinorToCurrency(result.remainderMinor ?? 0, {
                  currency: result.currencyCode ?? "NGN",
                })}
              </strong>
              .
            </p>
          </div>
        </div>

        <DialogFooter className="sm:justify-between">
          <Button type="button" variant="outline" size="md" onClick={onClose}>
            Close
          </Button>
          <Button type="button" variant="primary" size="md" asChild>
            <Link href={`/split-history?execution=${result.id}`} onClick={onClose}>
              View Execution Breakdown
            </Link>
          </Button>
        </DialogFooter>
      </div>
    );
  }

  return (
    <div className="mt-4 space-y-4">
      {previewQuery.isLoading ? (
        <LoadingSkeleton rows={3} label="Calculating split preview" />
      ) : previewQuery.isError ? (
        <ErrorBanner
          message={
            previewQuery.error instanceof Error
              ? previewQuery.error.message
              : "Could not calculate split preview."
          }
          onRetry={() => void previewQuery.refetch()}
        />
      ) : preview ? (
        <>
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-gray-150 bg-surface-subtle p-4 text-sm">
            <div>
              <p className="text-xs text-gray-700">Confirmed Splittable Salary</p>
              <p className="tabular-money mt-0.5 text-base font-bold text-black">
                {formatMinorToCurrency(preview.splittableAvailableMinor ?? 0, { currency })}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-700">Projected Remainder</p>
              <p className="tabular-money text-success-text mt-0.5 text-base font-bold">
                {formatMinorToCurrency(preview.projectedRemainderMinor ?? 0, { currency })}
              </p>
            </div>
          </div>

          {(preview.returnedWalletFundsExcludedMinor ?? 0) > 0 ? (
            <div className="flex items-start gap-2 rounded-xl border border-brand-150 bg-brand-50/70 px-3.5 py-2.5 text-xs text-gray-800">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
              <span>
                {formatMinorToCurrency(preview.returnedWalletFundsExcludedMinor ?? 0, {
                  currency,
                })}{" "}
                moved back from wallets is excluded from re-splitting and stays in your Salary
                Account.
              </span>
            </div>
          ) : null}

          {!preview.canRunNow ? (
            <div
              role="status"
              className="rounded-xl border border-warning-accent/40 bg-warning-bg px-4 py-3 text-sm text-warning-text"
            >
              {preview.blockedReason ??
                "No confirmed unallocated salary funds are available to split right now."}
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs font-medium text-gray-700">
                Execution Plan (evaluated in Priority 1 → 10 order)
              </p>
              <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
                {(preview.items ?? []).map((item) => {
                  const willAllocate = !item.willSkip && item.projectedAmountMinor > 0;
                  const willSkip = item.willSkip;
                  return (
                    <div
                      key={item.splitRuleId}
                      className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 bg-white px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-brand-50 px-1.5 py-0.5 text-[11px] font-semibold text-brand-700">
                            P{item.priority}
                          </span>
                          <p className="truncate text-sm font-semibold text-black">
                            {item.ruleName}
                          </p>
                          <CategoryBadge>
                            {item.destinationType === "WALLET" ? "Wallet" : "Beneficiary"}
                          </CategoryBadge>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-gray-700">
                          {item.destinationName} • Requested{" "}
                          {formatMinorToCurrency(item.requestedAmountMinor ?? 0, { currency })}
                        </p>
                        {item.skipReason ? (
                          <p className="mt-0.5 text-[11px] text-warning-text">{item.skipReason}</p>
                        ) : null}
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="tabular-money text-sm font-semibold text-black">
                          {formatMinorToCurrency(item.projectedAmountMinor ?? 0, { currency })}
                        </p>
                        <StatusBadge
                          status={willAllocate ? "completed" : willSkip ? "skipped" : "failed"}
                          label={willAllocate ? "Will Allocate" : willSkip ? "Skip" : "Unavailable"}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <DialogFooter className="border-t border-gray-100 pt-4 sm:justify-between">
            <Button type="button" variant="outline" size="md" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              size="md"
              disabled={!preview.canRunNow}
              isLoading={executeRunNow.isPending}
              onClick={() => void handleConfirmRun()}
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              Confirm & Run Split
            </Button>
          </DialogFooter>
        </>
      ) : null}
    </div>
  );
}

export function RunNowModal({ open, onOpenChange, onCompleted }: RunNowModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-[560px] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Run Salary Split Now</DialogTitle>
          <DialogDescription>
            Preview how your active rules will allocate confirmed unallocated salary funds before
            confirming.
          </DialogDescription>
        </DialogHeader>

        {open ? (
          <RunNowModalBody
            onClose={() => onOpenChange(false)}
            onCompleted={onCompleted}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
