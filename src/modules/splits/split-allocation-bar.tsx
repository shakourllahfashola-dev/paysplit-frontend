import { formatMinorToCurrency } from "@/lib/money";
import type { SplitRuleView } from "@/modules/contracts/types";

export function SplitAllocationBar({
  rules,
  salaryBaselineMinor,
}: {
  rules: SplitRuleView[];
  salaryBaselineMinor: number;
}) {
  const active = rules.filter((r) => r.status === "ACTIVE");
  const walletTotal = active
    .filter((r) => r.destinationType === "WALLET")
    .reduce((acc, r) => acc + r.estimatedAmountMinor, 0);
  const benTotal = active
    .filter((r) => r.destinationType === "BENEFICIARY")
    .reduce((acc, r) => acc + r.estimatedAmountMinor, 0);

  const walletPct = salaryBaselineMinor > 0 ? Math.min(100, (walletTotal / salaryBaselineMinor) * 100) : 0;
  const benPct =
    salaryBaselineMinor > 0
      ? Math.min(100 - walletPct, (benTotal / salaryBaselineMinor) * 100)
      : 0;
  const totalPct = Math.round(
    salaryBaselineMinor > 0 ? ((walletTotal + benTotal) / salaryBaselineMinor) * 100 : 0
  );
  const overCommitted = walletTotal + benTotal > salaryBaselineMinor && salaryBaselineMinor > 0;

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-gray-700">Estimated Split Against Expected Salary</p>
          <p className="tabular-money mt-0.5 text-lg font-bold text-black">
            {formatMinorToCurrency(walletTotal + benTotal)}{" "}
            <span className="text-xs font-normal text-gray-600">
              of {formatMinorToCurrency(salaryBaselineMinor)} ({totalPct}%)
            </span>
          </p>
        </div>
        {overCommitted ? (
          <span className="rounded-full bg-warning-bg px-2.5 py-1 text-xs font-semibold text-warning-text">
            Exceeds 100% — lower-priority rules will skip cleanly
          </span>
        ) : (
          <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">
            {formatMinorToCurrency(Math.max(0, salaryBaselineMinor - walletTotal - benTotal))} Unallocated
          </span>
        )}
      </div>

      <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-gray-100">
        <div
          style={{ width: `${walletPct}%` }}
          className="h-full bg-brand-500 transition-all"
          title="Internal Wallets"
        />
        <div
          style={{ width: `${benPct}%` }}
          className="h-full bg-black transition-all"
          title="External Beneficiaries"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-5 text-xs text-gray-700">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-brand-500" aria-hidden="true" />
          Internal Wallets ({formatMinorToCurrency(walletTotal)})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-black" aria-hidden="true" />
          External Beneficiaries ({formatMinorToCurrency(benTotal)})
        </span>
      </div>
    </div>
  );
}
