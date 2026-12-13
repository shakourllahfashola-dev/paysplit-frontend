"use client";

import * as React from "react";
import { Info, Play } from "lucide-react";
import { sileo } from "sileo";
import { formatMinorToCurrency } from "@/lib/money";
import { useExecuteRunNowMutation, useRunNowPreview } from "@/modules/api/splits";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Dialog, DialogContent, ModalFooter } from "@/ui/primitives/dialog";
import { ErrorBanner, LoadingSkeleton } from "@/ui/primitives/state-feedback";

export function RunNowModal({
  open,
  onOpenChange,
  onExecuted,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onExecuted?: () => void;
}) {
  const { data: preview, isLoading, error, refetch } = useRunNowPreview(open);
  const executeRunNow = useExecuteRunNowMutation();
  const [execError, setExecError] = React.useState<string | null>(null);

  const handleExecute = async () => {
    if (!preview?.canRunNow) return;
    setExecError(null);
    try {
      const result = await executeRunNow.mutateAsync(preview.targetSalaryDepositId);
      sileo.success({
        title: "Split execution complete",
        description: `Allocated ${formatMinorToCurrency(result.totalAllocatedMinor)} cleanly.`,
      });
      onOpenChange(false);
      onExecuted?.();
    } catch (err) {
      setExecError(err instanceof Error ? err.message : "Failed to execute split.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Run Split Now"
        description="Preview deterministic priority execution against your splittable salary balance before committing."
      >
        {isLoading ? (
          <LoadingSkeleton rows={3} label="Loading split execution preview" />
        ) : error ? (
          <ErrorBanner
            title="Could not load preview"
            message={error instanceof Error ? error.message : "Failed to compute split preview."}
            onRetry={() => void refetch()}
          />
        ) : preview ? (
          <div className="space-y-4">
            {execError ? <ErrorBanner title="Split error" message={execError} /> : null}

            <div className="grid grid-cols-2 gap-3 rounded-xl border border-gray-100 bg-surface-subtle p-3.5 text-xs">
              <div>
                <p className="text-gray-600">Splittable Salary Balance</p>
                <p className="tabular-money mt-0.5 text-base font-bold text-black">
                  {formatMinorToCurrency(preview.splittableAvailableMinor, {
                    currency: preview.currencyCode,
                  })}
                </p>
              </div>
              <div>
                <p className="text-gray-600">Projected Remainder</p>
                <p className="tabular-money mt-0.5 text-base font-bold text-brand-700">
                  {formatMinorToCurrency(preview.projectedRemainderMinor, {
                    currency: preview.currencyCode,
                  })}
                </p>
              </div>
            </div>

            {preview.returnedWalletFundsExcludedMinor > 0 ? (
              <div className="flex items-start gap-2 rounded-xl border border-brand-200 bg-brand-50/70 p-3 text-xs text-brand-850">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                <p>
                  {formatMinorToCurrency(preview.returnedWalletFundsExcludedMinor)} moved back from
                  Wallets is excluded from splittable funds.
                </p>
              </div>
            ) : null}

            {!preview.canRunNow && preview.blockedReason ? (
              <div className="rounded-xl border border-warning-accent/30 bg-warning-bg p-3 text-xs text-warning-text">
                {preview.blockedReason}
              </div>
            ) : null}

            <ul className="max-h-60 space-y-2 overflow-y-auto">
              {preview.items.map((item) => (
                <li
                  key={item.splitRuleId}
                  className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 bg-white px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-black">
                        #{item.priority} {item.ruleName}
                      </span>
                      <Badge variant={item.destinationType === "WALLET" ? "brand" : "default"}>
                        {item.destinationType === "WALLET" ? "Wallet" : "Beneficiary"}
                      </Badge>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-gray-600">{item.destinationName}</p>
                  </div>
                  <div className="text-right">
                    <p className="tabular-money font-semibold text-black">
                      {formatMinorToCurrency(item.requestedAmountMinor)}
                    </p>
                    <p className={!item.willSkip ? "text-[11px] text-success-text" : "text-[11px] text-warning-text"}>
                      {!item.willSkip ? "Will fund" : item.skipReason ?? "Skip (insufficient)"}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <ModalFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="button"
            variant={preview?.canRunNow ? "primary" : "inactive"}
            disabled={!preview?.canRunNow}
            isLoading={executeRunNow.isPending}
            onClick={() => void handleExecute()}
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            Execute Split
          </Button>
        </ModalFooter>
      </DialogContent>
    </Dialog>
  );
}
