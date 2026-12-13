import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { formatMinorToCurrency } from "@/lib/money";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/primitives/card";

export function SalaryPartitionDonut({
  salaryBaselineMinor,
  projectedWalletAllocationMinor,
  projectedBeneficiaryAllocationMinor,
  confirmedSalaryMinor,
  currencyCode = "NGN",
}: {
  salaryBaselineMinor: number;
  projectedWalletAllocationMinor: number;
  projectedBeneficiaryAllocationMinor: number;
  confirmedSalaryMinor: number;
  currencyCode?: string;
}) {
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const hasConfirmed = confirmedSalaryMinor > 0;
  const base = hasConfirmed ? confirmedSalaryMinor : salaryBaselineMinor;

  const walletShare = base > 0 ? projectedWalletAllocationMinor / base : 0;
  const benShare = base > 0 ? projectedBeneficiaryAllocationMinor / base : 0;
  const walletLen = Math.max(0, Math.min(circumference, walletShare * circumference));
  const benLen = Math.max(0, Math.min(circumference - walletLen, benShare * circumference));
  const remainderLen = hasConfirmed ? Math.max(0, circumference - walletLen - benLen) : 0;

  const allocatedMinor = projectedWalletAllocationMinor + projectedBeneficiaryAllocationMinor;
  const leftMinor = hasConfirmed ? Math.max(0, confirmedSalaryMinor - allocatedMinor) : 0;
  const allocatedPct =
    base > 0 ? Math.min(100, Math.round((allocatedMinor / base) * 100)) : 0;

  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Salary Partition</CardTitle>
        <Link
          href="/split-rules"
          className="inline-flex items-center gap-0.5 text-xs font-semibold text-brand-700 hover:underline focus-visible:outline-2 focus-visible:outline-brand-600"
        >
          See rules
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between">
        <div className="relative mx-auto my-2 flex h-44 w-44 items-center justify-center">
          <svg
            viewBox="0 0 140 140"
            className="h-full w-full -rotate-90"
            role="img"
            aria-label={`Salary partition: ${allocatedPct}% allocated across wallets and beneficiaries`}
          >
            <circle cx="70" cy="70" r={radius} fill="none" stroke="#EBEBEB" strokeWidth="12" />
            {remainderLen > 0 ? (
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#34C759"
                strokeWidth="12"
                strokeDasharray={`${remainderLen} ${circumference}`}
                strokeDashoffset={-(walletLen + benLen)}
              />
            ) : null}
            {walletLen > 0 ? (
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#33A7F5"
                strokeWidth="12"
                strokeDasharray={`${walletLen} ${circumference}`}
                strokeLinecap="round"
              />
            ) : null}
            {benLen > 0 ? (
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#111827"
                strokeWidth="12"
                strokeDasharray={`${benLen} ${circumference}`}
                strokeDashoffset={-walletLen}
              />
            ) : null}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="tabular-money text-2xl font-bold text-black">{allocatedPct}%</span>
            <span className="text-[11px] font-medium text-gray-600">
              {hasConfirmed ? "Allocated" : "Planned"}
            </span>
          </div>
        </div>

        <div className="mt-4 space-y-2 border-t border-gray-100 pt-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-gray-700">
              <span className="h-2.5 w-2.5 rounded-full bg-brand-500" aria-hidden="true" />
              Internal Wallets
            </span>
            <span className="tabular-money font-semibold text-black">
              {formatMinorToCurrency(projectedWalletAllocationMinor, { currency: currencyCode })}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-gray-700">
              <span className="h-2.5 w-2.5 rounded-full bg-black" aria-hidden="true" />
              External Beneficiaries
            </span>
            <span className="tabular-money font-semibold text-black">
              {formatMinorToCurrency(projectedBeneficiaryAllocationMinor, { currency: currencyCode })}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-gray-700">
              <span className="h-2.5 w-2.5 rounded-full bg-success-accent" aria-hidden="true" />
              Unallocated Remaining
            </span>
            <span className="tabular-money font-semibold text-success-text">
              {formatMinorToCurrency(leftMinor, { currency: currencyCode })}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
