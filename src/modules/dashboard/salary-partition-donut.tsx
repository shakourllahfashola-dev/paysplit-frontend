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
  const radius = 66;
  const circumference = 2 * Math.PI * radius;
  const hasConfirmed = confirmedSalaryMinor > 0;
  const base = hasConfirmed ? confirmedSalaryMinor : salaryBaselineMinor;

  const walletShare = base > 0 ? projectedWalletAllocationMinor / base : 0;
  const benShare = base > 0 ? projectedBeneficiaryAllocationMinor / base : 0;
  const walletLen = Math.max(0, Math.min(circumference, walletShare * circumference));
  const benLen = Math.max(0, Math.min(circumference - walletLen, benShare * circumference));
  const remainderLen = base > 0 ? Math.max(0, circumference - walletLen - benLen) : circumference;

  const allocatedMinor = projectedWalletAllocationMinor + projectedBeneficiaryAllocationMinor;
  const leftMinor = Math.max(0, base - allocatedMinor);
  const remainingPct = base > 0 ? Math.max(0, Math.round((leftMinor / base) * 100)) : 100;
  const allocatedPct = base > 0 ? Math.min(100, Math.round((allocatedMinor / base) * 100)) : 0;

  return (
    <Card className="flex h-full flex-col rounded-[24px] border-gray-100 bg-white">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-semibold text-black">Salary Partition</CardTitle>
        <Link
          href="/split-rules"
          data-figma-brand="true"
          className="inline-flex items-center gap-0.5 text-xs font-semibold text-brand-500 hover:underline focus-visible:outline-2 focus-visible:outline-brand-500"
        >
          Edit rule
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between pt-2">
        <div className="relative mx-auto my-2 flex h-52 w-52 items-center justify-center">
          <svg
            viewBox="0 0 164 164"
            className="h-full w-full -rotate-90"
            role="img"
            aria-label={`Salary partition: ${allocatedPct}% allocated, ${remainingPct}% remainder`}
          >
            <circle cx="82" cy="82" r={radius} fill="none" stroke="#EBEBEB" strokeWidth="14" />
            {remainderLen > 0 ? (
              <circle
                cx="82"
                cy="82"
                r={radius}
                fill="none"
                stroke="#D6EDFD"
                strokeWidth="14"
                strokeDasharray={`${remainderLen} ${circumference}`}
                strokeDashoffset={-(walletLen + benLen)}
              />
            ) : null}
            {walletLen > 0 ? (
              <circle
                cx="82"
                cy="82"
                r={radius}
                fill="none"
                stroke="#33A7F5"
                strokeWidth="14"
                strokeDasharray={`${walletLen} ${circumference}`}
                strokeLinecap="round"
              />
            ) : null}
            {benLen > 0 ? (
              <circle
                cx="82"
                cy="82"
                r={radius}
                fill="none"
                stroke="#111827"
                strokeWidth="14"
                strokeDasharray={`${benLen} ${circumference}`}
                strokeDashoffset={-walletLen}
                strokeLinecap="round"
              />
            ) : null}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center px-9 text-center">
            <span className="text-[10px] font-medium leading-tight text-gray-700">
              Spend Remainder
            </span>
            <span className="tabular-money mt-1 text-base font-bold tracking-tight text-black">
              {formatMinorToCurrency(leftMinor, { currency: currencyCode })}
            </span>
            <span className="mt-0.5 text-[10px] font-medium text-brand-700">
              {remainingPct}% Left for Living
            </span>
          </div>
        </div>

        <div className="mt-4 space-y-2 border-t border-gray-100 pt-3.5 text-xs">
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
              <span className="h-2.5 w-2.5 rounded-full bg-brand-100" aria-hidden="true" />
              Spend Remainder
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
