import { formatMinorToCurrency } from "@/lib/money";

export function GoalProgressBar({
  targetMinor,
  progressPercent,
  currencyCode = "NGN",
}: {
  targetMinor: number | null;
  progressPercent: number | null;
  currencyCode?: string;
}) {
  const pct = Math.min(100, Math.max(0, Math.round(progressPercent ?? 0)));
  const thumbLeft = Math.min(94, Math.max(4, pct));

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="text-gray-700">
          Target:{" "}
          <span className="tabular-money font-medium text-gray-850">
            {targetMinor ? formatMinorToCurrency(targetMinor, { currency: currencyCode }) : "No goal"}
          </span>
        </span>
        <span className="tabular-money font-semibold text-black">{pct}%</span>
      </div>

      <div className="relative flex h-7 items-center">
        <div className="h-4 w-full overflow-hidden rounded-full bg-[#ECECEC]">
          <div
            className="bg-striped-progress h-full rounded-full transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#323232]/70 shadow-sm"
          style={{
            left: `${thumbLeft}%`,
            background:
              "radial-gradient(circle at 35% 32%, #ffffff 0%, #e4e4e7 46%, #71717a 100%)",
          }}
        />
      </div>
    </div>
  );
}
