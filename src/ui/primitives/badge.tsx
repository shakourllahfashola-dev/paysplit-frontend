import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

export const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "bg-gray-50 text-gray-800 border border-gray-150",
        brand: "bg-brand-50 text-brand-700 border border-brand-200",
        success: "bg-success-bg text-success-text border border-success-accent/30",
        warning: "bg-warning-bg text-warning-text border border-warning-accent/30",
        danger: "bg-danger-bg text-danger-text border border-danger-accent/30",
        neutral: "bg-gray-100 text-gray-700",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, className }))} {...props} />;
}
