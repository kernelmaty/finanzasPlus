"use client";

import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowDownLeft,
  ArrowUpRight,
  BadgeAlert,
  Landmark,
  Layers3,
  TrendingUp,
} from "lucide-react";

import { useFinance } from "@/components/providers/finance-provider";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { MetricCard } from "@/components/ui/metric-card";
import { getIcon } from "@/lib/icon-map";
import {
  formatCompactCurrency,
  formatCurrency,
  formatDateLabel,
  formatPercentage,
} from "@/lib/finance";

function formatTooltipValue(
  value: number | string | ReadonlyArray<number | string> | undefined,
) {
  const normalized = Array.isArray(value) ? value[0] : value;
  return formatCurrency(Number(normalized ?? 0));
}

export function DashboardOverview() {
  const {
    source,
    loading,
    metrics,
    expenseByCategory,
    recentTransactions,
    monthlyTrend,
    alerts,
    insights,
    projection,
  } = useFinance();
  const [chartReady, setChartReady] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setChartReady(true);
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  if (loading) {
    return (
      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="glass-panel h-80 rounded-[32px] border border-white/60" />
        <div className="glass-panel h-80 rounded-[32px] border border-white/60" />
      </div>
    );
  }

  const expenseTrend =
    monthlyTrend.length >= 2
      ? ((monthlyTrend.at(-1)!.expenses - monthlyTrend.at(-2)!.expenses) /
          Math.max(monthlyTrend.at(-2)!.expenses, 1)) *
        100
      : 0;

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden rounded-[34px]">
        <div className="grid gap-6 px-6 py-6 md:grid-cols-[1.1fr_0.9fr] md:px-8">
          <div>
            <Badge variant={source === "supabase" ? "positive" : "warning"}>
              {source === "supabase"
                ? "Sincronizado con Supabase"
                : "Demo persistido en localStorage"}
            </Badge>
            <h3 className="mt-4 max-w-xl text-4xl font-semibold tracking-tight text-balance">
              Un tablero simple para decidir mejor antes del próximo cierre.
            </h3>
            <p className="mt-4 max-w-2xl text-base leading-7 text-muted">
              Detectá rápido cuánto entra, cuánto se va y cómo impactan cuotas,
              billeteras e inflación estimada sobre el flujo de caja.
            </p>
          </div>
          <div className="grid gap-4 rounded-[30px] border border-white/80 bg-white/65 p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted">Proyección próximo mes</p>
              <Badge
                variant={projection.projectedBalance >= 0 ? "positive" : "danger"}
              >
                {projection.coverageMonths} meses de base
              </Badge>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-emerald-50 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-emerald-700">
                  Ingresos
                </p>
                <p className="mt-2 text-lg font-semibold text-emerald-900">
                  {formatCurrency(projection.projectedIncome)}
                </p>
              </div>
              <div className="rounded-2xl bg-rose-50 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-rose-700">
                  Gastos
                </p>
                <p className="mt-2 text-lg font-semibold text-rose-900">
                  {formatCurrency(projection.projectedExpenses)}
                </p>
              </div>
              <div className="rounded-2xl bg-sky-50 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-sky-700">
                  Balance
                </p>
                <p className="mt-2 text-lg font-semibold text-sky-900">
                  {formatCurrency(projection.projectedBalance)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Ingresos del mes"
          value={formatCurrency(metrics.income)}
          helper="Entradas confirmadas del período actual."
          icon={<ArrowUpRight className="size-5" />}
          accent="from-secondary/18 via-white to-emerald-100"
        />
        <MetricCard
          title="Gastos del mes"
          value={formatCurrency(metrics.expenses)}
          helper="Incluye efectivo, billeteras y consumos cargados."
          icon={<ArrowDownLeft className="size-5" />}
          trend={{
            label: `${Math.abs(expenseTrend).toFixed(0)}% vs mes anterior`,
            positive: expenseTrend < 0,
          }}
          accent="from-rose-100 via-white to-amber-100"
        />
        <MetricCard
          title="Balance"
          value={formatCurrency(metrics.balance)}
          helper="Resultado neto del mes corriente."
          icon={<TrendingUp className="size-5" />}
          accent="from-primary/20 via-white to-accent/15"
        />
        <MetricCard
          title="Alertas activas"
          value={String(alerts.length)}
          helper="Vencimientos, desvíos y liquidez corta."
          icon={<BadgeAlert className="size-5" />}
          accent="from-amber-100 via-white to-rose-100"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <CardHeader>
            <CardTitle>Gastos por categoría</CardTitle>
            <CardDescription>
              Lectura rápida de dónde se va la mayor parte del mes.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[320px]">
            {expenseByCategory.length && chartReady ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseByCategory}
                    innerRadius={70}
                    outerRadius={110}
                    paddingAngle={3}
                    dataKey="value"
                    nameKey="name"
                  >
                    {expenseByCategory.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => formatTooltipValue(value)}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState
                title={expenseByCategory.length ? "Preparando gráfico" : "Todavía no hay gastos"}
                description={
                  expenseByCategory.length
                    ? "Estamos montando el panel visual para mostrar la distribución."
                    : "Empezá a cargar movimientos para ver la distribución por categoría."
                }
                icon={<Layers3 className="size-5" />}
              />
            )}
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {expenseByCategory.slice(0, 4).map((entry) => (
                <div
                  key={entry.name}
                  className="flex items-center justify-between rounded-2xl border bg-white/60 px-4 py-3 text-sm"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="size-3 rounded-full"
                      style={{ backgroundColor: entry.color }}
                    />
                    <span>{entry.name}</span>
                  </div>
                  <span className="font-semibold">{formatCurrency(entry.value)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tendencia mensual</CardTitle>
            <CardDescription>
              Evolución de ingresos y egresos en los últimos meses.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[320px]">
            {chartReady ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyTrend}>
                  <defs>
                    <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0f766e" stopOpacity={0.24} />
                      <stop offset="95%" stopColor="#0f766e" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value) => formatCompactCurrency(Number(value))} />
                  <Tooltip formatter={(value) => formatTooltipValue(value)} />
                  <Area
                    type="monotone"
                    dataKey="income"
                    stroke="#2563eb"
                    fill="url(#incomeFill)"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="expenses"
                    stroke="#0f766e"
                    fill="url(#expenseFill)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full rounded-[28px] bg-white/60" />
            )}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_0.95fr]">
        <Card>
          <CardHeader>
            <CardTitle>Últimos movimientos</CardTitle>
            <CardDescription>
              Registro reciente para auditar rápido sin salir del dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentTransactions.length ? (
              recentTransactions.map((transaction) => {
                const Icon = getIcon(transaction.categoryIcon);

                return (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between rounded-[26px] border bg-white/60 px-4 py-4"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="rounded-2xl p-3"
                        style={{ backgroundColor: `${transaction.categoryColor}18` }}
                      >
                        <Icon
                          className="size-4.5"
                          style={{ color: transaction.categoryColor }}
                        />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          {transaction.notes || transaction.categoryName}
                        </p>
                        <p className="text-xs text-muted">
                          {transaction.categoryName} · {formatDateLabel(transaction.date)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p
                        className={`text-sm font-semibold ${
                          transaction.type === "income"
                            ? "text-emerald-700"
                            : "text-rose-700"
                        }`}
                      >
                        {transaction.type === "income" ? "+" : "-"}
                        {formatCurrency(transaction.amount)}
                      </p>
                      {transaction.inflationRate ? (
                        <p className="text-xs text-muted">
                          Ajuste {formatPercentage(transaction.inflationRate)}
                        </p>
                      ) : null}
                    </div>
                  </div>
                );
              })
            ) : (
              <EmptyState
                title="Sin movimientos recientes"
                description="Cargá tus primeros ingresos o gastos para ver actividad acá."
                icon={<ArrowDownLeft className="size-5" />}
              />
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Alertas rápidas</CardTitle>
              <CardDescription>
                Prioridades que conviene revisar hoy.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {alerts.length ? (
                alerts.slice(0, 3).map((alert) => (
                  <div
                    key={alert.id}
                    className="rounded-[26px] border bg-white/60 px-4 py-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-foreground">
                        {alert.title}
                      </p>
                      <Badge
                        variant={
                          alert.level === "high"
                            ? "danger"
                            : alert.level === "medium"
                              ? "warning"
                              : "info"
                        }
                      >
                        {alert.level === "high"
                          ? "Alta"
                          : alert.level === "medium"
                            ? "Media"
                            : "Leve"}
                      </Badge>
                    </div>
                    <p className="mt-2 text-sm text-muted">{alert.description}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-500">
                      {alert.context}
                    </p>
                  </div>
                ))
              ) : (
                <EmptyState
                  title="Todo bajo control"
                  description="No detectamos alertas urgentes para este mes."
                  icon={<Landmark className="size-5" />}
                />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Insights automáticos</CardTitle>
              <CardDescription>
                Lectura comparativa contra el mes pasado y proyección futura.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {insights.map((insight) => (
                <div
                  key={insight.id}
                  className="rounded-[26px] border bg-white/60 px-4 py-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-foreground">
                      {insight.title}
                    </p>
                    <Badge
                      variant={
                        insight.tone === "positive"
                          ? "positive"
                          : insight.tone === "warning"
                            ? "warning"
                            : "info"
                      }
                    >
                      {insight.tone === "positive"
                        ? "A favor"
                        : insight.tone === "warning"
                          ? "Atención"
                          : "Dato"}
                    </Badge>
                  </div>
                  <p className="mt-2 text-sm text-muted">{insight.description}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Comparativa simple</CardTitle>
          <CardDescription>
            Balance, ingresos y egresos del semestre en una sola vista.
          </CardDescription>
        </CardHeader>
        <CardContent className="h-[280px]">
          {chartReady ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyTrend} barGap={8}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(value) => formatCompactCurrency(Number(value))} />
                <Tooltip formatter={(value) => formatTooltipValue(value)} />
                <Bar dataKey="income" fill="#2563eb" radius={[12, 12, 0, 0]} />
                <Bar dataKey="expenses" fill="#0f766e" radius={[12, 12, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full rounded-[28px] bg-white/60" />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
