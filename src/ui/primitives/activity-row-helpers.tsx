import { ArrowDownLeft, ArrowUpRight, RotateCcw } from "lucide-react";
import { cn } from "@/lib/cn";

export function formatFigmaDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const dateStr = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const timeStr = date
    .toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
    .replace(/\s+/g, "");
  return `${dateStr} | ${timeStr}`;
}

export function formatFigmaShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export type ActivityVisualKind = "salary" | "wallet" | "beneficiary";

export function resolveActivityVisualKind(
  direction: string,
  transactionType: string,
  category?: string
): ActivityVisualKind {
  const upperType = (transactionType ?? "").toUpperCase();
  const upperCat = (category ?? "").toUpperCase();
  const upperDir = (direction ?? "").toUpperCase();

  if (upperType.includes("SALARY") || upperCat === "SALARY" || upperDir === "INFLOW" || upperDir === "IN") {
    return "salary";
  }
  if (
    upperType.includes("WALLET") ||
    upperCat === "SAVINGS" ||
    upperCat === "EMERGENCY" ||
    upperCat === "RENT" ||
    upperCat === "INVESTMENT" ||
    upperCat === "VACATION"
  ) {
    return "wallet";
  }
  return "beneficiary";
}

export function ActivityDirectionIcon({
  kind,
  className,
}: {
  kind: ActivityVisualKind;
  className?: string;
}) {
  if (kind === "salary") {
    return (
      <span
        className={cn(
          "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EBF9EE] text-[#15803D]",
          className
        )}
      >
        <ArrowDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
    );
  }

  if (kind === "wallet") {
    return (
      <span
        data-figma-brand="true"
        className={cn(
          "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EBF6FE] text-[#33A7F5]",
          className
        )}
      >
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
    );
  }

  return (
    <span
      data-figma-brand="true"
      className={cn(
        "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFF0F0] text-[#E53935]",
        className
      )}
    >
      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
    </span>
  );
}

export function getAmountColorClass(kind: ActivityVisualKind): string {
  if (kind === "salary") return "text-[#15803D]";
  if (kind === "wallet") return "text-[#33A7F5]";
  return "text-[#E53935]";
}
