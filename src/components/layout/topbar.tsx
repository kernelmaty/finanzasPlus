"use client";

import { BellDot, LogOut, Menu, Sparkles } from "lucide-react";
import { usePathname } from "next/navigation";

import { useAuth } from "@/components/providers/auth-provider";
import { useFinance } from "@/components/providers/finance-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/finance";

const titles: Record<string, { title: string; subtitle: string }> = {
  "/dashboard": {
    title: "Tablero financiero",
    subtitle: "Seguimiento del mes, hábitos y próximas decisiones.",
  },
  "/transactions": {
    title: "Movimientos",
    subtitle: "Registrá ingresos, gastos y categorías sin perder contexto.",
  },
  "/cards": {
    title: "Tarjetas y cuotas",
    subtitle: "Controlá vencimientos, consumos y lo pendiente por pagar.",
  },
  "/wallets": {
    title: "Billeteras virtuales",
    subtitle: "Compará saldos, rendimiento y crecimiento esperado.",
  },
  "/alerts": {
    title: "Alertas e insights",
    subtitle: "Detectá desvíos, liquidez corta y patrones de consumo.",
  },
};

export function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
  const pathname = usePathname();
  const { configured, signOut, session } = useAuth();
  const { source, metrics, alerts } = useFinance();
  const copy = titles[pathname] ?? titles["/dashboard"];

  return (
    <header className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="mt-1 inline-flex rounded-2xl border bg-white/80 p-3 text-foreground lg:hidden"
          aria-label="Abrir navegación"
        >
          <Menu className="size-5" />
        </button>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-3xl font-semibold tracking-tight text-foreground">
              {copy.title}
            </h2>
            <Badge variant={source === "supabase" ? "positive" : "warning"}>
              {source === "supabase" ? "Supabase online" : "Modo demo"}
            </Badge>
          </div>
          <p className="mt-2 max-w-2xl text-sm text-muted">{copy.subtitle}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="rounded-2xl border bg-white/75 px-4 py-3">
          <p className="text-xs uppercase tracking-[0.18em] text-muted">
            Balance del mes
          </p>
          <p className="mt-1 text-lg font-semibold text-foreground">
            {formatCurrency(metrics.balance)}
          </p>
        </div>
        <div className="rounded-2xl border bg-white/75 px-4 py-3">
          <p className="text-xs uppercase tracking-[0.18em] text-muted">
            Alertas activas
          </p>
          <div className="mt-1 flex items-center gap-2 text-lg font-semibold text-foreground">
            <BellDot className="size-4.5 text-warning" />
            {alerts.length}
          </div>
        </div>
        {configured ? (
          <Button variant="ghost" onClick={() => void signOut()}>
            <LogOut className="size-4" />
            Salir
          </Button>
        ) : (
          <div className="rounded-2xl border bg-white/75 px-4 py-3 text-right">
            <p className="text-xs uppercase tracking-[0.18em] text-muted">
              Supabase
            </p>
            <p className="mt-1 flex items-center gap-2 text-sm font-medium text-foreground">
              <Sparkles className="size-4 text-secondary" />
              {session ? "Sesión lista" : "Conectá las env vars"}
            </p>
          </div>
        )}
      </div>
    </header>
  );
}
