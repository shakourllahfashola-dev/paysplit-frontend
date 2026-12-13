import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

export interface StepItem {
  key: string;
  label: string;
  description?: string;
}

export function Stepper({
  steps,
  activeIndex,
  orientation = "horizontal",
  className,
}: {
  steps: readonly StepItem[];
  activeIndex: number;
  orientation?: "horizontal" | "vertical";
  className?: string;
}) {
  return (
    <ol
      className={cn(
        orientation === "vertical" ? "flex flex-col gap-5" : "grid grid-cols-1 gap-3 sm:grid-cols-3",
        className
      )}
    >
      {steps.map((step, index) => {
        const completed = index < activeIndex;
        const current = index === activeIndex;
        return (
          <li
            key={step.key}
            aria-current={current ? "step" : undefined}
            className="flex items-start gap-3"
          >
            <span
              className={cn(
                "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                completed && "bg-black text-white",
                current && "bg-brand-500 text-white",
                !completed && !current && "border border-gray-300 bg-white text-gray-700"
              )}
            >
              {completed ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : index + 1}
            </span>
            <div>
              <p className={cn("text-xs font-medium", current ? "text-brand-700" : "text-gray-800")}>
                {step.label}
              </p>
              {step.description ? <p className="mt-0.5 text-[11px] text-gray-700">{step.description}</p> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
