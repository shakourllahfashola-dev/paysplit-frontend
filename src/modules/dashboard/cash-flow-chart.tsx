"use client";

import * as React from "react";
import { formatMinorToCurrency } from "@/lib/money";
import type { MonthlyCashFlowPoint } from "@/modules/contracts/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/primitives/card";

interface CashFlowChartProps {
  totalConfirmedSalaryMinor: number;
  monthOverMonthChangePercent?: number | null;
  points: MonthlyCashFlowPoint[];
  months: number;
  onMonthsChange: (months: number) => void;
  currencyCode?: string;
}

export function CashFlowChart({
  totalConfirmedSalaryMinor,
  monthOverMonthChangePercent,
  points,
  months,
  onMonthsChange,
  currencyCode = "NGN",
}: CashFlowChartProps) {
  const [hoveredIdx, setHoveredIdx] = React.useState<number | null>(null);

  const visiblePoints = points.slice(-months);
  const maxVal = Math.max(
    1,
    ...visiblePoints.map((p) =>
      Math.max(p.walletAllocationsMinor ?? 0, p.beneficiaryPayoutsMinor ?? 0, p.salaryReceivedMinor ?? 0)
    )
  );
  const hasAnyData = visiblePoints.some(
    (p) =>
      (p.salaryReceivedMinor ?? 0) > 0 ||
      (p.walletAllocationsMinor ?? 0) > 0 ||
      (p.beneficiaryPayoutsMinor ?? 0) > 0
  );

  const activePoint =
    hoveredIdx !== null ? visiblePoints[hoveredIdx] : visiblePoints[visiblePoints.length - 1];
  const svgWidth = Math.max(visiblePoints.length * 64, 320);

  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle>Salary Allocation &amp; Split Cash Flow</CardTitle>
          <div className="mt-2 flex flex-wrap items-baseline gap-2.5">
            <span className="tabular-money text-2xl font-bold text-black">
              {formatMinorToCurrency(totalConfirmedSalaryMinor, { currency: currencyCode })}
            </span>
            {typeof monthOverMonthChangePercent === "number" ? (
              <span
                className={`text-xs font-semibold ${
                  monthOverMonthChangePercent >= 0 ? "text-success-text" : "text-danger-text"
                }`}
              >
                {monthOverMonthChangePercent >= 0 ? "+" : ""}
                {monthOverMonthChangePercent}% from last month
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 text-gray-800">
            <span className="bg-brand-500 h-2 w-2 rounded-full" aria-hidden="true" />
            Wallets
          </span>
          <span className="inline-flex items-center gap-1.5 text-gray-800">
            <span className="h-2 w-2 rounded-full bg-black" aria-hidden="true" />
            Beneficiaries
          </span>
          <label className="sr-only" htmlFor="cashflow-months">
            Time range
          </label>
          <select
            id="cashflow-months"
            value={months}
            onChange={(e) => onMonthsChange(Number(e.target.value))}
            className="rounded-lg border border-gray-150 bg-white px-2.5 py-1 text-xs font-medium text-gray-850 focus:border-brand-500 focus:outline-none"
          >
            <option value={6}>Last 6 Months</option>
            <option value={12}>Last 12 Months</option>
          </select>
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between">
        {!hasAnyData ? (
          <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-gray-200 bg-surface-subtle p-6 text-center">
            <p className="max-w-xs text-xs text-gray-700">
              No salary allocations recorded yet. Once a salary deposit is confirmed and split,
              monthly wallet and beneficiary cash flows appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="relative h-52 w-full">
              <svg
                viewBox={`0 0 ${svgWidth} 180`}
                className="h-full w-full overflow-visible"
                role="img"
                aria-label="Monthly wallet allocations above zero and beneficiary payouts below zero"
              >
                <line
                  x1={0}
                  y1={90}
                  x2={svgWidth}
                  y2={90}
                  stroke="#D7D7D7"
                  strokeDasharray="4 4"
                />

                {visiblePoints.map((pt, idx) => {
                  const colW = svgWidth / visiblePoints.length;
                  const barW = Math.min(34, colW * 0.55);
                  const x = idx * colW + (colW - barW) / 2;
                  const walletH = Math.max(
                    (pt.walletAllocationsMinor ?? 0) > 0 ? 6 : 0,
                    Math.round(((pt.walletAllocationsMinor ?? 0) / maxVal) * 76)
                  );
                  const benH = Math.max(
                    (pt.beneficiaryPayoutsMinor ?? 0) > 0 ? 6 : 0,
                    Math.round(((pt.beneficiaryPayoutsMinor ?? 0) / maxVal) * 76)
                  );
                  const isFocused = hoveredIdx === idx;

                  return (
                    <g
                      key={pt.month ?? idx}
                      tabIndex={0}
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                      onFocus={() => setHoveredIdx(idx)}
                      className="cursor-pointer outline-none"
                    >
                      {walletH > 0 ? (
                        <rect
                          x={x}
                          y={90 - walletH}
                          width={barW}
                          height={walletH}
                          rx={6}
                          fill={isFocused ? "#1F6493" : "#33A7F5"}
                        />
                      ) : null}
                      {benH > 0 ? (
                        <rect
                          x={x}
                          y={90}
                          width={barW}
                          height={benH}
                          rx={6}
                          fill={isFocused ? "#1E293B" : "#111827"}
                        />
                      ) : null}
                      <text
                        x={x + barW / 2}
                        y={176}
                        textAnchor="middle"
                        fontSize="11"
                        fill="#5F5F5F"
                      >
                        {pt.month}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {activePoint ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-100 bg-surface-subtle px-3.5 py-2 text-xs">
                <span className="font-semibold text-black">{activePoint.month}</span>
                <div className="flex flex-wrap items-center gap-4">
                  <span className="tabular-money text-brand-700">
                    Wallets: +
                    {formatMinorToCurrency(activePoint.walletAllocationsMinor ?? 0, {
                      currency: currencyCode,
                    })}
                  </span>
                  <span className="tabular-money text-gray-850">
                    Beneficiaries: -
                    {formatMinorToCurrency(activePoint.beneficiaryPayoutsMinor ?? 0, {
                      currency: currencyCode,
                    })}
                  </span>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
