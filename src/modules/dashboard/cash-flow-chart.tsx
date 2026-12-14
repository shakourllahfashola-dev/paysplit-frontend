"use client";

import * as React from "react";
import type { MonthlyCashFlowPoint } from "@/modules/contracts/types";
import { formatMinorToCurrency } from "@/lib/money";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/primitives/card";

export function CashFlowChart({
  totalConfirmedSalaryMinor,
  monthOverMonthChangePercent,
  points,
  months,
  onMonthsChange,
  currencyCode = "NGN",
}: {
  totalConfirmedSalaryMinor: number;
  monthOverMonthChangePercent?: number | null;
  points: MonthlyCashFlowPoint[];
  months: number;
  onMonthsChange: (months: number) => void;
  currencyCode?: string;
}) {
  const [activeIdx, setActiveIdx] = React.useState<number | null>(null);

  const visiblePoints = points.slice(-months);
  const maxVal = Math.max(
    1,
    ...visiblePoints.map((p) => Math.max(p.walletAllocationsMinor, p.beneficiaryPayoutsMinor))
  );
  const hasData = visiblePoints.some(
    (p) => p.salaryReceivedMinor > 0 || p.walletAllocationsMinor > 0 || p.beneficiaryPayoutsMinor > 0
  );
  const focusedPoint = activeIdx !== null ? visiblePoints[activeIdx] : visiblePoints[visiblePoints.length - 1];
  const svgWidth = Math.max(visiblePoints.length * 64, 340);

  return (
    <Card className="flex h-full flex-col rounded-[24px] border-gray-100 bg-white">
      <CardHeader className="flex flex-col gap-3 pb-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle className="text-sm font-semibold text-black">
            Salary Allocation &amp; Split Cash Flow
          </CardTitle>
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
            <span className="h-2.5 w-2.5 rounded-full bg-brand-500" aria-hidden="true" />
            Internal Wallets
          </span>
          <span className="inline-flex items-center gap-1.5 text-gray-800">
            <span className="h-2.5 w-2.5 rounded-full bg-brand-200" aria-hidden="true" />
            Beneficiaries
          </span>
          <label className="sr-only" htmlFor="cashflow-range-select">
            Cash flow time range
          </label>
          <select
            id="cashflow-range-select"
            value={months}
            onChange={(e) => onMonthsChange(Number(e.target.value))}
            className="rounded-xl border border-gray-150 bg-white px-3 py-1.5 text-xs font-medium text-gray-850 focus:border-brand-500 focus:outline-none"
          >
            <option value={6}>Last 6 Months</option>
            <option value={12}>Last 12 Months</option>
          </select>
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between pt-2">
        {!hasData ? (
          <div className="flex h-56 items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-surface-subtle p-6 text-center">
            <p className="max-w-xs text-xs text-gray-700">
              No salary allocations recorded yet. Confirmed payroll deposits and splits will populate your monthly flow chart here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="relative h-56 w-full">
              <svg
                viewBox={`0 0 ${svgWidth} 190`}
                className="h-full w-full overflow-visible"
                role="img"
                aria-label="Monthly wallet allocations plotted above baseline and beneficiary payouts plotted below baseline"
              >
                {[30, 62, 95, 128, 158].map((y) => (
                  <line
                    key={y}
                    x1={0}
                    y1={y}
                    x2={svgWidth}
                    y2={y}
                    stroke={y === 95 ? "#D7D7D7" : "#F1F5F9"}
                    strokeDasharray={y === 95 ? "4 4" : undefined}
                  />
                ))}
                {visiblePoints.map((pt, idx) => {
                  const colW = svgWidth / visiblePoints.length;
                  const barW = Math.min(34, colW * 0.54);
                  const x = idx * colW + (colW - barW) / 2;
                  const walletH = Math.max(6, Math.round((pt.walletAllocationsMinor / maxVal) * 74));
                  const benH = Math.max(6, Math.round((pt.beneficiaryPayoutsMinor / maxVal) * 60));
                  const selected = idx === activeIdx;

                  return (
                    <g
                      key={pt.month}
                      tabIndex={0}
                      onMouseEnter={() => setActiveIdx(idx)}
                      onMouseLeave={() => setActiveIdx(null)}
                      onFocus={() => setActiveIdx(idx)}
                      className="cursor-pointer outline-none"
                    >
                      <rect
                        x={x}
                        y={95 - walletH}
                        width={barW}
                        height={walletH}
                        rx={8}
                        fill={selected ? "#2986C4" : "#33A7F5"}
                      />
                      <rect
                        x={x}
                        y={99}
                        width={barW}
                        height={benH}
                        rx={8}
                        fill={selected ? "#111827" : "#ADDFFB"}
                      />
                      <text
                        x={x + barW / 2}
                        y={184}
                        textAnchor="middle"
                        className="fill-gray-700 text-[10px] font-medium"
                      >
                        {pt.month}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {focusedPoint ? (
              <div className="bg-kpi-ice flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-brand-100/80 px-4 py-3 text-xs">
                <span className="font-semibold text-black">{focusedPoint.month} Summary</span>
                <div className="flex flex-wrap items-center gap-4">
                  <span className="text-gray-700">
                    Salary:{" "}
                    <strong className="tabular-money text-black">
                      {formatMinorToCurrency(focusedPoint.salaryReceivedMinor, { currency: currencyCode })}
                    </strong>
                  </span>
                  <span className="text-brand-700">
                    Wallets:{" "}
                    <strong className="tabular-money">
                      {formatMinorToCurrency(focusedPoint.walletAllocationsMinor, { currency: currencyCode })}
                    </strong>
                  </span>
                  <span className="text-gray-900">
                    Beneficiaries:{" "}
                    <strong className="tabular-money">
                      {formatMinorToCurrency(focusedPoint.beneficiaryPayoutsMinor, { currency: currencyCode })}
                    </strong>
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
