"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BellRing,
  CreditCard,
  LayoutDashboard,
  ReceiptText,
  WalletCards,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const navigation = [
  {
    href: "/dashboard",
    label: "Dashboard",
    description: "Resumen mensual",
    icon: LayoutDashboard,
  },
  {
    href: "/transactions",
    label: "Movimientos",
    description: "Gastos e ingresos",
    icon: ReceiptText,
  },
  {
    href: "/cards",
    label: "Tarjetas",
    description: "Cuotas y vencimientos",
    icon: CreditCard,
  },
  {
    href: "/wallets",
    label: "Billeteras",
    description: "Saldos y rendimiento",
    icon: WalletCards,
  },
  {
    href: "/alerts",
    label: "Alertas",
    description: "Señales e insights",
    icon: BellRing,
  },
];

export function Sidebar({
  onNavigate,
}: {
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <aside className="flex h-full flex-col">
      <div className="mb-8 flex items-center gap-3">
        <div className="soft-grid flex size-12 items-center justify-center rounded-2xl bg-primary text-white">
          <span className="text-lg font-semibold">AR</span>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-muted">
            Finanzas
          </p>
          <h1 className="text-lg font-semibold text-foreground">
            Personal Flow
          </h1>
        </div>
      </div>

      <div className="rounded-[28px] border border-white/70 bg-white/55 p-3">
        <Badge variant="info" className="mb-4">
          MVP fintech · Argentina first
        </Badge>
        <nav className="space-y-2">
          {navigation.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "group flex items-start gap-3 rounded-2xl px-3 py-3 transition-all",
                  active
                    ? "bg-primary text-primary-foreground shadow-[0_16px_32px_rgba(15,118,110,0.18)]"
                    : "text-foreground hover:bg-white/90",
                )}
              >
                <div
                  className={cn(
                    "mt-0.5 rounded-2xl p-2",
                    active
                      ? "bg-white/18 text-white"
                      : "bg-primary/8 text-primary group-hover:bg-primary/12",
                  )}
                >
                  <Icon className="size-4.5" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{item.label}</p>
                  <p
                    className={cn(
                      "text-xs",
                      active ? "text-white/78" : "text-muted",
                    )}
                  >
                    {item.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto rounded-[28px] border border-white/70 bg-gradient-to-br from-primary/10 via-white to-secondary/10 p-5">
        <p className="text-sm font-semibold text-foreground">
          Proyección inteligente
        </p>
        <p className="mt-2 text-sm text-muted">
          Revisá gastos en cuotas, inflación y cashflow sin salir del mismo panel.
        </p>
      </div>
    </aside>
  );
}
