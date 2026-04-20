"use client";

import { Activity, ShieldAlert, TrendingUp } from "lucide-react";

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
import { formatCurrency, formatMonthLabel } from "@/lib/finance";

export function AlertsWorkspace() {
  const { alerts, insights, projection, upcomingInstallments } = useFinance();

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Radar de riesgos</CardTitle>
            <CardDescription>
              El panel resume desvíos de gasto, vencimientos y liquidez.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between gap-4">
            <div>
              <p className="text-4xl font-semibold tracking-tight">{alerts.length}</p>
              <p className="mt-2 text-sm text-muted">
                alertas activas para revisar esta semana.
              </p>
            </div>
            <Badge variant={alerts.length ? "warning" : "positive"}>
              {alerts.length ? "Hay atención pendiente" : "Sin urgencias"}
            </Badge>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Balance proyectado</CardTitle>
            <CardDescription>Próximo mes</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">
              {formatCurrency(projection.projectedBalance)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Cuotas futuras</CardTitle>
            <CardDescription>Operaciones registradas</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">{upcomingInstallments.length}</p>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <CardHeader>
            <CardTitle>Alertas automáticas</CardTitle>
            <CardDescription>
              Reglas del MVP: vencimientos cercanos, gasto elevado y bajo saldo.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {alerts.length ? (
              alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="rounded-[28px] border bg-white/65 px-4 py-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold text-foreground">{alert.title}</p>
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
                  <p className="mt-2 text-xs uppercase tracking-[0.18em] text-slate-500">
                    {alert.context}
                  </p>
                </div>
              ))
            ) : (
              <EmptyState
                title="Sin alertas activas"
                description="Con los datos actuales no detectamos señales críticas."
                icon={<ShieldAlert className="size-5" />}
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Insights de comportamiento</CardTitle>
            <CardDescription>
              Frases automáticas pensadas para una lectura rápida.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {insights.map((insight) => (
              <div
                key={insight.id}
                className="rounded-[28px] border bg-white/65 px-4 py-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-foreground">{insight.title}</p>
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
                      ? "Positivo"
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
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Próximas obligaciones</CardTitle>
          <CardDescription>
            Cuotas a futuro para anticiparte antes del próximo cierre.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {upcomingInstallments.length ? (
            upcomingInstallments.slice(0, 8).map((installment) => (
              <div
                key={installment.id}
                className="rounded-[28px] border bg-white/65 px-4 py-4"
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-foreground">
                        {installment.purchaseName}
                      </p>
                      <Badge variant={installment.isPaid ? "positive" : "neutral"}>
                        {installment.installmentNumber}/{installment.totalInstallments}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted">
                      {formatMonthLabel(installment.dueMonth)} · compra del{" "}
                      {installment.purchaseDate}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-foreground">
                      {formatCurrency(installment.amount)}
                    </p>
                    <p className="text-xs text-muted">
                      {installment.isPaid ? "Ya pagada" : "Pendiente"}
                    </p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <EmptyState
              title="No hay obligaciones futuras"
              description="Cuando registres compras en cuotas, las verás listadas acá."
              icon={<Activity className="size-5" />}
            />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Cómo está calculado</CardTitle>
          <CardDescription>
            Reglas simples para que el MVP sea transparente y fácil de extender.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-3">
          {[
            "Vencimiento cercano: tarjeta con monto a pagar y due date dentro de 7 días.",
            "Gasto elevado: cuando el gasto del mes supera en 15% al mes anterior.",
            "Bajo saldo: si la liquidez en billeteras queda por debajo de una reserva mínima.",
          ].map((item) => (
            <div
              key={item}
              className="rounded-[28px] border bg-white/65 px-4 py-4 text-sm text-muted"
            >
              <TrendingUp className="mb-3 size-4 text-primary" />
              {item}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
