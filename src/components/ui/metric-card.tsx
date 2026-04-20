import type { ReactNode } from "react";

import { ArrowDownRight, ArrowUpRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type MetricCardProps = {
  title: string;
  value: string;
  icon: ReactNode;
  helper: string;
  trend?: {
    label: string;
    positive: boolean;
  };
  accent?: string;
};

export function MetricCard({
  title,
  value,
  icon,
  helper,
  trend,
  accent = "from-primary/15 via-white to-secondary/10",
}: MetricCardProps) {
  return (
    <Card className="relative overflow-hidden">
      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-br",
          accent,
        )}
      />
      <CardHeader className="relative flex-row items-start justify-between gap-4 pb-4">
        <div>
          <p className="text-sm text-muted">{title}</p>
          <CardTitle className="mt-2 text-3xl font-semibold">{value}</CardTitle>
        </div>
        <div className="rounded-2xl bg-white/85 p-3 text-primary shadow-sm">
          {icon}
        </div>
      </CardHeader>
      <CardContent className="relative flex items-center justify-between gap-4">
        <p className="text-sm text-muted">{helper}</p>
        {trend ? (
          <Badge variant={trend.positive ? "positive" : "warning"}>
            {trend.positive ? (
              <ArrowUpRight className="size-3.5" />
            ) : (
              <ArrowDownRight className="size-3.5" />
            )}
            {trend.label}
          </Badge>
        ) : null}
      </CardContent>
    </Card>
  );
}
