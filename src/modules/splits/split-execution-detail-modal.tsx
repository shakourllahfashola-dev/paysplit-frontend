"use client";

import { RotateCw } from "lucide-react";
import { sileo } from "sileo";
import { formatMinorToCurrency } from "@/lib/money";
import type { SplitExecutionSummaryView } from "@/modules/contracts/types";
import { useFixtureStore } from "@/modules/preview/fixture-store";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Dialog, DialogContent, ModalFooter } from "@/ui/primitives/dialog";

export function SplitExecutionDetailModal({
  execution,
  open,
  onOpenChange,
}: {
  execution: SplitExecutionSummaryView | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { retryExecutionItem } = useFixtureStore();

  if (!execution) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Split Execution Breakdown"
        description={`Executed ${new Date(execution.createdAt).toLocaleString()} • Trigger: ${execution.triggerType.replaceAll("_", " ")}`}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2.5 rounded-xl border border-gray-100 bg-surface-subtle p-3 text-xs">
            <div>
              <p className="text-gray-600">Base Salary</p>
              <p className="tabular-money font-bold text-black">
                {formatMinorToCurrency(execution.baseSalaryMinor)}
              </p>
            </div>
            <div>
              <p className="text-gray-600">Allocated</p>
              <p className="tabular-money font-bold text-brand-700">
                {formatMinorToCurrency(execution.totalAllocatedMinor)}
              </p>
            </div>
            <div>
              <p className="text-gray-600">Remainder</p>
              <p className="tabular-money font-bold text-black">
                {formatMinorToCurrency(execution.remainderMinor)}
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
                      #{item.prioritySnapshot} {item.ruleNameSnapshot}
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
                  <p className="mt-0.5 text-[11px] text-gray-600">{item.destinationSubtitleSnapshot}</p>
                  {item.skipOrFailureReason ? (
                    <p className="mt-1 text-[11px] text-danger-text">{item.skipOrFailureReason}</p>
                  ) : null}
                </div>

                <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                  <span className="tabular-money font-semibold text-black">
                    {formatMinorToCurrency(item.allocatedAmountMinor || item.requestedAmountMinor)}
                  </span>
                  {item.status === "FAILED" ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        retryExecutionItem(execution.id, item.id);
                        sileo.success({
                          title: "Payout retried",
                          description: `${item.destinationNameSnapshot} transfer succeeded.`,
                        });
                      }}
                    >
                      <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                      Retry Payout
                    </Button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </div>

        <ModalFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </ModalFooter>
      </DialogContent>
    </Dialog>
  );
}
