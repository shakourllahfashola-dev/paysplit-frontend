"use client";

import * as React from "react";
import { Info, Play } from "lucide-react";
import { sileo } from "sileo";
import { formatBpsToPercent, formatMinorToCurrency } from "@/lib/money";
import { useFixtureStore } from "@/modules/preview/fixture-store";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Dialog, DialogContent, ModalFooter } from "@/ui/primitives/dialog";

export function RunNowModal({
  open,
  onOpenChange,
  onExecuted,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onExecuted?: () => void;
}) {
  const { salaryBalanceMinor, returnedExcludedMinor, rules, runManualSplitNow } = useFixtureStore();
  const [submitting, setSubmitting] = React.useState(false);

  const splittable = Math.max(0, salaryBalanceMinor - returnedExcludedMinor);
  const { projectedRows, runningRemaining } = React.useMemo(() => {
    const activeRules = rules
      .filter((r) => r.status === "ACTIVE")
      .sort((a, b) => a.priority - b.priority);
    return activeRules.reduce<{
      projectedRows: Array<{
        rule: (typeof activeRules)[number];
        requested: number;
        funded: boolean;
      }>;
      runningRemaining: number;
    }>(
      (acc, rule) => {
        const requested =
          rule.allocationType === "PERCENTAGE" && rule.percentageBps
            ? Math.floor((splittable * rule.percentageBps) / 10_000)
            : rule.fixedAmountMinor ?? 0;
        const funded = requested > 0 && acc.runningRemaining >= requested;
        return {
          projectedRows: [...acc.projectedRows, { rule, requested, funded }],
          runningRemaining: funded ? acc.runningRemaining - requested : acc.runningRemaining,
        };
      },
      { projectedRows: [], runningRemaining: splittable }
    );
  }, [rules, splittable]);

  const anyFunded = projectedRows.some((r) => r.funded);

  const handleExecute = async () => {
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 250));
    const exec = runManualSplitNow();
    setSubmitting(false);
    sileo.success({
      title: "Split execution complete",
      description: `Allocated ${formatMinorToCurrency(exec.totalAllocatedMinor)} across ${exec.items.filter((i) => i.status === "SUCCEEDED").length} rule(s).`,
    });
    onOpenChange(false);
    onExecuted?.();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Run Split Now"
        description="Preview deterministic priority execution against your splittable salary balance before committing."
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-gray-100 bg-surface-subtle p-3.5 text-xs">
            <div>
              <p className="text-gray-600">Splittable Salary Balance</p>
              <p className="tabular-money mt-0.5 text-base font-bold text-black">
                {formatMinorToCurrency(splittable)}
              </p>
            </div>
            <div>
              <p className="text-gray-600">Projected Remainder</p>
              <p className="tabular-money mt-0.5 text-base font-bold text-brand-700">
                {formatMinorToCurrency(runningRemaining)}
              </p>
            </div>
          </div>

          {returnedExcludedMinor > 0 ? (
            <div className="flex items-start gap-2 rounded-xl border border-brand-200 bg-brand-50/70 p-3 text-xs text-brand-850">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
              <p>
                {formatMinorToCurrency(returnedExcludedMinor)} moved back from Wallets is excluded from splittable funds.
              </p>
            </div>
          ) : null}

          <ul className="max-h-60 space-y-2 overflow-y-auto">
            {projectedRows.map(({ rule, requested, funded }) => (
              <li
                key={rule.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 bg-white px-3.5 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-black">#{rule.priority} {rule.name}</span>
                    <Badge variant={rule.destinationType === "WALLET" ? "brand" : "default"}>
                      {rule.destinationType === "WALLET" ? "Wallet" : "Beneficiary"}
                    </Badge>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-gray-600">
                    {rule.destinationName} •{" "}
                    {rule.allocationType === "PERCENTAGE" && rule.percentageBps
                      ? formatBpsToPercent(rule.percentageBps)
                      : formatMinorToCurrency(rule.fixedAmountMinor ?? 0)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="tabular-money font-semibold text-black">
                    {formatMinorToCurrency(requested)}
                  </p>
                  <p className={funded ? "text-[11px] text-success-text" : "text-[11px] text-warning-text"}>
                    {funded ? "Will fund" : "Skip (insufficient)"}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <ModalFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="button"
            variant={anyFunded ? "primary" : "inactive"}
            disabled={!anyFunded}
            isLoading={submitting}
            onClick={handleExecute}
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            Execute Split
          </Button>
        </ModalFooter>
      </DialogContent>
    </Dialog>
  );
}
