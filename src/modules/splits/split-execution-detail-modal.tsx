"use client";

import { formatMinorToCurrency } from "@/lib/money";
import { useSplitExecutionDetail } from "@/modules/api/splits";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Dialog, DialogContent, ModalFooter } from "@/ui/primitives/dialog";
import { ErrorBanner, LoadingSkeleton } from "@/ui/primitives/state-feedback";

export function SplitExecutionDetailModal({
  executionId,
  open,
  onOpenChange,
}: {
  executionId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { data: execution, isLoading, error, refetch } = useSplitExecutionDetail(
    open ? executionId : null
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Split Execution Breakdown"
        description={
          execution
            ? `Executed ${new Date(execution.startedAt).toLocaleString()} • Trigger: ${execution.triggerType.replaceAll("_", " ")}`
            : "Loading split breakdown..."
        }
      >
        {isLoading ? (
          <LoadingSkeleton rows={3} label="Loading execution items" />
        ) : error ? (
          <ErrorBanner
            title="Failed to load execution details"
            message={error instanceof Error ? error.message : "Could not fetch breakdown."}
            onRetry={() => void refetch()}
          />
        ) : execution ? (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2.5 rounded-xl border border-gray-100 bg-surface-subtle p-3 text-xs">
              <div>
                <p className="text-gray-700">Base Salary</p>
                <p className="tabular-money font-bold text-black">
                  {formatMinorToCurrency(execution.baseSalaryMinor, {
                    currency: execution.currencyCode,
                  })}
                </p>
              </div>
              <div>
                <p className="text-gray-700">Allocated</p>
                <p className="tabular-money font-bold text-brand-700">
                  {formatMinorToCurrency(execution.totalAllocatedMinor, {
                    currency: execution.currencyCode,
                  })}
                </p>
              </div>
              <div>
                <p className="text-gray-700">Remainder</p>
                <p className="tabular-money font-bold text-black">
                  {formatMinorToCurrency(execution.remainderMinor, {
                    currency: execution.currencyCode,
                  })}
                </p>
              </div>
            </div>

            <ul className="space-y-2">
              {execution.items.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col gap-2 rounded-xl border border-gray-100 p-3 text-xs sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-black">
                        #{item.priority} {item.ruleName}
                      </span>
                      <Badge
                        variant={
                          item.status === "SUCCEEDED"
                            ? "success"
                            : item.status === "FAILED"
                              ? "danger"
                              : "warning"
                        }
                      >
                        {item.status.replaceAll("_", " ")}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-[11px] text-gray-700">{item.destinationSubtitle}</p>
                    {item.skipOrFailureReason ? (
                      <p className="mt-1 text-[11px] text-danger-text">{item.skipOrFailureReason}</p>
                    ) : null}
                  </div>

                  <div className="text-right">
                    <span className="tabular-money font-semibold text-black">
                      {formatMinorToCurrency(item.allocatedAmountMinor || item.requestedAmountMinor, {
                        currency: execution.currencyCode,
                      })}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <ModalFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </ModalFooter>
      </DialogContent>
    </Dialog>
  );
}
