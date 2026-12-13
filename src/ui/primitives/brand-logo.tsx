import { cn } from "@/lib/cn";

export interface BrandLogoProps {
  variant?: "light" | "dark";
  markTone?: "brand" | "black";
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
}

const ICON_SIZES: Record<NonNullable<BrandLogoProps["size"]>, number> = {
  sm: 24,
  md: 28,
  lg: 36,
};

export function BrandLogo({
  variant = "light",
  markTone = "brand",
  size = "md",
  showWordmark = true,
  className,
}: BrandLogoProps) {
  const px = ICON_SIZES[size];
  const fillColor = markTone === "black" ? "#000000" : "#33A7F5";

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg
        width={px}
        height={px}
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path d="M9 2H19L21.7 4.7L4.7 21.7L2 19V9L9 2Z" fill={fillColor} />
        <path d="M23.3 6.3L26 9V19L19 26H9L6.3 23.3L23.3 6.3Z" fill={fillColor} />
      </svg>
      {showWordmark ? (
        <span
          className={cn(
            "text-base font-semibold tracking-tight",
            variant === "dark" ? "text-white" : "text-black"
          )}
        >
          Paysplit
        </span>
      ) : null}
    </span>
  );
}
