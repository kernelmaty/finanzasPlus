"use client";

import { useMemo, useState } from "react";
import { CreditCard, Layers2, Percent, ShieldCheck } from "lucide-react";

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
import { Select } from "@/components/ui/select";
import { formatCurrency, formatMonthLabel } from "@/lib/finance";
import type { CardExpenseInput, CreditCardInput } from "@/lib/types";

function today() {
  return new Date().toISOString().slice(0, 10);
}

const initialCard: CreditCardInput = {
  name: "",
  brand: "Visa",
  limitAmount: 0,
  closingDay: 22,
  dueDay: 4,
  color: "#2563eb",
};

const initialExpense: CardExpenseInput = {
  creditCardId: "",
  categoryId: "",
  purchaseName: "",
  amount: 0,
  purchaseDate: today(),
  installmentsCount: 1,
};

export function CardsWorkspace() {
  const {
    categories,
    creditCards,
    cardSummaries,
    upcomingInstallments,
    addCreditCard,
    addCardExpense,
    toggleInstallmentPaid,
  } = useFinance();
  const [cardForm, setCardForm] = useState(initialCard);
  const [expenseForm, setExpenseForm] = useState<CardExpenseInput>(initialExpense);

  const expenseCategories = useMemo(
    () => categories.filter((category) => category.type === "expense"),
    [categories],
  );

  async function handleCardSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await addCreditCard(cardForm);
    setCardForm(initialCard);
  }

  async function handleExpenseSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await addCardExpense(expenseForm);
    setExpenseForm(initialExpense);
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Nueva tarjeta</CardTitle>
            <CardDescription>
              Configurá límite, día de cierre y vencimiento para alertas correctas.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="grid gap-4" onSubmit={handleCardSubmit}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="cardName">Nombre</Label>
                  <Input
                    id="cardName"
                    value={cardForm.name}
                    onChange={(event) =>
                      setCardForm((current) => ({ ...current, name: event.target.value }))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="brand">Marca</Label>
                  <Select
                    id="brand"
                    value={cardForm.brand}
                    onChange={(event) =>
                      setCardForm((current) => ({
                        ...current,
                        brand: event.target.value,
                      }))
                    }
                  >
                    <option>Visa</option>
                    <option>Mastercard</option>
                    <option>Amex</option>
                  </Select>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <Label htmlFor="limitAmount">Límite</Label>
                  <Input
                    id="limitAmount"
                    type="number"
                    min="0"
                    value={cardForm.limitAmount}
                    onChange={(event) =>
                      setCardForm((current) => ({
                        ...current,
                        limitAmount: Number(event.target.value),
                      }))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="closingDay">Cierre</Label>
                  <Input
                    id="closingDay"
                    type="number"
                    min="1"
                    max="31"
                    value={cardForm.closingDay}
                    onChange={(event) =>
                      setCardForm((current) => ({
                        ...current,
                        closingDay: Number(event.target.value),
                      }))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="dueDay">Vencimiento</Label>
                  <Input
                    id="dueDay"
                    type="number"
                    min="1"
                    max="31"
                    value={cardForm.dueDay}
                    onChange={(event) =>
                      setCardForm((current) => ({
                        ...current,
                        dueDay: Number(event.target.value),
                      }))
                    }
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="cardColor">Color</Label>
                <Input
                  id="cardColor"
                  type="color"
                  value={cardForm.color}
                  onChange={(event) =>
                    setCardForm((current) => ({
                      ...current,
                      color: event.target.value,
                    }))
                  }
                  className="h-11 p-2"
                />
              </div>
              <Button type="submit">
                <CreditCard className="size-4" />
                Crear tarjeta
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Registrar consumo</CardTitle>
            <CardDescription>
              El sistema divide el gasto en cuotas y calcula qué entra este mes.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="grid gap-4" onSubmit={handleExpenseSubmit}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="expenseCard">Tarjeta</Label>
                  <Select
                    id="expenseCard"
                    value={expenseForm.creditCardId}
                    onChange={(event) =>
                      setExpenseForm((current) => ({
                        ...current,
                        creditCardId: event.target.value,
                      }))
                    }
                  >
                    <option value="">Seleccionar</option>
                    {creditCards.map((card) => (
                      <option key={card.id} value={card.id}>
                        {card.name}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label htmlFor="expenseCategory">Categoría</Label>
                  <Select
                    id="expenseCategory"
                    value={expenseForm.categoryId}
                    onChange={(event) =>
                      setExpenseForm((current) => ({
                        ...current,
                        categoryId: event.target.value,
                      }))
                    }
                  >
                    <option value="">Seleccionar</option>
                    {expenseCategories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="purchaseName">Detalle</Label>
                  <Input
                    id="purchaseName"
                    value={expenseForm.purchaseName}
                    onChange={(event) =>
                      setExpenseForm((current) => ({
                        ...current,
                        purchaseName: event.target.value,
                      }))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="purchaseDate">Fecha</Label>
                  <Input
                    id="purchaseDate"
                    type="date"
                    value={expenseForm.purchaseDate}
                    onChange={(event) =>
                      setExpenseForm((current) => ({
                        ...current,
                        purchaseDate: event.target.value,
                      }))
                    }
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="purchaseAmount">Monto</Label>
                  <Input
                    id="purchaseAmount"
                    type="number"
                    min="0"
                    value={expenseForm.amount}
                    onChange={(event) =>
                      setExpenseForm((current) => ({
                        ...current,
                        amount: Number(event.target.value),
                      }))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="installmentsCount">Cuotas</Label>
                  <Input
                    id="installmentsCount"
                    type="number"
                    min="1"
                    max="24"
                    value={expenseForm.installmentsCount}
                    onChange={(event) =>
                      setExpenseForm((current) => ({
                        ...current,
                        installmentsCount: Number(event.target.value),
                      }))
                    }
                  />
                </div>
              </div>
              <div className="rounded-[24px] border border-sky-200 bg-sky-50 px-4 py-4 text-sm text-sky-800">
                Cuota estimada:{" "}
                <strong>
                  {formatCurrency(
                    expenseForm.installmentsCount > 0
                      ? expenseForm.amount / expenseForm.installmentsCount
                      : expenseForm.amount,
                  )}
                </strong>
              </div>
              <Button type="submit">
                <Layers2 className="size-4" />
                Registrar compra en cuotas
              </Button>
            </form>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {cardSummaries.map((summary) => (
          <Card key={summary.card.id} className="overflow-hidden">
            <div
              className="h-2 w-full"
              style={{ backgroundColor: summary.card.color }}
            />
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <CardTitle>{summary.card.name}</CardTitle>
                  <CardDescription>
                    {summary.card.brand} · cierre {summary.card.closingDay} · vence{" "}
                    {summary.card.dueDay}
                  </CardDescription>
                </div>
                <Badge variant="info">Límite {formatCurrency(summary.card.limitAmount)}</Badge>
              </div>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                  Pagás este mes
                </p>
                <p className="mt-2 text-xl font-semibold text-foreground">
                  {formatCurrency(summary.currentMonthDue)}
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                  Pendiente
                </p>
                <p className="mt-2 text-xl font-semibold text-foreground">
                  {formatCurrency(summary.pendingTotal)}
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4 sm:col-span-2">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                  Próximo bloque
                </p>
                <p className="mt-2 text-base font-semibold text-foreground">
                  {summary.nextDueMonth
                    ? formatMonthLabel(summary.nextDueMonth)
                    : "Sin cuotas pendientes"}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Calendario de cuotas</CardTitle>
          <CardDescription>
            Marcá cuotas pagadas y controlá qué se te viene por mes.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {upcomingInstallments.length ? (
            upcomingInstallments.map((installment) => {
              const card = creditCards.find((item) => item.id === installment.creditCardId);
              return (
                <div
                  key={installment.id}
                  className="rounded-[28px] border bg-white/65 px-4 py-4"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-foreground">
                          {installment.purchaseName}
                        </p>
                        <Badge variant={installment.isPaid ? "positive" : "warning"}>
                          {installment.isPaid ? "Pagada" : "Pendiente"}
                        </Badge>
                        <Badge variant="neutral">
                          {installment.installmentNumber}/{installment.totalInstallments}
                        </Badge>
                      </div>
                      <p className="mt-1 text-sm text-muted">
                        {card?.name ?? "Tarjeta"} · {formatMonthLabel(installment.dueMonth)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="text-right">
                        <p className="text-sm font-semibold text-foreground">
                          {formatCurrency(installment.amount)}
                        </p>
                        <p className="text-xs text-muted">
                          Compra {installment.purchaseDate}
                        </p>
                      </div>
                      <Button
                        variant={installment.isPaid ? "ghost" : "secondary"}
                        size="sm"
                        onClick={() => void toggleInstallmentPaid(installment.id)}
                      >
                        <ShieldCheck className="size-4" />
                        {installment.isPaid ? "Reabrir" : "Marcar pagada"}
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <EmptyState
              title="Todavía no hay cuotas"
              description="Registrá un consumo con tarjeta para empezar a proyectar pagos."
              icon={<Percent className="size-5" />}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
