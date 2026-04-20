"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PiggyBank, TrendingUp, WalletCards } from "lucide-react";

import { useFinance } from "@/components/providers/finance-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCompactCurrency, formatCurrency } from "@/lib/finance";
import type { WalletInput } from "@/lib/types";

function formatTooltipValue(
  value: number | string | ReadonlyArray<number | string> | undefined,
) {
  const normalized = Array.isArray(value) ? value[0] : value;
  return formatCurrency(Number(normalized ?? 0));
}

const initialWallet: WalletInput = {
  name: "",
  provider: "",
  balance: 0,
  monthlyYieldRate: 0,
  color: "#0f766e",
};

export function WalletsWorkspace() {
  const { wallets, walletGrowth, upsertWallet } = useFinance();
  const [walletForm, setWalletForm] = useState(initialWallet);
  const [editingWalletId, setEditingWalletId] = useState<string | null>(null);
  const [chartReady, setChartReady] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setChartReady(true);
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  const totalBalance = useMemo(
    () => wallets.reduce((sum, wallet) => sum + wallet.balance, 0),
    [wallets],
  );

  const estimatedYield = useMemo(
    () =>
      wallets.reduce(
        (sum, wallet) => sum + wallet.balance * (wallet.monthlyYieldRate / 100),
        0,
      ),
    [wallets],
  );

  async function handleWalletSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await upsertWallet(walletForm, editingWalletId ?? undefined);
    setWalletForm(initialWallet);
    setEditingWalletId(null);
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Liquidez total</CardTitle>
            <CardDescription>
              Suma de todas tus billeteras virtuales y cuentas de dinero invertido.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-4xl font-semibold tracking-tight text-foreground">
                {formatCurrency(totalBalance)}
              </p>
              <p className="mt-2 text-sm text-muted">
                Ideal para cubrir gastos variables y oportunidades del mes.
              </p>
            </div>
            <Badge variant="positive">Rinde {formatCurrency(estimatedYield)} / mes</Badge>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Rendimiento promedio</CardTitle>
            <CardDescription>Promedio estimado entre billeteras cargadas.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">
              {wallets.length
                ? (
                    wallets.reduce(
                      (sum, wallet) => sum + wallet.monthlyYieldRate,
                      0,
                    ) / wallets.length
                  ).toFixed(1)
                : "0.0"}
              %
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Cuentas activas</CardTitle>
            <CardDescription>Mercado Pago, Ualá, bancos o cajas remuneradas.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">{wallets.length}</p>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.86fr_1.14fr]">
        <Card>
          <CardHeader>
            <CardTitle>
              {editingWalletId ? "Actualizar billetera" : "Nueva billetera"}
            </CardTitle>
            <CardDescription>
              Registrá saldo actual y tasa mensual para medir crecimiento esperado.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="grid gap-4" onSubmit={handleWalletSubmit}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="walletName">Nombre visible</Label>
                  <Input
                    id="walletName"
                    value={walletForm.name}
                    onChange={(event) =>
                      setWalletForm((current) => ({
                        ...current,
                        name: event.target.value,
                      }))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="provider">Proveedor</Label>
                  <Input
                    id="provider"
                    value={walletForm.provider}
                    onChange={(event) =>
                      setWalletForm((current) => ({
                        ...current,
                        provider: event.target.value,
                      }))
                    }
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="balance">Saldo actual</Label>
                  <Input
                    id="balance"
                    type="number"
                    min="0"
                    value={walletForm.balance}
                    onChange={(event) =>
                      setWalletForm((current) => ({
                        ...current,
                        balance: Number(event.target.value),
                      }))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="yield">Rendimiento mensual %</Label>
                  <Input
                    id="yield"
                    type="number"
                    min="0"
                    step="0.1"
                    value={walletForm.monthlyYieldRate}
                    onChange={(event) =>
                      setWalletForm((current) => ({
                        ...current,
                        monthlyYieldRate: Number(event.target.value),
                      }))
                    }
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="walletColor">Color</Label>
                <Input
                  id="walletColor"
                  type="color"
                  value={walletForm.color}
                  className="h-11 p-2"
                  onChange={(event) =>
                    setWalletForm((current) => ({
                      ...current,
                      color: event.target.value,
                    }))
                  }
                />
              </div>
              <div className="flex flex-wrap gap-3">
                <Button type="submit">
                  {editingWalletId ? "Guardar saldo" : "Agregar billetera"}
                </Button>
                {editingWalletId ? (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setEditingWalletId(null);
                      setWalletForm(initialWallet);
                    }}
                  >
                    Cancelar
                  </Button>
                ) : null}
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Crecimiento proyectado</CardTitle>
            <CardDescription>
              Simulación simple a 6 meses usando el saldo actual y la tasa mensual.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[360px]">
            {walletGrowth.length && chartReady ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={walletGrowth}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value) => formatCompactCurrency(Number(value))} />
                  <Tooltip formatter={(value) => formatTooltipValue(value)} />
                  <Line
                    type="monotone"
                    dataKey="total"
                    stroke="#0f766e"
                    strokeWidth={3}
                    dot={{ fill: "#0f766e", strokeWidth: 0, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState
                title={walletGrowth.length ? "Preparando gráfico" : "Todavía no hay billeteras"}
                description={
                  walletGrowth.length
                    ? "Montando la proyección visual de crecimiento."
                    : "Cargá al menos una cuenta para estimar cómo crecería tu saldo."
                }
                icon={<TrendingUp className="size-5" />}
              />
            )}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {wallets.length ? (
          wallets.map((wallet) => (
            <Card key={wallet.id}>
              <CardHeader>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <CardTitle>{wallet.name}</CardTitle>
                    <CardDescription>{wallet.provider}</CardDescription>
                  </div>
                  <span
                    className="size-4 rounded-full"
                    style={{ backgroundColor: wallet.color }}
                  />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                    Saldo actual
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-foreground">
                    {formatCurrency(wallet.balance)}
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                    Rinde aprox.
                  </p>
                  <p className="mt-2 text-lg font-semibold text-foreground">
                    {wallet.monthlyYieldRate.toFixed(1)}% mensual
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    Estimado: {formatCurrency(wallet.balance * (wallet.monthlyYieldRate / 100))}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  className="w-full"
                  onClick={() => {
                    setEditingWalletId(wallet.id);
                    setWalletForm({
                      name: wallet.name,
                      provider: wallet.provider,
                      balance: wallet.balance,
                      monthlyYieldRate: wallet.monthlyYieldRate,
                      color: wallet.color,
                    });
                  }}
                >
                  <WalletCards className="size-4" />
                  Actualizar saldo
                </Button>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="xl:col-span-3">
            <EmptyState
              title="Sin billeteras registradas"
              description="Agregá cuentas como Mercado Pago o Ualá para comparar saldo y rendimiento."
              icon={<PiggyBank className="size-5" />}
            />
          </div>
        )}
      </section>
    </div>
  );
}
