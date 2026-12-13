"use client";

import * as React from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info, RotateCcw } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/ui/primitives/button";

export function LoadingSkeleton({
  rows = 3,
  label = "Loading data",
  className,
}: {
  rows?: number;
  label?: string;
  className?: string;
}) {
  return (
    <div role="status" aria-live="polite" aria-label={label} className={cn("space-y-3", className)}>
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="h-16 w-full animate-pulse rounded-2xl border border-gray-100 bg-gray-50"
        />
      ))}
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function ErrorBanner({
  title,
  message,
  onRetry,
  className,
}: {
  title: string;
  message: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col gap-3 rounded-2xl border border-danger-accent/30 bg-danger-bg p-4 sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-danger-text" aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold text-danger-text">{title}</p>
          <p className="mt-0.5 text-xs text-gray-800">{message}</p>
        </div>
      </div>
      {onRetry ? (
        <Button type="button" variant="outline" size="sm" onClick={onRetry} className="shrink-0">
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Retry
        </Button>
      ) : null}
    </div>
  );
}

export function EmptyStateCard({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-surface-subtle px-6 py-12 text-center",
        className
      )}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
        {icon}
      </div>
      <h2 className="text-sm font-semibold text-black">{title}</h2>
      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-gray-700">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

const NOTICE_STYLES = {
  info: {
    container: "border-brand-200 bg-brand-50/70 text-brand-850",
    Icon: Info,
    iconColor: "text-brand-700",
  },
  warning: {
    container: "border-warning-accent/30 bg-warning-bg text-gray-850",
    Icon: AlertTriangle,
    iconColor: "text-warning-text",
  },
  success: {
    container: "border-success-accent/30 bg-success-bg text-gray-850",
    Icon: CheckCircle2,
    iconColor: "text-success-text",
  },
  danger: {
    container: "border-danger-accent/30 bg-danger-bg text-danger-text",
    Icon: AlertCircle,
    iconColor: "text-danger-text",
  },
} as const;

export function StatusNoticeBanner({
  tone = "info",
  title,
  description,
  action,
  className,
}: {
  tone?: keyof typeof NOTICE_STYLES;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  const style = NOTICE_STYLES[tone];
  const Icon = style.Icon;
  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between",
        style.container,
        className
      )}
    >
      <div className="flex items-start gap-3">
        <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", style.iconColor)} aria-hidden="true" />
        <div>
          <p className="text-xs font-semibold text-black">{title}</p>
          <p className="mt-0.5 text-xs text-gray-700">{description}</p>
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
