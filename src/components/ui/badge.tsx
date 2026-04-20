import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type BadgeVariant = "positive" | "warning" | "danger" | "neutral" | "info";

const badgeStyles: Record<BadgeVariant, string> = {
  positive: "bg-emerald-100 text-emerald-700",
  warning: "bg-amber-100 text-amber-700",
  danger: "bg-rose-100 text-rose-700",
  neutral: "bg-slate-100 text-slate-600",
  info: "bg-sky-100 text-sky-700",
};

export function Badge({
  className,
  variant = "neutral",
  ...props
}: HTMLAttributes<HTMLSpanElement> & { variant?: BadgeVariant }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold",
        badgeStyles[variant],
        className,
      )}
      {...props}
    />
  );
}
